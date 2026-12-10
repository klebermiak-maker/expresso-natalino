import * as THREE from 'three';
import {
  SLEIGH_PAINTS,
  SLEIGH_RUNNERS,
} from '../data/sleighConfig';
import { SleighCustomization, SleighUpgrades } from '../types/game';
import { createBannerTexture, ProceduralTexturePack } from './textures';

export interface SleighRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  reindeerGroup: THREE.Group;
  reindeerLegs: THREE.Mesh[];
  shieldMesh: THREE.Mesh;
  magnetRing: THREE.Mesh;
  turboFlames: THREE.Mesh[];
  headlightGlow: THREE.PointLight;
  applyCustomization: (custom: SleighCustomization, upgrades: SleighUpgrades) => void;
}

export function buildSantaSleigh(
  customization: SleighCustomization,
  upgrades: SleighUpgrades,
  contactShadowMap: THREE.CanvasTexture,
): SleighRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Soft contact shadow directly on the snowy street
  const shadowGeo = new THREE.PlaneGeometry(3.1, 6.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.03, -0.5);
  root.add(shadowMesh);

  // Shared materials dynamically updated by customization
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c81e2b'),
    roughness: 0.24,
    metalness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#eab308'),
    roughness: 0.22,
    metalness: 0.88,
  });
  const runnerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f5b82e'),
    roughness: 0.2,
    metalness: 0.9,
  });
  const woodFloorMat = new THREE.MeshStandardMaterial({
    color: 0x5c341d,
    roughness: 0.78,
    metalness: 0.05,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.85,
    metalness: 0.02,
  });

  // 1. Curved metallic runners (TubeGeometry along swept CatmullRomCurve3)
  const runnerPoints = [
    new THREE.Vector3(0, 0.12, 1.45),
    new THREE.Vector3(0, 0.12, 0.2),
    new THREE.Vector3(0, 0.14, -1.05),
    new THREE.Vector3(0, 0.45, -1.65),
    new THREE.Vector3(0, 0.86, -1.45),
  ];
  const runnerCurve = new THREE.CatmullRomCurve3(runnerPoints);
  const runnerGeo = new THREE.TubeGeometry(runnerCurve, 26, 0.065, 10, false);

  for (const side of [-0.74, 0.74]) {
    const runner = new THREE.Mesh(runnerGeo, runnerMat);
    runner.position.x = side;
    runner.castShadow = true;
    bodyGroup.add(runner);

    // Vertical struts connecting runners to sleigh hull
    for (const sz of [-0.7, 0.1, 0.9]) {
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8),
        runnerMat,
      );
      strut.position.set(side, 0.34, sz);
      strut.castShadow = true;
      bodyGroup.add(strut);
    }
  }

  // 2. Sculpted curved sleigh side walls (ExtrudeGeometry with bevels)
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-1.35, 0);
  sideShape.lineTo(1.25, 0);
  sideShape.quadraticCurveTo(1.55, 0.45, 1.25, 0.98);
  sideShape.lineTo(0.45, 0.88);
  sideShape.quadraticCurveTo(0.05, 0.48, -0.45, 0.56);
  sideShape.lineTo(-1.15, 0.88);
  sideShape.quadraticCurveTo(-1.55, 0.55, -1.35, 0);

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  sideGeo.rotateY(Math.PI / 2);

  const leftWall = new THREE.Mesh(sideGeo, paintMat);
  leftWall.position.set(-0.76, 0.48, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  bodyGroup.add(leftWall);

  const rightWall = new THREE.Mesh(sideGeo, paintMat);
  rightWall.position.set(0.66, 0.48, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  bodyGroup.add(rightWall);

  // Sleigh floorboard, front curved cowl, rear backrest, and gold trim rails
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 2.55), woodFloorMat);
  floor.position.set(0, 0.52, -0.05);
  floor.castShadow = true;
  bodyGroup.add(floor);

  const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.62, 0.22), paintMat);
  frontCowl.position.set(0, 0.82, -1.24);
  frontCowl.rotation.x = 0.28;
  frontCowl.castShadow = true;
  bodyGroup.add(frontCowl);

  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.12), accentMat);
  frontTrim.position.set(0, 1.12, -1.32);
  bodyGroup.add(frontTrim);

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.78, 0.18), paintMat);
  backRest.position.set(0, 0.94, 1.16);
  backRest.rotation.x = -0.18;
  backRest.castShadow = true;
  bodyGroup.add(backRest);

  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.12), accentMat);
  backTrim.position.set(0, 1.32, 1.24);
  bodyGroup.add(backTrim);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.24, 0.72), velvetMat);
  seatCushion.position.set(0, 0.72, 0.05);
  bodyGroup.add(seatCushion);

  // 3. Santa Claus (Composite 10-part figure)
  const santa = new THREE.Group();
  santa.position.set(0, 0.84, 0.05);
  bodyGroup.add(santa);

  const santaSuitMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.72 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdba8c, roughness: 0.65 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.68, 12), santaSuitMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  santa.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.12, 12), beltMat);
  belt.position.y = 0.24;
  santa.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.1), accentMat);
  buckle.position.set(0, 0.24, -0.36);
  santa.add(buckle);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 8, 14), furMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.66;
  santa.add(collar);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), skinMat);
  head.position.y = 0.86;
  head.castShadow = true;
  santa.add(head);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 10), furMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.68, -0.14);
  santa.add(beard);

  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 14), furMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.y = 1.02;
  santa.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.46, 12), santaSuitMat);
  hatCone.position.set(0, 1.22, 0.08);
  hatCone.rotation.x = -0.32;
  santa.add(hatCone);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), furMat);
  pomPom.position.set(0, 1.4, 0.24);
  santa.add(pomPom);

  // Arms reaching toward the reins
  for (const side of [-0.36, 0.36]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.34, 6, 8), santaSuitMat);
    arm.position.set(side, 0.5, -0.24);
    arm.rotation.x = Math.PI / 2.6;
    santa.add(arm);

    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), beltMat);
    mitten.position.set(side * 0.9, 0.46, -0.48);
    santa.add(mitten);
  }

  // 4. Accessory Slots (Classic Sack, Lit Mini Pine Tree, Itaúba Lanterns, Star Turbines)
  const accessoryGroups: Record<string, THREE.Group> = {};

  // 4a. Classic Gift Sack
  const sackGroup = new THREE.Group();
  const sackMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.88 });
  const sackBody = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), sackMat);
  sackBody.scale.set(1.1, 0.95, 0.9);
  sackBody.position.set(0, 1.04, 0.72);
  sackBody.castShadow = true;
  sackGroup.add(sackBody);
  const miniColors = [0xfacc15, 0x38bdf8, 0x22c55e];
  miniColors.forEach((col, idx) => {
    const miniGift = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: 0.15 }),
    );
    miniGift.position.set((idx - 1) * 0.26, 1.48 + (idx === 1 ? 0.08 : 0), 0.7);
    miniGift.rotation.set(0.15 * idx, 0.4 * idx, 0.1);
    sackGroup.add(miniGift);
  });
  bodyGroup.add(sackGroup);
  accessoryGroups.saco_classico = sackGroup;

  // 4b. Mini Lit Pine Tree
  const treeAccGroup = new THREE.Group();
  treeAccGroup.position.set(0, 0.65, 0.78);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.48 - i * 0.11, 0.52, 8),
      pineMat,
    );
    cone.position.y = 0.35 + i * 0.34;
    cone.castShadow = true;
    treeAccGroup.add(cone);
  }
  const treeStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.2,
      metalness: 0.8,
    }),
  );
  treeStar.position.y = 1.42;
  treeAccGroup.add(treeStar);
  bodyGroup.add(treeAccGroup);
  accessoryGroups.arvore_luzes = treeAccGroup;

  // 4c. Itaúba Twin Golden Lanterns
  const lanternAccGroup = new THREE.Group();
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });
  for (const side of [-0.72, 0.72]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8), accentMat);
    post.position.set(side, 1.22, -1.24);
    lanternAccGroup.add(post);

    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.24, 6), lanternGlassMat);
    lamp.position.set(side, 1.48, -1.24);
    lanternAccGroup.add(lamp);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 6), accentMat);
    cap.position.set(side, 1.66, -1.24);
    lanternAccGroup.add(cap);
  }
  bodyGroup.add(lanternAccGroup);
  accessoryGroups.lanterna_itauba = lanternAccGroup;

  // 4d. Twin Star Rocket Thrusters
  const turboAccGroup = new THREE.Group();
  const thrusterMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.18,
  });
  const nozzleGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  for (const side of [-0.94, 0.94]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.05, 12), thrusterMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(side, 0.8, 0.48);
    pod.castShadow = true;
    turboAccGroup.add(pod);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 14), accentMat);
    ring.position.set(side, 0.8, 0.15);
    turboAccGroup.add(ring);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 12), nozzleGlowMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(side, 0.8, 1.04);
    turboAccGroup.add(nozzle);
  }
  bodyGroup.add(turboAccGroup);
  accessoryGroups.turbo_estelar = turboAccGroup;

  // 5. Rear Turbo Flames (visible during active turbo boost)
  const turboFlames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });
  for (const side of [-0.55, 0.55]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 10), flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(side, 0.72, 1.78);
    flame.visible = false;
    bodyGroup.add(flame);
    turboFlames.push(flame);
  }

  // 6. Animated Lead Reindeer (Rudolph) in front of the sleigh
  const reindeerGroup = new THREE.Group();
  reindeerGroup.position.set(0, 0, -2.95);
  root.add(reindeerGroup);

  const deerFurMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.84 });
  const deerBellyMat = new THREE.MeshStandardMaterial({ color: 0xd6b08c, roughness: 0.88 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78 });
  const redNoseMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xef4444,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const deerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.78, 8, 12), deerFurMat);
  deerBody.rotation.x = Math.PI / 2;
  deerBody.position.set(0, 0.96, 0);
  deerBody.castShadow = true;
  reindeerGroup.add(deerBody);

  const deerChest = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), deerBellyMat);
  deerChest.position.set(0, 0.92, -0.34);
  reindeerGroup.add(deerChest);

  const deerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.58, 10), deerFurMat);
  deerNeck.position.set(0, 1.32, -0.45);
  deerNeck.rotation.x = 0.28;
  reindeerGroup.add(deerNeck);

  const deerHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.44), deerFurMat);
  deerHead.position.set(0, 1.58, -0.64);
  deerHead.castShadow = true;
  reindeerGroup.add(deerHead);

  const rudolphNose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), redNoseMat);
  rudolphNose.position.set(0, 1.56, -0.88);
  reindeerGroup.add(rudolphNose);

  const deerCollar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 14), velvetMat);
  deerCollar.position.set(0, 1.15, -0.42);
  deerCollar.rotation.x = Math.PI / 2.4;
  reindeerGroup.add(deerCollar);

  const deerBell = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), accentMat);
  deerBell.position.set(0, 1.06, -0.58);
  reindeerGroup.add(deerBell);

  // Antlers
  for (const side of [-0.14, 0.14]) {
    const mainAntler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.48, 6), antlerMat);
    mainAntler.position.set(side * 1.3, 1.88, -0.54);
    mainAntler.rotation.z = side > 0 ? -0.38 : 0.38;
    reindeerGroup.add(mainAntler);

    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.24, 6), antlerMat);
    fork.position.set(side * 2.1, 1.98, -0.58);
    fork.rotation.z = side > 0 ? -0.9 : 0.9;
    reindeerGroup.add(fork);
  }

  // Reindeer legs (articulated for galloping animation)
  const legGeo = new THREE.CylinderGeometry(0.065, 0.05, 0.78, 8);
  legGeo.translate(0, -0.35, 0);
  const legPositions: [number, number, number][] = [
    [-0.2, 0.78, -0.35],
    [0.2, 0.78, -0.35],
    [-0.2, 0.78, 0.35],
    [0.2, 0.78, 0.35],
  ];
  const reindeerLegs = legPositions.map(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, deerFurMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    reindeerGroup.add(leg);
    return leg;
  });

  // Glowing golden reins connecting sleigh front to reindeer collar
  const reinMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
    metalness: 0.7,
    roughness: 0.3,
  });
  for (const side of [-0.45, 0.45]) {
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.7, 1.24, -0.35),
      new THREE.Vector3(side * 0.85, 0.96, -1.55),
      new THREE.Vector3(side * 0.42, 1.15, -3.28),
    ]);
    const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 12, 0.022, 6, false), reinMat);
    root.add(rein);
  }

  // 7. Protective Magic Shield Dome (shown when shield active)
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 22, 16),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      wireframe: true,
      depthWrite: false,
    }),
  );
  shieldMesh.position.set(0, 1.15, -0.7);
  shieldMesh.scale.set(0.85, 0.68, 1.45);
  shieldMesh.visible = false;
  root.add(shieldMesh);

  // 8. Gift Magnet Aura Ring underneath sleigh
  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.04, 8, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.position.set(0, 0.12, -0.3);
  magnetRing.visible = false;
  root.add(magnetRing);

  // Warm front headlight glow
  const headlightGlow = new THREE.PointLight(0xffd27d, 4.5, 18, 1.6);
  headlightGlow.position.set(0, 1.45, -1.65);
  bodyGroup.add(headlightGlow);

  const applyCustomization = (custom: SleighCustomization, upg: SleighUpgrades) => {
    const paint = SLEIGH_PAINTS.find((p) => p.id === custom.paint) ?? SLEIGH_PAINTS[0];
    const runner = SLEIGH_RUNNERS.find((r) => r.id === custom.runner) ?? SLEIGH_RUNNERS[0];

    paintMat.color.set(paint.primaryHex);
    accentMat.color.set(paint.accentHex);

    runnerMat.color.set(runner.colorHex);
    runnerMat.metalness = runner.metalness;
    runnerMat.roughness = runner.roughness;

    Object.entries(accessoryGroups).forEach(([key, grp]) => {
      grp.visible = key === custom.accessory || (key === 'saco_classico' && custom.accessory !== 'arvore_luzes');
    });
    // Ensure classic sack stays visible with lantern & turbo so Santa always carries gifts
    if (custom.accessory === 'arvore_luzes') {
      accessoryGroups.saco_classico.visible = false;
      accessoryGroups.arvore_luzes.visible = true;
    }

    magnetRing.visible = upg.magnet >= 2;
    headlightGlow.intensity = custom.accessory === 'lanterna_itauba' ? 7.5 : 4.5;
  };

  applyCustomization(customization, upgrades);

  return {
    root,
    bodyGroup,
    reindeerGroup,
    reindeerLegs,
    shieldMesh,
    magnetRing,
    turboFlames,
    headlightGlow,
    applyCustomization,
  };
}

