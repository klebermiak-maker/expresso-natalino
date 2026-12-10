import * as THREE from 'three';

const SNOW_COUNT = 960;
const STREAK_COUNT = 180;

const SNOW_HALF_W = 32;
const SNOW_MAX_Y = 23;
const SNOW_MIN_Z = -104;
const SNOW_MAX_Z = 20;

const STREAK_HALF_W = 16;
const STREAK_MAX_Y = 3.6;
const STREAK_MIN_Z = -84;
const STREAK_MAX_Z = 14;

export interface SnowWindUpdateParams {
  dt: number;
  elapsed: number;
  speed: number;
  timeScale: number;
  isPlaying: boolean;
  turboActive: boolean;
  sleighX: number;
  fogColor: THREE.Color;
  pixelRatio: number;
}

export interface SnowWindSnapshot {
  windX: number;
  gustStrength: number;
  gustDirection: number;
}

const SNOW_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aWeight;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uGustStrength;

  varying float vAlpha;
  varying float vPhase;
  varying float vFogDepth;
  varying float vGust;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float depth = max(1.0, -mvPosition.z);

    // Distance-attenuated snowflake size that scales cleanly with DPR
    float shimmer = 0.88 + 0.12 * sin(uTime * 3.1 + aPhase * 6.2831);
    float sizeBoost = 1.0 + uGustStrength * 0.22 * (1.0 - aWeight);
    gl_PointSize = clamp((aSize * 210.0 * uPixelRatio * shimmer * sizeBoost) / depth, 1.8, 22.0);

    // Smooth near/far & ground fade so flakes never pop abruptly
    float nearFade = smoothstep(1.2, 5.5, depth);
    float heightFade = smoothstep(0.0, 0.55, position.y);
    vAlpha = nearFade * heightFade * (0.64 + 0.32 * aWeight);
    vPhase = aPhase;
    vFogDepth = depth;
    vGust = uGustStrength;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const SNOW_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying float vAlpha;
  varying float vPhase;
  varying float vFogDepth;
  varying float vGust;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Soft radial snowflake + delicate 6-spoke crystal glint
    float angle = atan(uv.y, uv.x) + vPhase * 6.2831;
    float crystal = 0.82 + 0.18 * cos(angle * 6.0);
    float core = smoothstep(0.5, 0.08, dist / crystal);
    float glow = pow(max(0.0, 1.0 - dist * 2.0), 1.85);
    float shape = mix(glow, core, 0.52);

    // Subtle cool icy-blue tint shift during strong gusts
    vec3 snowCol = mix(vec3(0.95, 0.98, 1.0), vec3(0.76, 0.91, 1.0), vGust * 0.45);

    // Horizon-matched exponential fog
    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
    vec3 finalCol = mix(snowCol, uFogColor, clamp(fogFactor * 0.85, 0.0, 0.92));

    float alpha = shape * vAlpha * (1.0 - fogFactor * 0.65);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

export class SnowWindSystem {
  public readonly group = new THREE.Group();

  // Layer 1: Multi-size falling & swirling 3D snowflakes
  private snowPoints: THREE.Points;
  private snowPositions: Float32Array;
  private snowPhases: Float32Array;
  private snowWeights: Float32Array;
  private snowMaterial: THREE.ShaderMaterial;

  // Layer 2: Low-altitude track wind-drift snow streaks
  private streakLines: THREE.LineSegments;
  private streakCenters: Float32Array;
  private streakSeeds: Float32Array;
  private streakVertices: Float32Array;
  private streakMaterial: THREE.LineBasicMaterial;

  // Dynamic wind gust state machine (zero allocations per frame)
  private currentWindX = 1.2;
  private gustStrength = 0;
  private targetGustStrength = 0;
  private gustDirection = 1;
  private gustState: 'calm' | 'active' = 'calm';
  private gustTimer = 2.6;
  private gustPeak = 0.85;
  private onGustStart?: (strength: number, direction: number) => void;

