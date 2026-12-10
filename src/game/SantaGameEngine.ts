import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  clampSpeedFactor,
  getStreetForDistance,
  ITAUBA_STREETS,
  SLEIGH_TRAILS,
} from '../data/sleighConfig';
import {
  GameScreen,
  RunTelemetry,
  SleighCustomization,
  SleighUpgrades,
} from '../types/game';
import {
  buildBnccPortal,
  buildEducandarioSchoolLandmark,
  buildFestiveBarricadeObstacle,
  buildGiftBox,
  buildGoldenClockPowerUp,
  buildIceClusterObstacle,
  buildItaubaArch,
  buildItaubaBuilding,
  buildSantaSleigh,
  buildSnowmanObstacle,
  buildSnowyTree,
  buildStreetLamp,
  SleighRig,
} from './models';
import { EngineCallbacks, ISantaRaceEngine, RunRecoverySnapshot } from './raceEngine';
import { SnowWindSystem } from './snowWindSystem';
import { soundEngine } from './sound';
import { createTexturePack, ProceduralTexturePack } from './textures';

const LANE_X = [-3.1, 0, 3.1];
const ROAD_WIDTH = 10.6;
const GRAVITY = -34;
const JUMP_VELOCITY = 13.8;
const WORLD_CHUNK_COUNT = 14;
const WORLD_CHUNK_SPACING = 16;

type ObstacleKind = 'snowman' | 'ice' | 'barricade';

interface ActiveObstacle {
  mesh: THREE.Group;
  kind: ObstacleKind;
  lane: number;
  jumpable: boolean;
  hit: boolean;
}

interface ActiveGift {
  mesh: THREE.Group;
  isGolden: boolean;
  collected: boolean;
  baseY: number;
  phase: number;
}

const TIME_SLOW_DURATION = 6.5;
const TIME_SLOW_SCALE = 0.44;
const SKY_NORMAL_COLOR = new THREE.Color('#0f1d3a');
const SKY_SLOWMO_COLOR = new THREE.Color('#1d2042');

interface ActiveClock {
  group: THREE.Group;
  haloRing: THREE.Mesh;
  handsGroup: THREE.Group;
  collected: boolean;
  phase: number;
}

interface ActivePortal {
  group: THREE.Group;
  starEmblem: THREE.Mesh;
  triggered: boolean;
}

interface StreetChunk {
  group: THREE.Group;
  z: number;
}