export function buildGiftBox(isGolden: boolean): THREE.Group {
  const group = new THREE.Group();
  const palettes = [
    { box: 0xe11d48, ribbon: 0xfde047 },
    { box: 0x0284c7, ribbon: 0xf8fafc },
    { box: 0x16a34a, ribbon: 0xfef08a },
    { box: 0x7c3aed, ribbon: 0xfde047 },
  ];
  const pick = isGolden
    ? { box: 0xf59e0b, ribbon: 0xffffff }
    : palettes[Math.floor(Math.random() * palettes.length)];

  const size = isGolden ? 0.92 : 0.78;
  const boxMat = new THREE.MeshStandardMaterial({
    color: pick.box,
    roughness: isGolden ? 0.2 : 0.35,
    metalness: isGolden ? 0.78 : 0.15,
    emissive: isGolden ? 0xb45309 : 0x000000,
    emissiveIntensity: isGolden ? 0.35 : 0,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: pick.ribbon,
    roughness: 0.25,
    metalness: 0.6,
  });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), boxMat);
  cube.position.y = size / 2 + 0.18;
  cube.castShadow = true;
  group.add(cube);

  // Wrapping ribbons
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(size + 0.04, size + 0.04, size * 0.22), ribbonMat);
  rib1.position.y = cube.position.y;
  group.add(rib1);

  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.22, size + 0.04, size + 0.04), ribbonMat);
  rib2.position.y = cube.position.y;
  group.add(rib2);

  // Top bow loops
  for (const ang of [0, Math.PI / 2]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(size * 0.2, 0.055, 6, 12), ribbonMat);
    bow.position.y = size + 0.26;
    bow.rotation.y = ang;
    group.add(bow);
  }

  return group;
}

