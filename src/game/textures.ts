import * as THREE from 'three';

export interface ProceduralTexturePack {
  roadMap: THREE.CanvasTexture;
  snowGroundMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  sparkleMap: THREE.CanvasTexture;
  buildingFacades: THREE.CanvasTexture[];
  dispose: () => void;
}

export function createSnowyRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base winter twilight asphalt
  ctx.fillStyle = '#253047';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle asphalt grain & frost patches
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const size = Math.random() * 2.5 + 0.5;
    const bright = Math.random() > 0.65;
    ctx.fillStyle = bright ? 'rgba(210, 230, 255, 0.08)' : 'rgba(10, 15, 28, 0.14)';
    ctx.fillRect(x, y, size, size);
  }

  // Snow drifts encroaching on left & right road edges
  const leftGrad = ctx.createLinearGradient(0, 0, 72, 0);
  leftGrad.addColorStop(0, 'rgba(241, 245, 255, 0.98)');
  leftGrad.addColorStop(0.55, 'rgba(226, 238, 255, 0.55)');
  leftGrad.addColorStop(1, 'rgba(226, 238, 255, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, 72, 1024);

  const rightGrad = ctx.createLinearGradient(440, 0, 512, 0);
  rightGrad.addColorStop(0, 'rgba(226, 238, 255, 0)');
  rightGrad.addColorStop(0.45, 'rgba(226, 238, 255, 0.55)');
  rightGrad.addColorStop(1, 'rgba(241, 245, 255, 0.98)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(440, 0, 72, 1024);

  // Crisp curb edge lines
  ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.fillRect(46, 0, 6, 1024);
  ctx.fillRect(460, 0, 6, 1024);

  // 3-lane dashed festive gold-white dividers (lanes at 1/3 and 2/3)
  ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
  const laneX1 = Math.round(512 * 0.36);
  const laneX2 = Math.round(512 * 0.64);
  for (let y = 24; y < 1024; y += 128) {
    ctx.fillRect(laneX1 - 4, y, 8, 66);
    ctx.fillRect(laneX2 - 4, y, 8, 66);
  }

  // Subtle dusted snow streaks across the road
  for (let i = 0; i < 28; i++) {
    const x = 60 + Math.random() * 390;
    const y = Math.random() * 1024;
    const r = 18 + Math.random() * 34;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(235, 244, 255, 0.22)');
    g.addColorStop(1, 'rgba(235, 244, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSnowGroundTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7f0fb';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 16 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(186,214,244,0.32)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 24);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBuildingFacadeTexture(
  wallHex: string,
  trimHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  // Base masonry stripe
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 224, 256, 32);
  ctx.fillRect(0, 0, 256, 12);

  // Two rows of warm illuminated Christmas windows
  const cols = [26, 102, 178];
  const rows = [34, 126];
  for (const wy of rows) {
    for (const wx of cols) {
      // Window frame
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(wx - 4, wy - 4, 56, 66);

      // Warm amber interior glow
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + 58);
      wg.addColorStop(0, '#fef08a');
      wg.addColorStop(0.65, '#f59e0b');
      wg.addColorStop(1, '#d97706');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, 48, 58);

      // Mullions
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(wx + 22, wy, 4, 58);
      ctx.fillRect(wx, wy + 27, 48, 4);

      // Snow sill
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 6, wy + 56, 60, 8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBannerTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  borderColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Background panel
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle festive inner border
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 996, 228);

  // Festive string dots along top & bottom edges
  const dotColors = ['#fde047', '#ffffff', '#f87171', '#38bdf8'];
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = dotColors[i % dotColors.length];
    const x = 44 + i * 40.5;
    ctx.beginPath();
    ctx.arc(x, 34, 6, 0, Math.PI * 2);
    ctx.arc(x, 222, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 68px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, 108);

  // Subtitle
  ctx.fillStyle = borderColor;
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 512, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(6, 12, 26, 0.65)');
  g.addColorStop(0.6, 'rgba(6, 12, 26, 0.25)');
  g.addColorStop(1, 'rgba(6, 12, 26, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createSparkleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.4, 'rgba(255, 255, 255, 0.65)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createTexturePack(maxAnisotropy: number): ProceduralTexturePack {
  const roadMap = createSnowyRoadTexture(maxAnisotropy);
  const snowGroundMap = createSnowGroundTexture(maxAnisotropy);
  const contactShadowMap = createContactShadowTexture();
  const sparkleMap = createSparkleTexture();

  // Warm, distinctive small-town Mato Grosso building palette dusted with winter snow
  const buildingFacades = [
    createBuildingFacadeTexture('#b4533a', '#7c2d12', maxAnisotropy), // Terracotta Mato Grosso
    createBuildingFacadeTexture('#2b5b84', '#1e3a5f', maxAnisotropy), // Colonial Blue
    createBuildingFacadeTexture('#c28b38', '#854d0e', maxAnisotropy), // Golden Ochre
    createBuildingFacadeTexture('#2f6f5e', '#14532d', maxAnisotropy), // Amazon Sage
    createBuildingFacadeTexture('#8c3d52', '#581c36', maxAnisotropy), // Festive Berry
  ];

  return {
    roadMap,
    snowGroundMap,
    contactShadowMap,
    sparkleMap,
    buildingFacades,
    dispose: () => {
      roadMap.dispose();
      snowGroundMap.dispose();
      contactShadowMap.dispose();
      sparkleMap.dispose();
      buildingFacades.forEach((t) => t.dispose());
    },
  };
}