  constructor(onGustStart?: (strength: number, direction: number) => void) {
    this.onGustStart = onGustStart;

    // --- Layer 1: Crystalline 3D Snowflakes ---
    const snowGeo = new THREE.BufferGeometry();
    this.snowPositions = new Float32Array(SNOW_COUNT * 3);
    const snowSizes = new Float32Array(SNOW_COUNT);
    this.snowPhases = new Float32Array(SNOW_COUNT);
    this.snowWeights = new Float32Array(SNOW_COUNT);

    for (let i = 0; i < SNOW_COUNT; i++) {
      const i3 = i * 3;
      this.snowPositions[i3] = (Math.random() - 0.5) * SNOW_HALF_W * 2;
      this.snowPositions[i3 + 1] = Math.random() * SNOW_MAX_Y;
      this.snowPositions[i3 + 2] =
        SNOW_MIN_Z + Math.random() * (SNOW_MAX_Z - SNOW_MIN_Z);

      // Weight controls gravity vs wind drift (light flakes whip strongly in gusts)
      const weight = 0.25 + Math.random() * 0.75;
      this.snowWeights[i] = weight;
      snowSizes[i] = 0.24 + weight * 0.34 + Math.random() * 0.14;
      this.snowPhases[i] = Math.random();
    }

    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    snowGeo.setAttribute('aSize', new THREE.BufferAttribute(snowSizes, 1));
    snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(this.snowPhases, 1));
    snowGeo.setAttribute('aWeight', new THREE.BufferAttribute(this.snowWeights, 1));