export function buildGoldenClockPowerUp(): {
  group: THREE.Group;
  haloRing: THREE.Mesh;
  handsGroup: THREE.Group;
} {
  const group = new THREE.Group();

  const goldCaseMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.92,
    roughness: 0.16,
    emissive: 0xb45309,
    emissiveIntensity: 0.42,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    roughness: 0.35,
    metalness: 0.05,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.45,
  });
  const handMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.55,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.1,
    roughness: 0.15,
    metalness: 0.2,
  });

  // Main golden pocket watch body oriented upright facing the sleigh
  const watchBody = new THREE.Group();
  watchBody.position.y = 1.1;
  group.add(watchBody);

  const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 24), goldCaseMat);
  casing.rotation.x = Math.PI / 2;
  casing.castShadow = true;
  watchBody.add(casing);

  // Ornate bevelled outer gold bezel
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.085, 10, 26), goldCaseMat);
  watchBody.add(bezel);

  // Double-sided luminous ivory clock dial
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.24, 24), faceMat);
  dial.rotation.x = Math.PI / 2;
  watchBody.add(dial);

  // 4 cardinal hour markers (12, 3, 6, 9) on both front and back faces
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    for (const zSide of [-0.13, 0.13]) {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.025), goldCaseMat);
      marker.position.set(Math.sin(ang) * 0.39, Math.cos(ang) * 0.39, zSide);
      marker.rotation.z = -ang;
      watchBody.add(marker);
    }
  }

  // Animated clock hands group (visible on both sides)
  const handsGroup = new THREE.Group();
  watchBody.add(handsGroup);
  for (const zSide of [-0.135, 0.135]) {
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.025), handMat);
    hourHand.position.set(0.06, 0.09, zSide);
    hourHand.rotation.z = -0.55;
    handsGroup.add(hourHand);

    const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.025), handMat);
    minuteHand.position.set(0, 0.14, zSide);
    handsGroup.add(minuteHand);

    const centerPin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldCaseMat);
    centerPin.position.set(0, 0, zSide);
    handsGroup.add(centerPin);
  }

  // Pocket watch top stem, sapphire winding crown, and hanging bow loop
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.22, 10), goldCaseMat);
  stem.position.y = 0.72;
  watchBody.add(stem);

  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), gemMat);
  crown.position.y = 0.84;
  watchBody.add(crown);

  const bowLoop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), goldCaseMat);
  bowLoop.position.y = 0.94;
  watchBody.add(bowLoop);

  // Glowing golden time-aura halo ring orbiting the pocket watch
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.045, 8, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  haloRing.position.y = 1.1;
  haloRing.rotation.x = Math.PI / 3;
  group.add(haloRing);

  return { group, haloRing, handsGroup };
}