// Reusable scratch vectors (zero per-frame GC)
const _camTarget = new THREE.Vector3();
const _camLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class SantaGameEngine implements ISantaRaceEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTexturePack;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private sleigh: SleighRig;

  // World & recycled scenery
  private chunks: StreetChunk[] = [];
  private arches: THREE.Group[] = [];
  private schoolLandmark: THREE.Group | null = null;
  private snowWindSystem: SnowWindSystem;
  private currentWindX = 0;
  private currentGustStrength = 0;
  private trailPoints: THREE.Points;
  private trailPositions: Float32Array;
  private trailMaterial: THREE.PointsMaterial;
  private trailCursor = 0;
  private burstPoints: THREE.Points;
  private burstPositions: Float32Array;
  private burstVelocities: Float32Array;
  private burstLife = 0;

  // Active gameplay entities
  private obstacles: ActiveObstacle[] = [];
  private gifts: ActiveGift[] = [];
  private clocks: ActiveClock[] = [];
  private portals: ActivePortal[] = [];

  // Mode & configuration
  private mode: GameScreen = 'menu';
  private customization: SleighCustomization;
  private upgrades: SleighUpgrades;

  // Physics & gameplay state
  private laneIndex = 1; // 0, 1, 2
  private sleighX = 0;
  private sleighY = 0;
  private sleighVelY = 0;
  private isGrounded = true;
  private sleighRoll = 0;
  private sleighPitch = 0;

  private distance = 0;
  private score = 0;
  private giftsCollected = 0;
  private giftStreak = 0;
  private giftStreakTimer = 0;
  private starsEarned = 0;
  private lives = 3;
  private maxLives = 3;
  private shieldCharges = 0;
  private invulnTimer = 0;
  private turboCharge = 35;
  private turboTimer = 0;
  private timeSlowTimer = 0;
  private timeScale = 1.0;
  private combo = 1;
  private bnccCorrect = 0;
  private bnccTotal = 0;
  private bnccStreak = 0;
  private lastStreetName = 'Escola Municipal Educandário';
  private neighborhoodIndex = 1;
  private routeLap = 1;
  private cameraShake = 0;
  private speedFactor = 1.0;
  private targetSpeedFactor = 1.0;

  // Spawners
  private nextObstacleDist = 36;
  private nextGiftDist = 18;
  private nextClockDist = 78;
  private nextPortalDist = 55;
  private telemetryAccum = 0;

  // Loop & lifecycle
  private frameId = 0;
  private disposed = false;
  private lastTimeMs = 0;
  private elapsed = 0;
  private garageOrbitAngle = 0.65;
  private maxAnisotropy = 4;

  constructor(
    container: HTMLElement,
    customization: SleighCustomization,
    upgrades: SleighUpgrades,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.customization = { ...customization };
    this.upgrades = { ...upgrades };
    this.isSoftwareGl = detectSoftwareWebGL();

    // Renderer configured with Software WebGL guard & ACESFilmic PBR pipeline
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // WebGL context loss resilience
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);

    // Scene & Horizon-matched Christmas twilight atmosphere
    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color('#0f1d3a');
    this.scene.background = skyColor;
    this.scene.fog = new THREE.FogExp2(skyColor.getHex(), 0.0115);

    // Studio RoomEnvironment reflection map on every device for crisp metallic highlights
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // Camera
    const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(58, aspect, 0.1, 220);
    this.camera.position.set(0, 5.2, 10.5);

    // Procedural Textures
    this.textures = createTexturePack(this.maxAnisotropy);

    // 3-Point Warm/Cool Winter Twilight Lighting Rig
    this.setupLighting();

    // Build Ground, Road, Horizon Hills, Sky Stars & Itaúba Street Chunks
    this.setupEnvironment();

    // Build Customizable Santa Sleigh + Animated Reindeer
    this.sleigh = buildSantaSleigh(this.customization, this.upgrades, this.textures.contactShadowMap);
    this.scene.add(this.sleigh.root);

    // Dynamic Wind-Gust 3D Snow System (crystalline snowflakes + track snow-drift streaks)
    this.snowWindSystem = new SnowWindSystem((strength) => {
      soundEngine.playWindGust(strength);
    });
    this.scene.add(this.snowWindSystem.group);

    // Sleigh Magic Trail Particles
    const { points: trailPts, positions: trailPos, material: trailMat } = this.createTrailSystem();
    this.trailPoints = trailPts;
    this.trailPositions = trailPos;
    this.trailMaterial = trailMat;
    this.updateTrailColor();
    this.scene.add(this.trailPoints);

    // 3D Golden Star Burst Celebration Particles (on BNCC correct answer)
    const burst = this.createBurstSystem();
    this.burstPoints = burst.points;
    this.burstPositions = burst.positions;
    this.burstVelocities = burst.velocities;
    this.scene.add(this.burstPoints);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  private setupLighting(): void {
    // Cool twilight sky + snow bounce fill
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x263959, 0.95);
    this.scene.add(hemi);

    // Warm festive golden key light
    const keyLight = new THREE.DirectionalLight(0xffe0a3, 1.95);
    keyLight.position.set(16, 28, 18);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 80;
    const d = 24;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Crisp winter cyan rim backlight
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.85);
    rimLight.position.set(-14, 12, -24);
    this.scene.add(rimLight);
  }

  private setupEnvironment(): void {
    // Expansive snowy terrain extending naturally to horizon fog
    const terrainGeo = new THREE.PlaneGeometry(240, 280);
    const terrainMat = new THREE.MeshStandardMaterial({
      map: this.textures.snowGroundMap,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.02, -85);
    terrain.receiveShadow = true;
    this.scene.add(terrain);

    // Snowy Itaúba asphalt street (offset Y = +0.01 to avoid Z-fighting)
    const roadGeo = new THREE.PlaneGeometry(ROAD_WIDTH, 260);
    this.textures.roadMap.repeat.set(1, 14);
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.roadMap,
      roughness: 0.72,
      metalness: 0.08,
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, -85);
    road.receiveShadow = true;
    this.scene.add(road);

    // Raised snowy sidewalks framing the avenue
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2ecfa, roughness: 0.88 });
    for (const side of [-ROAD_WIDTH / 2 - 1.4, ROAD_WIDTH / 2 + 1.4]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 260), curbMat);
      curb.position.set(side, 0.1, -85);
      curb.receiveShadow = true;
      this.scene.add(curb);
    }

    // Distant twilight winter hills & stars on the horizon
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x1a2d52, roughness: 0.95 });
    for (let i = 0; i < 9; i++) {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(28 + (i % 3) * 12, 18 + (i % 4) * 7, 7), hillMat);
      hill.position.set(-110 + i * 28, 7, -155 - (i % 2) * 18);
      this.scene.add(hill);
    }

    // Crisp winter starfield overhead
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 260;
      starPositions[i * 3 + 1] = 24 + Math.random() * 68;
      starPositions[i * 3 + 2] = -30 - Math.random() * 170;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfef9c3,
      size: 0.85,
      map: this.textures.sparkleMap,
      transparent: true,
      depthWrite: false,
    });
    this.scene.add(new THREE.Points(starGeo, starMat));

    // Recycled Itaúba - MT roadside street chunks (storefronts, palms, pines, lampposts)
    for (let i = 0; i < WORLD_CHUNK_COUNT; i++) {
      const chunkGroup = new THREE.Group();
      const z = 18 - i * WORLD_CHUNK_SPACING;

      // Left side building + tree + lamppost
      const leftBld = buildItaubaBuilding(i, this.textures);
      leftBld.position.set(-11.8 - (i % 2) * 1.4, 0, 0);
      leftBld.rotation.y = Math.PI / 2;
      chunkGroup.add(leftBld);

      const leftTree = buildSnowyTree(i % 2 === 0);
      leftTree.position.set(-8.2, 0, -6.5);
      chunkGroup.add(leftTree);

      if (i % 2 === 0) {
        const leftLamp = buildStreetLamp();
        leftLamp.position.set(-6.1, 0, 3.5);
        chunkGroup.add(leftLamp);
      }

      // Right side building + tree + lamppost
      const rightBld = buildItaubaBuilding(i + 2, this.textures);
      rightBld.position.set(11.8 + ((i + 1) % 2) * 1.4, 0, -2.5);
      rightBld.rotation.y = -Math.PI / 2;
      chunkGroup.add(rightBld);

      const rightTree = buildSnowyTree(i % 2 !== 0);
      rightTree.position.set(8.2, 0, 5.2);
      chunkGroup.add(rightTree);

      if (i % 2 === 1) {
        const rightLamp = buildStreetLamp();
        rightLamp.position.set(6.1, 0, -3.5);
        rightLamp.rotation.y = Math.PI;
        chunkGroup.add(rightLamp);
      }

      chunkGroup.position.z = z;
      this.scene.add(chunkGroup);
      this.chunks.push({ group: chunkGroup, z });
    }

    // 3D Landmark: Escola Municipal Educandário right at the starting point in Itaúba - MT
    const school = buildEducandarioSchoolLandmark(this.maxAnisotropy);
    school.position.set(-14.5, 0, -14);
    school.rotation.y = Math.PI / 2;
    this.scene.add(school);
    this.schoolLandmark = school;

    // Iconic Itaúba - MT Real Neighborhood Arches starting at Escola Municipal Educandário
    const archConfigs = [
      { title: 'ESCOLA MUNICIPAL EDUCANDÁRIO', sub: 'LARGADA · RUA MADRE BÁRBARA MAIX · CENTRO', z: -22 },
      { title: 'BAIRRO CENTRO · ITAÚBA - MT', sub: 'AV. TANCREDO NEVES & PRAÇA MUNICIPAL', z: -86 },
      { title: 'BAIRRO CIDADE ALTA', sub: 'ITAÚBA - MT · ENTREGA DE PRESENTES', z: -150 },
      { title: 'BAIRRO SOL NASCENTE', sub: 'ITAÚBA - MT · PORTAIS BNCC', z: -214 },
      { title: 'BAIRRO JARDIM VITÓRIA', sub: 'ITAÚBA - MT · FELIZ NATAL', z: -278 },
      { title: 'RECANTO DOS PÁSSAROS', sub: 'ITAÚBA - MT · RUAS NEVADAS', z: -342 },
      { title: 'SETOR INDUSTRIAL · BR-163', sub: 'RETORNO À ESCOLA EDUCANDÁRIO', z: -406 },
    ];
    for (const cfg of archConfigs) {
      const arch = buildItaubaArch(cfg.title, cfg.sub, this.maxAnisotropy);
      arch.position.z = cfg.z;
      this.scene.add(arch);
      this.arches.push(arch);
    }
  }

  private createTrailSystem(): {
    points: THREE.Points;
    positions: Float32Array;
    material: THREE.PointsMaterial;
  } {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -20;
      positions[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xf1f5f9,
      size: 0.48,
      map: this.textures.sparkleMap,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, material);
    points.frustumCulled = false;
    return { points, positions, material };
  }

  private createBurstSystem(): {
    points: THREE.Points;
    positions: Float32Array;
    velocities: Float32Array;
  } {
    const count = 80;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] = -40;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.72,
      map: this.textures.sparkleMap,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = false;
    return { points, positions, velocities };
  }

  private triggerStarBurst(): void {
    const count = this.burstPositions.length / 3;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      this.burstPositions[i3] = this.sleighX;
      this.burstPositions[i3 + 1] = this.sleighY + 1.4;
      this.burstPositions[i3 + 2] = -0.4;
      const theta = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 8;
      this.burstVelocities[i3] = Math.cos(theta) * spd;
      this.burstVelocities[i3 + 1] = 3.5 + Math.random() * 7.5;
      this.burstVelocities[i3 + 2] = Math.sin(theta) * spd;
    }
    this.burstPoints.geometry.attributes.position.needsUpdate = true;
    this.burstPoints.visible = true;
    this.burstLife = 1.25;
  }

  private updateTrailColor(): void {
    const trail = SLEIGH_TRAILS.find((t) => t.id === this.customization.trail) ?? SLEIGH_TRAILS[0];
    this.trailMaterial.color.set(trail.colorHex);
  }

  // ==================== PUBLIC API FOR REACT ====================

  public setMode(mode: GameScreen): void {
    this.mode = mode;
    if (mode === 'menu' || mode === 'garage') {
      this.clearRunEntities();
      this.timeSlowTimer = 0;
      this.timeScale = 1.0;
      this.sleighX = 0;
      this.sleighY = 0;
      this.laneIndex = 1;
      this.sleigh.root.position.set(0, 0, 0);
      this.sleigh.root.rotation.set(0, 0, 0);
      this.sleigh.shieldMesh.visible = false;
      this.sleigh.turboFlames.forEach((f) => {
        f.visible = false;
      });
    }
  }

  public updateSleighConfig(custom: SleighCustomization, upgrades: SleighUpgrades): void {
    this.customization = { ...custom };
    this.upgrades = { ...upgrades };
    this.sleigh.applyCustomization(this.customization, this.upgrades);
    this.updateTrailColor();
  }

  public setSpeedFactor(factor: number, announce = false): void {
    const clamped = clampSpeedFactor(factor);
    if (clamped === this.targetSpeedFactor && !announce) return;
    this.targetSpeedFactor = clamped;
    if (this.mode !== 'playing') {
      this.speedFactor = clamped;
    }
    if (announce && this.mode === 'playing') {
      const pct = Math.round(clamped * 100);
      this.callbacks.onFloatingFeedback(`VELOCIDADE ${pct}%`, 'cyan');
    }
    this.emitTelemetry();
  }

  public startNewRun(): void {
    this.clearRunEntities();
    this.mode = 'playing';

    this.laneIndex = 1;
    this.sleighX = 0;
    this.sleighY = 0;
    this.sleighVelY = 0;
    this.isGrounded = true;
    this.sleighRoll = 0;
    this.sleighPitch = 0;

    this.distance = 0;
    this.score = 0;
    this.giftsCollected = 0;
    this.giftStreak = 0;
    this.giftStreakTimer = 0;
    this.starsEarned = 0;
    this.maxLives = 2 + Math.floor(this.upgrades.shield / 2);
    this.lives = this.maxLives;
    this.shieldCharges = Math.max(0, this.upgrades.shield - 1);
    this.invulnTimer = 1.2;
    this.turboCharge = 40;
    this.turboTimer = 0;
    this.timeSlowTimer = 0;
    this.timeScale = 1.0;
    this.combo = 1;
    this.bnccCorrect = 0;
    this.bnccTotal = 0;
    this.bnccStreak = 0;
    this.cameraShake = 0;

    this.nextObstacleDist = 42;
    this.nextGiftDist = 16;
    this.nextClockDist = 78;
    this.nextPortalDist = 55;

    // Position Escola Municipal Educandário and starting arch cleanly at departure
    if (this.schoolLandmark) {
      this.schoolLandmark.position.z = -14;
      this.schoolLandmark.visible = true;
    }
    this.arches.forEach((arch, idx) => {
      arch.position.z = -22 - idx * 64;
    });

    const initialRoute = getStreetForDistance(0);
    this.lastStreetName = initialRoute.stop.name;
    this.neighborhoodIndex = initialRoute.stop.order;
    this.routeLap = initialRoute.lap;
    this.callbacks.onStreetAnnouncement(initialRoute.stop.name, initialRoute.stop.subtitle);

    this.sleigh.shieldMesh.visible = this.shieldCharges > 0;
    this.snowWindSystem.resetForNewRun();
    this.emitTelemetry();
  }

  public resumeFromSnapshot(snapshot: RunRecoverySnapshot): void {
    this.clearRunEntities();
    this.mode = 'playing';

    this.laneIndex = 1;
    this.sleighX = 0;
    this.sleighY = 0;
    this.sleighVelY = 0;
    this.isGrounded = true;
    this.sleighRoll = 0;
    this.sleighPitch = 0;

    this.distance = snapshot.distance;
    this.score = snapshot.score;
    this.giftsCollected = snapshot.gifts;
    this.giftStreak = 0;
    this.giftStreakTimer = 0;
    this.starsEarned = snapshot.starsEarned;
    this.maxLives = snapshot.maxLives;
    this.lives = Math.max(1, snapshot.lives);
    this.shieldCharges = snapshot.shieldCharges;
    this.invulnTimer = 2.0;
    this.turboCharge = snapshot.turboCharge;
    this.turboTimer = 0;
    this.timeSlowTimer = 0;
    this.timeScale = 1.0;
    this.combo = snapshot.combo;
    this.bnccCorrect = snapshot.bnccCorrect;
    this.bnccTotal = snapshot.bnccTotal;
    this.bnccStreak = snapshot.bnccStreak;
    this.lastStreetName = snapshot.currentStreet;
    this.neighborhoodIndex = snapshot.neighborhoodIndex;
    this.routeLap = snapshot.routeLap;
    this.cameraShake = 0;

    this.nextObstacleDist = this.distance + 40;
    this.nextGiftDist = this.distance + 18;
    this.nextClockDist = this.distance + 70;
    this.nextPortalDist = this.distance + 60;

    this.sleigh.shieldMesh.visible = this.shieldCharges > 0;
    this.snowWindSystem.resetForNewRun();
    this.emitTelemetry();
  }

  public triggerBnccChallengeNow(): void {
    if (this.mode !== 'playing') return;
    this.mode = 'challenge';
    soundEngine.playPortalEnter();
    this.emitTelemetry();
    this.callbacks.onTriggerBnccChallenge();
  }

  public moveLeft(): void {
    if (this.mode !== 'playing') return;
    if (this.laneIndex > 0) {
      this.laneIndex -= 1;
      soundEngine.playLaneShift();
    }
  }

  public moveRight(): void {
    if (this.mode !== 'playing') return;
    if (this.laneIndex < 2) {
      this.laneIndex += 1;
      soundEngine.playLaneShift();
    }
  }

  public jump(): void {
    if (this.mode !== 'playing') return;
    if (this.isGrounded) {
      this.isGrounded = false;
      this.sleighVelY = JUMP_VELOCITY;
      soundEngine.playJump();
    }
  }

  public activateTurbo(): void {
    if (this.mode !== 'playing') return;
    if (this.turboCharge >= 100 && this.turboTimer <= 0) {
      this.turboCharge = 0;
      this.turboTimer = 2.6 + (this.upgrades.speed - 1) * 0.5;
      soundEngine.playTurbo();
      this.callbacks.onFloatingFeedback('TURBO NATALINO ATIVADO!', 'cyan');
    }
  }

  public resolveBnccChallenge(correct: boolean, speedBonusRatio: number): {
    bonusPoints: number;
    bonusStars: number;
  } {
    this.bnccTotal += 1;
    const bnccMult = 1 + (this.upgrades.bnccBonus - 1) * 0.35;

    let bonusPoints = 0;
    let bonusStars = 0;

    if (correct) {
      this.bnccCorrect += 1;
      this.bnccStreak += 1;
      this.combo = Math.min(8, this.combo + 1);
      const basePts = 300 + Math.round(speedBonusRatio * 200);
      bonusPoints = Math.round(basePts * bnccMult * (1 + (this.combo - 1) * 0.15));
      bonusStars = Math.round((45 + Math.round(speedBonusRatio * 25)) * bnccMult);
      this.score += bonusPoints;
      this.starsEarned += bonusStars;
      this.turboCharge = Math.min(100, this.turboCharge + 45);
      this.turboTimer = Math.max(this.turboTimer, 1.8);
      this.invulnTimer = 2.6;
      this.triggerStarBurst();
      soundEngine.playTurbo();
      this.callbacks.onFloatingFeedback(
        `DESAFIO BNCC +${bonusPoints} PTS · SEQUÊNCIA ${this.bnccStreak}x`,
        'gold',
      );
    } else {
      this.bnccStreak = 0;
      this.combo = 1;
      bonusStars = 10; // Participation encouragement star reward
      this.starsEarned += bonusStars;
      this.invulnTimer = 2.2;
    }

    // Clear any obstacle right in front of Santa so resume is always 100% fair
    this.obstacles.forEach((o) => {
      if (o.mesh.position.z > -32 && o.mesh.position.z < 10) {
        o.hit = true;
        o.mesh.visible = false;
      }
    });

    this.mode = 'playing';
    this.emitTelemetry();
    return { bonusPoints, bonusStars };
  }

  public getCurrentTelemetry(): RunTelemetry {
    const activeAhead = this.portals.find((p) => !p.triggered && p.group.position.z < -1.2);
    const nextPortalMeters = activeAhead
      ? Math.max(0, Math.round(Math.abs(activeAhead.group.position.z + 1.2)))
      : Math.max(0, Math.round(this.nextPortalDist - this.distance + 124));

    return {
      score: Math.floor(this.score),
      gifts: this.giftsCollected,
      starsEarned: this.starsEarned,
      distance: Math.floor(this.distance),
      speedKmh: Math.round(this.getForwardSpeed() * 2.4),
      speedFactor: this.targetSpeedFactor,
      lives: this.lives,
      maxLives: this.maxLives,
      turboCharge: Math.floor(this.turboCharge),
      turboActive: this.turboTimer > 0,
      shieldCharges: this.shieldCharges,
      combo: this.combo,
      currentStreet: this.lastStreetName || 'Escola Municipal Educandário',
      neighborhoodIndex: this.neighborhoodIndex,
      totalNeighborhoods: ITAUBA_STREETS.length,
      routeLap: this.routeLap,
      bnccCorrect: this.bnccCorrect,
      bnccTotal: this.bnccTotal,
      bnccStreak: this.bnccStreak,
      nextPortalMeters,
      timeSlowRemaining: Math.max(0, Math.round(this.timeSlowTimer * 10) / 10),
      timeSlowDuration: TIME_SLOW_DURATION,
    };
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.clearRunEntities();
    this.snowWindSystem.dispose();
    this.textures.dispose();
    this.envRT?.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  // ==================== INTERNALS ====================

  private getForwardSpeed(): number {
    if (this.mode === 'menu') return 11 * Math.max(0.75, this.speedFactor);
    if (this.mode !== 'playing') return 0;
    const speedUpgradeBonus = 1 + (this.upgrades.speed - 1) * 0.12;
    const progression = Math.min(18, this.distance * 0.0085);
    const base = (24 + progression) * speedUpgradeBonus * this.speedFactor * this.timeScale;
    return this.turboTimer > 0 ? base * 1.48 : base;
  }

  private clearRunEntities(): void {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.obstacles = [];
    this.gifts.forEach((g) => this.scene.remove(g.mesh));
    this.gifts = [];
    this.clocks.forEach((c) => this.scene.remove(c.group));
    this.clocks = [];
    this.portals.forEach((p) => this.scene.remove(p.group));
    this.portals = [];
  }

  private spawnEntities(): void {
    // Spawn Gifts in inviting ribbons
    if (this.distance >= this.nextGiftDist) {
      const lane = Math.floor(Math.random() * 3);
      const count = 3 + Math.floor(Math.random() * 3);
      const isGoldenRow = Math.random() < 0.22;
      for (let i = 0; i < count; i++) {
        const golden = isGoldenRow && i === Math.floor(count / 2);
        const mesh = buildGiftBox(golden);
        mesh.position.set(LANE_X[lane], 0, -108 - i * 4.2);
        this.scene.add(mesh);
        this.gifts.push({
          mesh,
          isGolden: golden,
          collected: false,
          baseY: 0,
          phase: Math.random() * Math.PI * 2,
        });
      }
      this.nextGiftDist = this.distance + 24 + Math.random() * 14;
    }

    // Spawn Snowy Obstacles (never blocking all 3 lanes at once, never right inside a BNCC portal)
    if (this.distance >= this.nextObstacleDist && Math.abs(this.distance - this.nextPortalDist) > 22) {
      const count = this.distance > 420 && Math.random() < 0.38 ? 2 : 1;
      const lanes = [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, count);

      for (const lane of lanes) {
        const roll = Math.random();
        let kind: ObstacleKind = 'snowman';
        let jumpable = false;
        let mesh: THREE.Group;

        if (roll < 0.38) {
          kind = 'snowman';
          mesh = buildSnowmanObstacle();
        } else if (roll < 0.72) {
          kind = 'ice';
          mesh = buildIceClusterObstacle();
        } else {
          kind = 'barricade';
          jumpable = true;
          mesh = buildFestiveBarricadeObstacle();
        }

        mesh.position.set(LANE_X[lane], 0, -118);
        this.scene.add(mesh);
        this.obstacles.push({ mesh, kind, lane, jumpable, hit: false });
      }
      const gap = Math.max(20, 34 - this.distance * 0.006);
      this.nextObstacleDist = this.distance + gap + Math.random() * 10;
    }

    // Spawn Golden Clock Time-Slow Power-Up in a clear lane
    if (this.distance >= this.nextClockDist && Math.abs(this.distance - this.nextPortalDist) > 18) {
      const blockedLanes = new Set(
        this.obstacles
          .filter((o) => !o.hit && o.mesh.position.z < -98 && o.mesh.position.z > -128)
          .map((o) => o.lane),
      );
      const openLanes = [0, 1, 2].filter((l) => !blockedLanes.has(l));
      const lane = openLanes.length > 0
        ? openLanes[Math.floor(Math.random() * openLanes.length)]
        : Math.floor(Math.random() * 3);

      const { group, haloRing, handsGroup } = buildGoldenClockPowerUp();
      group.position.set(LANE_X[lane], 0, -114);
      this.scene.add(group);
      this.clocks.push({
        group,
        haloRing,
        handsGroup,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
      this.nextClockDist = this.distance + 115 + Math.random() * 45;
    }

    // Spawn Glowing BNCC Challenge Portal across the street
    if (this.distance >= this.nextPortalDist) {
      const { group, starEmblem } = buildBnccPortal(this.maxAnisotropy);
      group.position.set(0, 0, -125);
      this.scene.add(group);
      this.portals.push({ group, starEmblem, triggered: false });
      this.nextPortalDist = this.distance + 145 + Math.random() * 30;
    }
  }

  private emitTelemetry(): void {
    this.callbacks.onTelemetry(this.getCurrentTelemetry());
  }

  private handleHitObstacle(obs: ActiveObstacle): void {
    obs.hit = true;
    obs.mesh.visible = false;

    if (this.turboTimer > 0) {
      // Turbo smashes right through obstacles for bonus points!
      this.score += 75;
      soundEngine.playHit(true);
      this.callbacks.onFloatingFeedback('OBSTÁCULO QUEBRADO +75', 'cyan');
      return;
    }

    if (this.invulnTimer > 0) return;

    if (this.shieldCharges > 0) {
      this.shieldCharges -= 1;
      this.invulnTimer = 1.8;
      this.cameraShake = 0.35;
      this.sleigh.shieldMesh.visible = this.shieldCharges > 0;
      soundEngine.playHit(true);
      this.callbacks.onFloatingFeedback('ESCUDO MÁGICO PROTEGEU!', 'cyan');
      this.emitTelemetry();
      return;
    }

    this.lives -= 1;
    this.combo = 1;
    this.invulnTimer = 2.0;
    this.cameraShake = 0.55;
    soundEngine.playHit(false);
    this.callbacks.onFloatingFeedback('OPS! CUIDADO COM A NEVE!', 'rose');

    if (this.lives <= 0) {
      this.mode = 'gameover';
      const finalTel = this.getCurrentTelemetry();
      this.emitTelemetry();
      this.callbacks.onGameOver(finalTel);
    } else {
      this.emitTelemetry();
    }
  }

  private updateFrame(dt: number): void {
    this.elapsed += dt;
    this.speedFactor = THREE.MathUtils.damp(this.speedFactor, this.targetSpeedFactor, 7, dt);

    // Smooth time dilation when Golden Clock slow-motion is active
    const targetTimeScale = this.mode === 'playing' && this.timeSlowTimer > 0 ? TIME_SLOW_SCALE : 1.0;
    this.timeScale = THREE.MathUtils.damp(this.timeScale, targetTimeScale, 6.5, dt);

    // Subtle twilight atmosphere tint during slow-motion
    const slowBlend = THREE.MathUtils.clamp((1 - this.timeScale) / (1 - TIME_SLOW_SCALE), 0, 1);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerpColors(SKY_NORMAL_COLOR, SKY_SLOWMO_COLOR, slowBlend);
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(this.scene.background);
      }
    }

    const speed = this.getForwardSpeed();

    // Update dynamic 3D snow particles + wind-gust track streaks
    const windState = this.snowWindSystem.update({
      dt,
      elapsed: this.elapsed,
      speed,
      timeScale: this.timeScale,
      isPlaying: this.mode === 'playing',
      turboActive: this.turboTimer > 0,
      sleighX: this.sleighX,
      fogColor:
        this.scene.background instanceof THREE.Color
          ? this.scene.background
          : SKY_NORMAL_COLOR,
      pixelRatio: this.renderer.getPixelRatio(),
    });
    this.currentWindX = windState.windX;
    this.currentGustStrength = windState.gustStrength;

    // Recycle road, Itaúba street chunks & arches when moving
    if (speed > 0) {
      this.textures.roadMap.offset.y += dt * speed * 0.056;
      this.textures.snowGroundMap.offset.y += dt * speed * 0.088;

      const wrapFront = 26;
      const totalSpan = WORLD_CHUNK_COUNT * WORLD_CHUNK_SPACING;
      for (const ch of this.chunks) {
        ch.z += speed * dt;
        if (ch.z > wrapFront) {
          ch.z -= totalSpan;
        }
        ch.group.position.z = ch.z;
      }

      for (const arch of this.arches) {
        arch.position.z += speed * dt;
        if (arch.position.z > 24) {
          arch.position.z -= this.arches.length * 64;
        }
      }

      if (this.schoolLandmark) {
        this.schoolLandmark.position.z += speed * dt;
        if (this.schoolLandmark.position.z > 32) {
          this.schoolLandmark.position.z -= this.arches.length * 64;
        }
      }
    }

    // Animate reindeer gallop & sleigh bobbing
    const gallopRate = speed > 0 ? 10 + speed * 0.28 : 3.5;
    const gallopAmp = speed > 0 ? 0.65 : 0.14;
    this.sleigh.reindeerLegs.forEach((leg, idx) => {
      const phase = idx < 2 ? 0 : Math.PI;
      const sidePhase = idx % 2 === 0 ? 0 : 0.4;
      leg.rotation.x = Math.sin(this.elapsed * gallopRate + phase + sidePhase) * gallopAmp;
    });
    this.sleigh.reindeerGroup.position.y = Math.abs(Math.sin(this.elapsed * gallopRate)) * (speed > 0 ? 0.18 : 0.04);

    if (this.sleigh.magnetRing.visible) {
      this.sleigh.magnetRing.rotation.z = this.elapsed * 2.2;
    }
    if (this.sleigh.shieldMesh.visible) {
      this.sleigh.shieldMesh.rotation.y = this.elapsed * 1.4;
    }

    // Gameplay update
    if (this.mode === 'playing') {
      this.distance += speed * dt;
      this.score += speed * dt * 1.6;

      // Street & Real Neighborhood progression across Itaúba - MT
      const routeState = getStreetForDistance(this.distance);
      if (routeState.lap > this.routeLap) {
        this.routeLap = routeState.lap;
        this.score += 500;
        this.starsEarned += 60;
        this.triggerStarBurst();
        soundEngine.playLapComplete();
        this.callbacks.onFloatingFeedback('VOLTA COMPLETA POR ITAÚBA! +500 PTS', 'gold');
      }
      if (routeState.stop.name !== this.lastStreetName) {
        this.lastStreetName = routeState.stop.name;
        this.neighborhoodIndex = routeState.stop.order;
        this.callbacks.onStreetAnnouncement(
          `${routeState.stop.order}/${ITAUBA_STREETS.length} · ${routeState.stop.name}`,
          routeState.stop.subtitle,
        );
      }

      // Timers
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        this.sleigh.bodyGroup.visible = Math.floor(this.invulnTimer * 14) % 2 === 0 || this.turboTimer > 0;
      } else {
        this.sleigh.bodyGroup.visible = true;
      }

      if (this.giftStreakTimer > 0) {
        this.giftStreakTimer = Math.max(0, this.giftStreakTimer - dt);
        if (this.giftStreakTimer === 0) {
          this.giftStreak = 0;
        }
      }

      if (this.timeSlowTimer > 0) {
        this.timeSlowTimer = Math.max(0, this.timeSlowTimer - dt);
        if (this.timeSlowTimer === 0) {
          soundEngine.playClockResume();
          this.callbacks.onFloatingFeedback('TEMPO NORMAL RESTAURADO', 'cyan');
        }
      }

      if (this.turboTimer > 0) {
        this.turboTimer = Math.max(0, this.turboTimer - dt);
        this.sleigh.turboFlames.forEach((f, idx) => {
          f.visible = true;
          f.scale.set(1, 0.85 + Math.sin(this.elapsed * 38 + idx) * 0.25, 1);
        });
      } else {
        this.sleigh.turboFlames.forEach((f) => {
          f.visible = false;
        });
      }

      // Adapt race music tempo smoothly to Golden Clock slow-motion, speed controller, and Turbo
      const tempoMult =
        this.timeSlowTimer > 0
          ? 0.72
          : this.turboTimer > 0
            ? 1.14
            : 0.88 + this.speedFactor * 0.14;
      soundEngine.setMusicTempoMultiplier(tempoMult);

      // Smooth damped lateral lane steering + banking
      const targetX = LANE_X[this.laneIndex];
      const prevX = this.sleighX;
      this.sleighX = THREE.MathUtils.damp(this.sleighX, targetX, 11, dt);
      const lateralVel = (this.sleighX - prevX) / Math.max(0.001, dt);
      this.sleighRoll = THREE.MathUtils.damp(this.sleighRoll, -lateralVel * 0.032, 10, dt);

      // Vertical jump physics
      if (!this.isGrounded) {
        this.sleighVelY += GRAVITY * dt;
        this.sleighY += this.sleighVelY * dt;
        if (this.sleighY <= 0) {
          this.sleighY = 0;
          this.sleighVelY = 0;
          this.isGrounded = true;
        }
      }
      this.sleighPitch = THREE.MathUtils.damp(
        this.sleighPitch,
        this.isGrounded ? 0 : THREE.MathUtils.clamp(this.sleighVelY * 0.025, -0.22, 0.28),
        12,
        dt,
      );

      this.sleigh.root.position.set(this.sleighX, this.sleighY, 0);
      this.sleigh.root.rotation.set(this.sleighPitch, 0, this.sleighRoll);

      // Spawn trail sparkles behind runners (swept slightly by live crosswind gusts)
      for (let k = 0; k < 2; k++) {
        const idx = (this.trailCursor % (this.trailPositions.length / 3)) * 3;
        this.trailCursor++;
        this.trailPositions[idx] = this.sleighX + (k === 0 ? -0.7 : 0.7) + (Math.random() - 0.5) * 0.25;
        this.trailPositions[idx + 1] = this.sleighY + 0.16 + Math.random() * 0.2;
        this.trailPositions[idx + 2] = 1.45 + Math.random() * 0.4;
      }
      const trailWindDrift = this.currentWindX * 0.16 * dt;
      for (let i = 0; i < this.trailPositions.length; i += 3) {
        this.trailPositions[i] += trailWindDrift;
        this.trailPositions[i + 2] += speed * dt * 0.85;
        this.trailPositions[i + 1] += dt * 0.35;
      }
      this.trailPoints.geometry.attributes.position.needsUpdate = true;

      // Update 3D BNCC Golden Celebration Star Burst
      if (this.burstLife > 0) {
        this.burstLife = Math.max(0, this.burstLife - dt);
        const count = this.burstPositions.length / 3;
        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          this.burstPositions[i3] += this.burstVelocities[i3] * dt;
          this.burstPositions[i3 + 1] += this.burstVelocities[i3 + 1] * dt;
          this.burstPositions[i3 + 2] += this.burstVelocities[i3 + 2] * dt;
          this.burstVelocities[i3 + 1] -= 14 * dt;
        }
        this.burstPoints.geometry.attributes.position.needsUpdate = true;
        if (this.burstLife <= 0) {
          this.burstPoints.visible = false;
        }
      }

      // Spawn & move obstacles, gifts, and BNCC portals
      this.spawnEntities();

      const magnetRadius = 2.2 + (this.upgrades.magnet - 1) * 1.15;

      // Update Gifts
      for (let i = this.gifts.length - 1; i >= 0; i--) {
        const g = this.gifts[i];
        g.mesh.position.z += speed * dt;
        g.mesh.rotation.y += dt * 2.4;
        g.mesh.position.y = g.baseY + Math.sin(this.elapsed * 3.8 + g.phase) * 0.2;

        if (!g.collected) {
          const dx = this.sleighX - g.mesh.position.x;
          const dz = -0.8 - g.mesh.position.z;
          const dist2d = Math.hypot(dx, dz);

          if (dist2d < magnetRadius && g.mesh.position.z < 2) {
            if (Math.abs(dx) > 1.25 && this.upgrades.magnet >= 2) {
              soundEngine.playMagnetPull();
            }
            g.mesh.position.x = THREE.MathUtils.damp(g.mesh.position.x, this.sleighX, 11, dt);
            g.mesh.position.z = THREE.MathUtils.damp(g.mesh.position.z, -0.5, 9, dt);
          }

          if (Math.abs(g.mesh.position.x - this.sleighX) < 1.5 && Math.abs(g.mesh.position.z + 0.6) < 2.2) {
            g.collected = true;
            g.mesh.visible = false;
            this.giftsCollected += 1;
            this.giftStreak += 1;
            this.giftStreakTimer = 1.9;
            const streakBonus = !g.isGolden && this.giftStreak % 5 === 0 ? 50 : 0;
            const pts = (g.isGolden ? 150 : 40) * this.combo + streakBonus;
            const stars = g.isGolden ? 15 : 4;
            this.score += pts;
            this.starsEarned += stars;
            this.turboCharge = Math.min(100, this.turboCharge + (g.isGolden ? 18 : 7));
            soundEngine.playGift(g.isGolden, this.giftStreak);
            if (g.isGolden) {
              this.callbacks.onFloatingFeedback(`PRESENTE DOURADO +${pts}`, 'gold');
            } else if (streakBonus > 0) {
              this.callbacks.onFloatingFeedback(`SEQUÊNCIA ${this.giftStreak} PRESENTES! +${streakBonus}`, 'gold');
            }
          }
        }

        if (g.mesh.position.z > 14 || g.collected) {
          this.scene.remove(g.mesh);
          this.gifts.splice(i, 1);
        }
      }

      // Update Golden Clock Slow-Motion Power-Ups
      for (let i = this.clocks.length - 1; i >= 0; i--) {
        const c = this.clocks[i];
        c.group.position.z += speed * dt;
        c.group.rotation.y += dt * 1.9;
        c.group.position.y = Math.sin(this.elapsed * 3.2 + c.phase) * 0.22;
        c.haloRing.rotation.z += dt * 2.8;
        c.handsGroup.rotation.z -= dt * 3.4;

        if (!c.collected) {
          const dx = this.sleighX - c.group.position.x;
          const dz = -0.8 - c.group.position.z;
          const dist2d = Math.hypot(dx, dz);

          if (dist2d < magnetRadius + 0.6 && c.group.position.z < 2) {
            c.group.position.x = THREE.MathUtils.damp(c.group.position.x, this.sleighX, 10, dt);
            c.group.position.z = THREE.MathUtils.damp(c.group.position.z, -0.5, 8, dt);
          }

          if (Math.abs(c.group.position.x - this.sleighX) < 1.65 && Math.abs(c.group.position.z + 0.6) < 2.35) {
            c.collected = true;
            c.group.visible = false;
            this.timeSlowTimer = Math.min(8.5, Math.max(TIME_SLOW_DURATION, this.timeSlowTimer + 4.5));
            const pts = 120 * this.combo;
            this.score += pts;
            this.starsEarned += 10;
            this.triggerStarBurst();
            soundEngine.playClockSlowMo();
            this.callbacks.onFloatingFeedback(`RELÓGIO DOURADO · TEMPO LENTO! +${pts}`, 'gold');
            this.emitTelemetry();
          }
        }

        if (c.group.position.z > 14 || c.collected) {
          this.scene.remove(c.group);
          this.clocks.splice(i, 1);
        }
      }

      // Update Obstacles
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const o = this.obstacles[i];
        o.mesh.position.z += speed * dt;

        if (!o.hit) {
          const hitZ = o.mesh.position.z > -2.4 && o.mesh.position.z < 1.15;
          const hitX = Math.abs(o.mesh.position.x - this.sleighX) < 1.35;
          const clearedByJump = o.jumpable ? this.sleighY > 0.95 : this.sleighY > 2.25;
          if (hitZ && hitX && !clearedByJump) {
            this.handleHitObstacle(o);
          }
        }

        if (o.mesh.position.z > 14) {
          this.scene.remove(o.mesh);
          this.obstacles.splice(i, 1);
        }
      }

      // Update BNCC Challenge Portals
      for (let i = this.portals.length - 1; i >= 0; i--) {
        const p = this.portals[i];
        p.group.position.z += speed * dt;
        p.starEmblem.rotation.y += dt * 2.6;
        p.starEmblem.position.y = 3.1 + Math.sin(this.elapsed * 3.5) * 0.25;

        if (!p.triggered && p.group.position.z >= -1.2) {
          p.triggered = true;
          this.mode = 'challenge';
          soundEngine.playPortalEnter();
          this.emitTelemetry();
          this.callbacks.onTriggerBnccChallenge();
        }

        if (p.group.position.z > 18) {
          this.scene.remove(p.group);
          this.portals.splice(i, 1);
        }
      }

      // Throttle HUD updates cleanly (~10Hz)
      this.telemetryAccum += dt;
      if (this.telemetryAccum >= 0.1) {
        this.telemetryAccum = 0;
        this.emitTelemetry();
      }
    }

    // Smooth camera choreography per screen mode
    this.updateCamera(dt);
  }

  private updateCamera(dt: number): void {
    const speedFovOffset = (this.speedFactor - 1) * 8;
    const slowMoFovShift = this.timeSlowTimer > 0 ? -4 : 0;
    const targetFov =
      this.mode === 'playing'
        ? this.turboTimer > 0
          ? 68
          : THREE.MathUtils.clamp(58 + speedFovOffset + slowMoFovShift, 52, 64)
        : 58;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    if (this.mode === 'garage') {
      // Smooth showcase orbit around Santa's sleigh on snowy Itaúba street
      this.garageOrbitAngle += dt * 0.32;
      const radius = 7.4;
      _camTarget.set(
        Math.sin(this.garageOrbitAngle) * radius,
        3.15,
        Math.cos(this.garageOrbitAngle) * radius - 1.1,
      );
      _camLook.set(0, 1.15, -1.1);
      this.camera.position.lerp(_camTarget, 1 - Math.exp(-5 * dt));
      this.camera.lookAt(_camLook);
      return;
    }

    if (this.mode === 'menu') {
      // Scenic animated title camera gliding beside & behind Santa's sleigh
      const sway = Math.sin(this.elapsed * 0.45) * 2.2;
      _camTarget.set(2.8 + sway, 4.1, 8.6);
      _camLook.set(0, 1.35, -3.5);
      this.camera.position.lerp(_camTarget, 1 - Math.exp(-4 * dt));
      this.camera.lookAt(_camLook);
      return;
    }

    // Dynamic third-person chase camera with subtle turn tracking & impact shake
    let shakeX = 0;
    let shakeY = 0;
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 1.8);
      shakeX = (Math.random() - 0.5) * this.cameraShake * 0.9;
      shakeY = (Math.random() - 0.5) * this.cameraShake * 0.6;
    }

    // Subtle organic camera micro-sway during strong snow gusts
    const gustSwayX =
      this.mode === 'playing'
        ? Math.sin(this.elapsed * 3.8) * this.currentGustStrength * 0.16
        : 0;

    _camTarget.set(
      this.sleighX * 0.62 + shakeX + gustSwayX,
      5.15 + this.sleighY * 0.35 + shakeY,
      8.8 + (this.turboTimer > 0 ? 0.85 : 0),
    );
    _camLook.set(this.sleighX * 0.35, 1.45 + this.sleighY * 0.25, -14);

    this.camera.position.lerp(_camTarget, 1 - Math.exp(-8.5 * dt));
    this.camera.lookAt(_camLook);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
    this.lastTimeMs = now;

    this.updateFrame(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onWebglError?.();
  };
}