    this.snowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uGustStrength: { value: 0 },
        uFogColor: { value: new THREE.Color('#0f1d3a') },
        uFogDensity: { value: 0.0115 },
      },
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.snowPoints = new THREE.Points(snowGeo, this.snowMaterial);
    this.snowPoints.frustumCulled = false;
    this.group.add(this.snowPoints);

    // --- Layer 2: Low-Altitude Wind-Whipped Track Snow Streaks ---
    this.streakCenters = new Float32Array(STREAK_COUNT * 3);
    this.streakSeeds = new Float32Array(STREAK_COUNT);
    this.streakVertices = new Float32Array(STREAK_COUNT * 6); // 2 vertices (head + tail) per streak

    for (let i = 0; i < STREAK_COUNT; i++) {
      const c3 = i * 3;
      this.streakCenters[c3] = (Math.random() - 0.5) * STREAK_HALF_W * 2;
      this.streakCenters[c3 + 1] = 0.08 + Math.pow(Math.random(), 1.6) * STREAK_MAX_Y;
      this.streakCenters[c3 + 2] =
        STREAK_MIN_Z + Math.random() * (STREAK_MAX_Z - STREAK_MIN_Z);
      this.streakSeeds[i] = 0.65 + Math.random() * 0.75;
    }

    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.BufferAttribute(this.streakVertices, 3));

    this.streakMaterial = new THREE.LineBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.streakLines = new THREE.LineSegments(streakGeo, this.streakMaterial);
    this.streakLines.frustumCulled = false;
    this.group.add(this.streakLines);
  }

  public resetForNewRun(): void {
    this.gustState = 'calm';
    this.gustTimer = 2.4; // First gust sweeps across Itaúba soon after departure
    this.targetGustStrength = 0.08;
    this.gustStrength = 0.05;
    this.gustDirection = Math.random() < 0.5 ? 1 : -1;
    this.currentWindX = this.gustDirection * 1.4;
  }

  public update(params: SnowWindUpdateParams): SnowWindSnapshot {
    const {
      dt,
      elapsed,
      speed,
      timeScale,
      isPlaying,
      turboActive,
      sleighX,
      fogColor,
      pixelRatio,
    } = params;

    const simDt = dt * (isPlaying ? timeScale : 1);

    // 1. Evolve dynamic wind gust scheduler during active racing
    if (isPlaying) {
      this.gustTimer -= simDt;
      if (this.gustTimer <= 0) {
        if (this.gustState === 'calm') {
          this.gustState = 'active';
          // Alternate or vary crosswind direction across Itaúba streets
          if (Math.random() < 0.72) {
            this.gustDirection = -this.gustDirection;
          }
          this.gustPeak = 0.62 + Math.random() * 0.38;
          this.gustTimer = 2.8 + Math.random() * 2.2;
          this.targetGustStrength = this.gustPeak;
          this.onGustStart?.(this.gustPeak, this.gustDirection);
        } else {
          this.gustState = 'calm';
          this.gustTimer = 4.2 + Math.random() * 3.8;
          this.targetGustStrength = 0.06;
        }
      }
    } else {
      // Gentle scenic winter breeze in menu / garage / pause
      this.targetGustStrength = 0.08;
    }

    // Smoothly ramp gust envelope with realistic turbulent micro-pulsing
    const gustLambda = this.gustState === 'active' ? 2.4 : 1.5;
    const baseGust = THREE.MathUtils.damp(
      this.gustStrength,
      this.targetGustStrength,
      gustLambda,
      dt,
    );
    const turboGustBoost = isPlaying && turboActive ? 0.25 : 0;
    const turbulencePulse =
      this.gustState === 'active'
        ? Math.sin(elapsed * 4.6) * 0.1 + Math.sin(elapsed * 9.3) * 0.05
        : 0;
    this.gustStrength = THREE.MathUtils.clamp(
      baseGust + turbulencePulse * baseGust + turboGustBoost,
      0,
      1.15,
    );

    // Compute lateral wind velocity (m/s)
    const ambientBreeze = Math.sin(elapsed * 0.55) * 1.65;
    const targetWindX =
      ambientBreeze +
      this.gustDirection * (this.gustStrength * (15.5 + (turboActive ? 4.5 : 0)));
    this.currentWindX = THREE.MathUtils.damp(this.currentWindX, targetWindX, 3.8, dt);

    // 2. Update Layer 1: 3D Crystalline Snowflakes
    const zFlowBase = speed * 0.62 + 3.2 * (isPlaying ? timeScale : 1);
    const gustVortexAmp = 1.1 + this.gustStrength * 3.2;

    for (let i = 0; i < SNOW_COUNT; i++) {
      const i3 = i * 3;
      const phase = this.snowPhases[i] * 6.2831;
      const weight = this.snowWeights[i];
      const windResponsiveness = 1.32 - weight * 0.52;

      const x = this.snowPositions[i3];
      const y = this.snowPositions[i3 + 1];
      const z = this.snowPositions[i3 + 2];

      // Swirling horizontal drift + crosswind gust + subtle sleigh slipstream near road
      const swirlX = Math.sin(elapsed * (1.4 + weight) + phase + z * 0.06) * gustVortexAmp;
      let vx = this.currentWindX * windResponsiveness + swirlX;

      // Subtle aerodynamic wake push when snowflakes pass close to the speeding sleigh
      if (isPlaying && y < 3.6 && z > -4.5 && z < 3.5) {
        const dxSleigh = x - sleighX;
        if (Math.abs(dxSleigh) < 3.2) {
          vx += Math.sign(dxSleigh || 1) * (3.2 - Math.abs(dxSleigh)) * 1.6;
        }
      }

      // Gravity tempered slightly by swirling updrafts during strong gusts
      const updraft =
        this.gustStrength *
        Math.sin(elapsed * 3.4 + phase + x * 0.14) *
        1.65 *
        (1.1 - weight);
      const vy = -(2.4 + weight * 2.55) + updraft;

      // Forward rush along the snowy street (stronger during gusts & turbo)
      const vz = zFlowBase * (0.86 + weight * 0.28) + this.gustStrength * 6.5;

      let nx = x + vx * simDt;
      let ny = y + vy * simDt;
      let nz = z + vz * dt;

      // Seamless corridor wrap-around (X, Y, Z) so wind never leaves an empty edge
      if (nx > SNOW_HALF_W) nx -= SNOW_HALF_W * 2;
      else if (nx < -SNOW_HALF_W) nx += SNOW_HALF_W * 2;

      if (ny < 0.05) {
        ny = SNOW_MAX_Y - Math.random() * 2.5;
        nx = (Math.random() - 0.5) * SNOW_HALF_W * 2;
      } else if (ny > SNOW_MAX_Y + 1.5) {
        ny = 0.2;
      }

      if (nz > SNOW_MAX_Z) {
        nz = SNOW_MIN_Z + Math.random() * 14;
        nx = (Math.random() - 0.5) * SNOW_HALF_W * 2;
        ny = 0.4 + Math.random() * (SNOW_MAX_Y - 0.5);
      }

      this.snowPositions[i3] = nx;
      this.snowPositions[i3 + 1] = ny;
      this.snowPositions[i3 + 2] = nz;
    }

    this.snowPoints.geometry.attributes.position.needsUpdate = true;
    this.snowMaterial.uniforms.uTime.value = elapsed;
    this.snowMaterial.uniforms.uPixelRatio.value = pixelRatio;
    this.snowMaterial.uniforms.uGustStrength.value = Math.min(1, this.gustStrength);
    this.snowMaterial.uniforms.uFogColor.value.copy(fogColor);

    // 3. Update Layer 2: Low-Altitude Wind-Drift Track Snow Streaks
    const streakIntensity = THREE.MathUtils.clamp(
      this.gustStrength * 0.9 + (isPlaying ? Math.min(0.45, speed / 75) : 0),
      0.08,
      1.15,
    );
    const streakLenScale = 0.032 + streakIntensity * 0.055;
    this.streakMaterial.opacity = THREE.MathUtils.clamp(
      0.08 + this.gustStrength * 0.44 + (turboActive ? 0.14 : 0),
      0.08,
      0.66,
    );

    for (let i = 0; i < STREAK_COUNT; i++) {
      const c3 = i * 3;
      const v6 = i * 6;
      const seed = this.streakSeeds[i];

      let cx = this.streakCenters[c3];
      let cy = this.streakCenters[c3 + 1];
      let cz = this.streakCenters[c3 + 2];

      const vx =
        this.currentWindX * (1.28 + seed * 0.32) +
        Math.sin(elapsed * 5.2 + i) * (0.9 + this.gustStrength * 2.2);
      const vy =
        -0.45 +
        Math.sin(elapsed * 4.1 + i * 1.7) * (0.28 + this.gustStrength * 0.85);
      const vz = (speed * 0.92 + 7.0 + this.gustStrength * 11.0) * seed;

      cx += vx * simDt;
      cy += vy * simDt;
      cz += vz * dt;

      if (cx > STREAK_HALF_W) cx -= STREAK_HALF_W * 2;
      else if (cx < -STREAK_HALF_W) cx += STREAK_HALF_W * 2;

      if (cy < 0.06) {
        cy = 0.12 + Math.random() * 0.55;
      } else if (cy > STREAK_MAX_Y) {
        cy = 0.15 + Math.random() * 1.1;
      }

      if (cz > STREAK_MAX_Z) {
        cz = STREAK_MIN_Z + Math.random() * 16;
        cx = (Math.random() - 0.5) * STREAK_HALF_W * 2;
        cy = 0.08 + Math.pow(Math.random(), 1.6) * STREAK_MAX_Y;
      }

      this.streakCenters[c3] = cx;
      this.streakCenters[c3 + 1] = cy;
      this.streakCenters[c3 + 2] = cz;

      // Head vertex
      this.streakVertices[v6] = cx;
      this.streakVertices[v6 + 1] = cy;
      this.streakVertices[v6 + 2] = cz;

      // Tail vertex stretched backwards along instantaneous 3D wind + road velocity
      this.streakVertices[v6 + 3] = cx - vx * streakLenScale;
      this.streakVertices[v6 + 4] = Math.max(0.03, cy - vy * streakLenScale);
      this.streakVertices[v6 + 5] = cz - vz * streakLenScale;
    }

    this.streakLines.geometry.attributes.position.needsUpdate = true;

    return {
      windX: this.currentWindX,
      gustStrength: this.gustStrength,
      gustDirection: this.gustDirection,
    };
  }

  public dispose(): void {
    this.snowPoints.geometry.dispose();
    this.snowMaterial.dispose();
    this.streakLines.geometry.dispose();
    this.streakMaterial.dispose();
  }
}