export function buildSnowmanObstacle(): THREE.Group {
  const group = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9, metalness: 0.02 });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.82 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 });

  const base = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 12), snowMat);
  base.position.y = 0.64;
  base.castShadow = true;
  group.add(base);

  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 12), snowMat);
  mid.position.y = 1.54;
  mid.castShadow = true;
  group.add(mid);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 12), snowMat);
  head.position.y = 2.26;
  head.castShadow = true;
  group.add(head);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 8, 14), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.94;
  group.add(scarf);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 8), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.26, 0.4);
  group.add(nose);

  // Top hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 12), coalMat);
  brim.position.y = 2.58;
  group.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.44, 12), coalMat);
  crown.position.y = 2.82;
  group.add(crown);

  return group;
}

export function buildIceClusterObstacle(): THREE.Group {
  const group = new THREE.Group();
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    emissive: 0x0284c7,
    emissiveIntensity: 0.16,
  });
  const moundMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.32, 10), moundMat);
  base.position.y = 0.16;
  group.add(base);

  const shards: [number, number, number, number, number][] = [
    [0, 1.05, 0, 0.48, 1.95],
    [-0.45, 0.72, 0.22, 0.34, 1.35],
    [0.46, 0.78, -0.18, 0.36, 1.48],
    [0.12, 0.62, 0.42, 0.28, 1.12],
  ];
  shards.forEach(([sx, sy, sz, rad, h], idx) => {
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), iceMat);
    crystal.position.set(sx, sy, sz);
    crystal.rotation.set(idx * 0.12 - 0.15, idx * 0.8, (idx - 1.5) * 0.18);
    crystal.castShadow = true;
    group.add(crystal);
  });

  return group;
}

export function buildFestiveBarricadeObstacle(): THREE.Group {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.92 });

  // Low jumpable festive snow barricade
  for (const side of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.15, 10), whiteMat);
    post.position.set(side, 0.58, 0);
    post.castShadow = true;
    group.add(post);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), redMat);
    cap.position.set(side, 1.18, 0);
    group.add(cap);
  }

  const plank = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.34, 0.18), redMat);
  plank.position.set(0, 0.72, 0);
  plank.castShadow = true;
  group.add(plank);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.2), whiteMat);
  stripe.position.set(0, 0.72, 0);
  group.add(stripe);

  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.14, 0.24), snowMat);
  snowCap.position.set(0, 0.94, 0);
  group.add(snowCap);

  return group;
}

export function buildBnccPortal(maxAnisotropy: number): {
  group: THREE.Group;
  starEmblem: THREE.Mesh;
} {
  const group = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.2,
  });

  // Twin glowing portals spanning all 3 lanes
  for (const side of [-5.2, 5.2]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 5.2, 12), pillarMat);
    pillar.position.set(side, 2.6, 0);
    group.add(pillar);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 16), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(side, 4.9, 0);
    group.add(ring);
  }

  const bannerTex = createBannerTexture(
    'PORTAL BNCC · DESAFIO',
    'PORTUGUÊS & MATEMÁTICA · PONTOS BÔNUS',
    '#0c4a6e',
    '#fde047',
    maxAnisotropy,
  );
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 1.45, 0.25),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: 0x0369a1,
      emissiveIntensity: 0.3,
      roughness: 0.35,
    }),
  );
  banner.position.set(0, 5.1, 0);
  group.add(banner);

  // Floating rotating golden knowledge crystal/star
  const starEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), goldMat);
  starEmblem.position.set(0, 3.1, 0);
  group.add(starEmblem);

  return { group, starEmblem };
}

export function buildItaubaArch(
  title: string,
  subtitle: string,
  maxAnisotropy: number,
): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.82,
    roughness: 0.24,
  });

  for (const side of [-6.2, 6.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 6.2, 10), postMat);
    col.position.set(side, 3.1, 0);
    col.castShadow = true;
    group.add(col);

    const ornament = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), trimMat);
    ornament.position.set(side, 6.3, 0);
    group.add(ornament);
  }

  const bannerTex = createBannerTexture(title, subtitle, '#991b1b', '#fde047', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(12.8, 1.85, 0.35),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: 0x450a0a,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    }),
  );
  sign.position.set(0, 5.7, 0);
  group.add(sign);

  return group;
}

export function buildItaubaBuilding(
  variant: number,
  textures: ProceduralTexturePack,
): THREE.Group {
  const group = new THREE.Group();
  const w = 5.4 + (variant % 3) * 1.4;
  const h = 4.6 + (variant % 4) * 1.5;
  const d = 5.8 + (variant % 2) * 1.6;

  const facadeTex = textures.buildingFacades[variant % textures.buildingFacades.length];
  const wallMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    roughness: 0.72,
    metalness: 0.05,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 });
  const awningMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0xb91c1c : 0x15803d,
    roughness: 0.65,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Pitched Brazilian ceramic roof capped with crisp snow
  const roofBase = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.76, 2.2, 4), terracottaMat);
  roofBase.rotation.y = Math.PI / 4;
  roofBase.position.y = h + 1.05;
  group.add(roofBase);

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.74, 2.05, 4), roofMat);
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.position.y = h + 1.24;
  group.add(roofSnow);

  // Front festive storefront awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.22, 1.15), awningMat);
  awning.position.set(0, 2.35, d / 2 + 0.45);
  awning.rotation.x = 0.25;
  group.add(awning);

  return group;
}

export function buildSnowyTree(isPalm: boolean): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.92 });

  if (isPalm) {
    // Snow-frosted Mato Grosso Royal Palm!
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 5.2, 8), trunkMat);
    trunk.position.y = 2.6;
    trunk.castShadow = true;
    group.add(trunk);

    const frondMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5), frondMat);
      frond.position.set(Math.cos(ang) * 0.85, 5.15, Math.sin(ang) * 0.85);
      frond.rotation.z = -Math.cos(ang) * 1.15;
      frond.rotation.x = Math.sin(ang) * 1.15;
      group.add(frond);
    }
    const snowCrown = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), snowMat);
    snowCrown.position.y = 5.35;
    group.add(snowCrown);
  } else {
    // Festive Snow-Laden Pine Tree
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.2, 8), trunkMat);
    trunk.position.y = 0.6;
    group.add(trunk);

    const pineMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.86 });
    const layers = [
      { r: 1.65, h: 1.9, y: 1.95 },
      { r: 1.28, h: 1.65, y: 3.15 },
      { r: 0.86, h: 1.35, y: 4.15 },
    ];
    for (const layer of layers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(layer.r, layer.h, 8), pineMat);
      cone.position.y = layer.y;
      cone.castShadow = true;
      group.add(cone);

      const snowCap = new THREE.Mesh(
        new THREE.ConeGeometry(layer.r * 0.82, layer.h * 0.45, 8),
        snowMat,
      );
      snowCap.position.y = layer.y + layer.h * 0.28;
      group.add(snowCap);
    }
  }
  return group;
}

export function buildStreetLamp(): THREE.Group {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.75,
    roughness: 0.35,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.8,
    roughness: 0.1,
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 4.8, 8), ironMat);
  pole.position.y = 2.4;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.1), ironMat);
  arm.position.set(0.42, 4.72, 0);
  group.add(arm);

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bulbMat);
  lantern.position.set(0.84, 4.56, 0);
  group.add(lantern);

  return group;
}

export function buildEducandarioSchoolLandmark(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

  // Main central school pavilion
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 5.2, 6.4), wallMat);
  mainHall.position.y = 2.6;
  mainHall.castShadow = true;
  mainHall.receiveShadow = true;
  group.add(mainHall);

  // Blue architectural base band
  const baseBand = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.85, 6.55), trimMat);
  baseBand.position.y = 0.42;
  group.add(baseBand);

  // Pitched ceramic roof & snow blanket
  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 2.6, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.05, 1, 0.72);
  roof.position.y = 6.45;
  group.add(roof);

  const snowRoof = new THREE.Mesh(new THREE.ConeGeometry(8.05, 2.45, 4), snowMat);
  snowRoof.rotation.y = Math.PI / 4;
  snowRoof.scale.set(1.05, 1, 0.72);
  snowRoof.position.y = 6.66;
  group.add(snowRoof);

  // Entrance portico with twin columns
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.36, 2.2), trimMat);
  porticoRoof.position.set(0, 3.6, 4.1);
  group.add(porticoRoof);

  const porticoSnow = new THREE.Mesh(new THREE.BoxGeometry(4.68, 0.16, 2.26), snowMat);
  porticoSnow.position.set(0, 3.84, 4.1);
  group.add(porticoSnow);

  for (const sx of [-1.85, 1.85]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.5, 10), pillarMat);
    col.position.set(sx, 1.75, 4.8);
    group.add(col);
  }

  // Glowing classroom windows across facade
  for (const wx of [-3.6, -2.1, 2.1, 3.6]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.15), windowMat);
    win.position.set(wx, 2.6, 3.22);
    group.add(win);
  }

  // Official illuminated school nameplate
  const signTex = createBannerTexture(
    'ESCOLA MUNICIPAL EDUCANDÁRIO',
    'LARGADA · RUA MADRE BÁRBARA MAIX · ITAÚBA - MT',
    '#1e3a8a',
    '#fde047',
    maxAnisotropy,
  );
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 1.35, 0.22),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0x172554,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    }),
  );
  signBoard.position.set(0, 4.65, 3.35);
  group.add(signBoard);

  // Courtyard flagpoles (Brazil & Mato Grosso colors)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.25 });
  const flagColors = [0x16a34a, 0x2563eb];
  flagColors.forEach((hex, i) => {
    const px = -4.2 + i * 1.1;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 5.4, 8), poleMat);
    pole.position.set(px, 2.7, 5.1);
    group.add(pole);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.58, 0.05),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 }),
    );
    flag.position.set(px + 0.48, 5.0, 5.1);
    group.add(flag);
  });

  return group;
}

