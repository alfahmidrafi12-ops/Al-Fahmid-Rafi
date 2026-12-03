import * as THREE from 'three';

export interface ProceduralTexturePack {
  asphalt: THREE.CanvasTexture;
  centerAsphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  curb: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  rickshawArt: THREE.CanvasTexture;
  rickshawHoodVariants: THREE.CanvasTexture[];
  rickshawRearArt: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  corrugatedTin: THREE.CanvasTexture;
  buildingWindows: THREE.CanvasTexture[];
  dhakaShopfrontGround: THREE.CanvasTexture[];
  shopSigns: THREE.CanvasTexture[];
  bangladeshiPosters: THREE.CanvasTexture[];
  heritageBrick: THREE.CanvasTexture;
  mosqueMosaic: THREE.CanvasTexture;
  metroLivery: THREE.CanvasTexture;
  trashTexture: THREE.CanvasTexture;
  buntingFlags: THREE.CanvasTexture;
  busBanner: THREE.CanvasTexture;
  cngWireMesh: THREE.CanvasTexture;
  cngPlate: THREE.CanvasTexture;
  cngFrontBanner: THREE.CanvasTexture;
  cngMeter: THREE.CanvasTexture;
  cngChevrons: THREE.CanvasTexture;
  cngMudflap: THREE.CanvasTexture;
  kaderFace: THREE.Texture;
  lungis: THREE.CanvasTexture[];
  zebraCrossing: THREE.CanvasTexture;
  trafficSignDmp: THREE.CanvasTexture;
  wallGraffitis: THREE.CanvasTexture[];
  streetAlpana: THREE.CanvasTexture;
  streetBanners: THREE.CanvasTexture[];
  newMarketArchSign: THREE.CanvasTexture;
  newMarketOverbridgeBanner: THREE.CanvasTexture;
  newMarketGarmentRack: THREE.CanvasTexture;
  marketStripedAwning: THREE.CanvasTexture;
  nilkhetBooksTex: THREE.CanvasTexture;
  billboards: THREE.CanvasTexture[];
  verticalBanners: THREE.CanvasTexture[];
  openShopSigns: THREE.CanvasTexture[];
  openShopInteriors: THREE.CanvasTexture[];
  openShopBladeSigns: THREE.CanvasTexture[];
  shopFloorTiles: THREE.CanvasTexture;
  electionPosters: THREE.CanvasTexture[];
  electionPosterRope: THREE.CanvasTexture;
  npcScoldBubbles: THREE.CanvasTexture[];
  vehicleScoldBubbles: THREE.CanvasTexture[];
  chainSnatchBubbles: THREE.CanvasTexture[];
  protestPlacards: THREE.CanvasTexture[];
  protestBanner: THREE.CanvasTexture;
  protestFlag: THREE.CanvasTexture;
  protestBubbles: THREE.CanvasTexture[];
  protestPlacardsB: THREE.CanvasTexture[];
  protestBannerB: THREE.CanvasTexture;
  protestFlagB: THREE.CanvasTexture;
  protestBubblesB: THREE.CanvasTexture[];
  protestClashBubbles: THREE.CanvasTexture[];
  protestChaseBubbles: THREE.CanvasTexture[];
  uTurnRoadMark: THREE.CanvasTexture;
  uTurnSign: THREE.CanvasTexture;
  metroPillarBadge: THREE.CanvasTexture;
  chaiBreakKioskSign: THREE.CanvasTexture;
  jhalMuriKioskSign: THREE.CanvasTexture;
  lampGlowTex: THREE.CanvasTexture;
  startElectionBanner: THREE.Texture;
  disposeAll: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const allTextures: THREE.Texture[] = [];

  // 1. Authentic Bangladesh Dhaka Asphalt Road (Bitumen patches, dusty shoulders, alligator cracks & weathered markings)
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rCtx = roadCanvas.getContext('2d')!;
  rCtx.fillStyle = '#22262d';
  rCtx.fillRect(0, 0, 512, 512);

  // Dusty Dhaka roadside shoulder grime along both curb gutters
  const leftDust = rCtx.createLinearGradient(0, 0, 44, 0);
  leftDust.addColorStop(0, 'rgba(112, 95, 70, 0.56)');
  leftDust.addColorStop(1, 'rgba(112, 95, 70, 0)');
  rCtx.fillStyle = leftDust;
  rCtx.fillRect(0, 0, 44, 512);

  const rightDust = rCtx.createLinearGradient(468, 0, 512, 0);
  rightDust.addColorStop(0, 'rgba(112, 95, 70, 0)');
  rightDust.addColorStop(1, 'rgba(112, 95, 70, 0.56)');
  rCtx.fillStyle = rightDust;
  rCtx.fillRect(468, 0, 44, 512);

  // Road surface mineral aggregate texture + paired linear bump canvas
  const roadBumpCanvas = document.createElement('canvas');
  roadBumpCanvas.width = 256;
  roadBumpCanvas.height = 256;
  const rbCtx = roadBumpCanvas.getContext('2d')!;
  rbCtx.fillStyle = '#808080';
  rbCtx.fillRect(0, 0, 256, 256);

  // Seamless intersection road square matching exact bitumen grain & tone (eliminates flat grey intersection seam!)
  const centerRoadCanvas = document.createElement('canvas');
  centerRoadCanvas.width = 256;
  centerRoadCanvas.height = 256;
  const crCtx = centerRoadCanvas.getContext('2d')!;
  crCtx.fillStyle = '#22262d';
  crCtx.fillRect(0, 0, 256, 256);

  const shades = ['#1a1e24', '#232830', '#2b3038', '#333840'];
  for (let i = 0; i < 3600; i++) {
    const rx = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 512;
    const ry = (Math.cos(i * 78.233) * 19341.123 % 1 + 1) % 1 * 512;
    rCtx.fillStyle = shades[i & 3];
    rCtx.fillRect(rx, ry, i % 3 === 0 ? 2 : 3, i % 3 === 0 ? 2 : 3);
    crCtx.fillStyle = shades[i & 3];
    crCtx.fillRect(rx * 0.5, ry * 0.5, 2, 2);
    rbCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
    rbCtx.fillRect(rx * 0.5, ry * 0.5, 2, 2);
  }

  // Worn tire rut tracks & oil sheen patina across all 4 distinct lanes (2 inbound + 2 outbound)
  rCtx.fillStyle = 'rgba(10, 12, 16, 0.42)';
  rCtx.fillRect(46, 0, 56, 512);
  rCtx.fillRect(156, 0, 58, 512);
  rCtx.fillRect(298, 0, 58, 512);
  rCtx.fillRect(410, 0, 56, 512);

  // Subtle cross-wear in intersection square + cold-mix bitumen patch + stamped WASA iron manhole cover
  crCtx.fillStyle = 'rgba(12, 14, 18, 0.24)';
  crCtx.fillRect(36, 0, 44, 256);
  crCtx.fillRect(176, 0, 44, 256);
  crCtx.fillRect(0, 36, 256, 44);
  crCtx.fillRect(0, 176, 256, 44);
  crCtx.fillStyle = '#181b21';
  crCtx.beginPath();
  crCtx.ellipse(112, 140, 26, 18, 0.3, 0, Math.PI * 2);
  crCtx.fill();

  // Flush stamped cast-iron WASA manhole cover in center square
  crCtx.fillStyle = '#2d333d';
  crCtx.beginPath();
  crCtx.arc(178, 176, 12, 0, Math.PI * 2);
  crCtx.fill();
  crCtx.strokeStyle = '#14181f';
  crCtx.lineWidth = 2;
  crCtx.stroke();
  crCtx.strokeStyle = '#3f4754';
  crCtx.lineWidth = 1;
  crCtx.beginPath();
  crCtx.arc(178, 176, 8, 0, Math.PI * 2);
  crCtx.stroke();

  // Authentic cold-mix bitumen repair patches, tar joint seams + hairline tarmac cracks
  rCtx.fillStyle = '#171a20';
  rCtx.beginPath();
  rCtx.ellipse(134, 245, 44, 28, 0.18, 0, Math.PI * 2);
  rCtx.fill();
  rCtx.beginPath();
  rCtx.ellipse(386, 98, 34, 22, -0.25, 0, Math.PI * 2);
  rCtx.fill();
  rCtx.strokeStyle = 'rgba(10, 12, 16, 0.72)';
  rCtx.lineWidth = 3;
  rCtx.beginPath();
  rCtx.moveTo(16, 178);
  rCtx.lineTo(240, 182);
  rCtx.moveTo(272, 340);
  rCtx.lineTo(492, 336);
  rCtx.stroke();
  rbCtx.fillStyle = '#525252';
  rbCtx.beginPath();
  rbCtx.ellipse(67, 122, 22, 14, 0.18, 0, Math.PI * 2);
  rbCtx.fill();

  rCtx.strokeStyle = '#111418';
  rCtx.lineWidth = 2;
  rCtx.beginPath();
  rCtx.moveTo(96, 365);
  rCtx.lineTo(132, 392);
  rCtx.lineTo(118, 434);
  rCtx.moveTo(355, 290);
  rCtx.lineTo(392, 326);
  rCtx.stroke();

  // Weathered cream-white curb edge lines
  rCtx.fillStyle = '#d4d0c5';
  rCtx.fillRect(18, 0, 7, 512);
  rCtx.fillRect(487, 0, 7, 512);

  // 4-Lane Dashed Weathered White Carriageway Lane Dividers
  for (let y = 16; y < 512; y += 128) {
    rCtx.fillStyle = '#dcd9cf';
    rCtx.fillRect(126, y, 8, 68);
    rCtx.fillRect(378, y, 8, 68);
  }

  // Solid Double Dhaka Mustard-Yellow Center Median Lines
  rCtx.fillStyle = '#c89219';
  rCtx.fillRect(243, 0, 7, 512);
  rCtx.fillRect(262, 0, 7, 512);

  const asphalt = finalizeColorTexture(roadCanvas, maxAnisotropy, 1, 8);
  const centerAsphalt = finalizeColorTexture(centerRoadCanvas, maxAnisotropy, 2, 2);
  const asphaltBump = finalizeDataTexture(roadBumpCanvas, maxAnisotropy, 1, 8);
  allTextures.push(asphalt, centerAsphalt, asphaltBump);

  // 2. Dhaka Weathered Mustard-Ochre & Soot-Charcoal Striped Curb with bottom road grime
  const curbCanvas = document.createElement('canvas');
  curbCanvas.width = 256;
  curbCanvas.height = 256;
  const cCtx = curbCanvas.getContext('2d')!;
  for (let y = 0; y < 256; y += 64) {
    cCtx.fillStyle = (y / 64) % 2 === 0 ? '#c88d1c' : '#26282c';
    cCtx.fillRect(0, y, 256, 64);
    cCtx.fillStyle = 'rgba(15, 18, 22, 0.28)';
    cCtx.fillRect(0, y + 59, 256, 5);
  }
  // Concrete grain & tire scuff weathering along curb face
  for (let i = 0; i < 240; i++) {
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(40, 35, 28, 0.2)' : 'rgba(220, 210, 190, 0.12)';
    cCtx.fillRect((i * 47) % 254, (i * 73) % 254, 4, 3);
  }
  cCtx.fillStyle = 'rgba(105, 86, 62, 0.44)';
  cCtx.fillRect(208, 0, 48, 256);
  const curb = finalizeColorTexture(curbCanvas, maxAnisotropy, 1, 24);
  allTextures.push(curb);

  // 3. Authentic Dhaka City Corporation (DSCC/DNCC) Red-Oxide Terracotta & Aged Concrete Pavers + Grates
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 256;
  swCanvas.height = 256;
  const swCtx = swCanvas.getContext('2d')!;
  const swBumpCanvas = document.createElement('canvas');
  swBumpCanvas.width = 256;
  swBumpCanvas.height = 256;
  const swbCtx = swBumpCanvas.getContext('2d')!;

  swCtx.fillStyle = '#484d54'; // Weathered mortar grout
  swCtx.fillRect(0, 0, 256, 256);
  swbCtx.fillStyle = '#383838';
  swbCtx.fillRect(0, 0, 256, 256);

  // Interlocking Dhaka red-oxide brick & weathered cement tiles
  const rows = 8;
  const cols = 4;
  const tileW = 256 / cols;
  const tileH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (tileW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const tx = c * tileW + stagger;
      const ty = r * tileH;
      const isTerracotta = (r + c) % 3 === 0 || (r * 2 + c) % 5 === 0;
      const isWarmGrey = (r + c) % 2 === 0;
      swCtx.fillStyle = isTerracotta
        ? (r % 2 === 0 ? '#913c2c' : '#7e3325')
        : isWarmGrey
          ? '#737980'
          : '#84888e';
      swCtx.fillRect(tx + 2, ty + 2, tileW - 4, tileH - 4);

      swbCtx.fillStyle = '#c8c8c8';
      swbCtx.fillRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
    }
  }

  // Tactile mustard-ochre pedestrian guidance strip along footpath edge
  swCtx.fillStyle = '#c4891a';
  swCtx.fillRect(10, 0, 18, 256);
  swCtx.fillStyle = '#9c6b12';
  for (let y = 4; y < 256; y += 16) {
    swCtx.fillRect(13, y, 12, 8);
  }

  // Cast-iron WASA storm-drain grate inset into paver tile
  swCtx.fillStyle = '#252b34';
  swCtx.fillRect(172, 92, 48, 52);
  swCtx.fillStyle = '#0e1217';
  for (let gx = 178; gx <= 212; gx += 8) {
    swCtx.fillRect(gx, 98, 4, 40);
  }
  swbCtx.fillStyle = '#242424';
  swbCtx.fillRect(172, 92, 48, 52);

  // Subtle Dhaka dust, monsoon moss tint & footfall patina
  for (let i = 0; i < 360; i++) {
    const shade = 72 + ((i * 19) % 42);
    swCtx.fillStyle =
      i % 9 === 0
        ? 'rgba(52, 74, 48, 0.22)'
        : `rgba(${shade}, ${shade - 4}, ${shade - 10}, 0.26)`;
    swCtx.fillRect((i * 53) % 254, (i * 97) % 254, 3, 3);
  }

  const sidewalk = finalizeColorTexture(swCanvas, maxAnisotropy, 2, 28);
  const sidewalkBump = finalizeDataTexture(swBumpCanvas, maxAnisotropy, 2, 28);
  allTextures.push(sidewalk, sidewalkBump);

  // 4. Bangladeshi Rickshaw Folk Art Hoods (4 regional Dhaka folk palettes)
  const hoodPalettes = [
    { c1: '#be123c', c2: '#e11d48', c3: '#881337', trim: '#facc15', accent: '#06b6d4', petalA: '#fde047', petalB: '#2dd4bf' },
    { c1: '#047857', c2: '#10b981', c3: '#064e3b', trim: '#fbbf24', accent: '#f43f5e', petalA: '#fef08a', petalB: '#fb7185' },
    { c1: '#1d4ed8', c2: '#2563eb', c3: '#1e3a8a', trim: '#f59e0b', accent: '#34d399', petalA: '#fde047', petalB: '#f472b6' },
    { c1: '#9333ea', c2: '#c026d3', c3: '#6b21a8', trim: '#facc15', accent: '#38bdf8', petalA: '#fef08a', petalB: '#22d3ee' },
  ];
  const rickshawHoodVariants = hoodPalettes.map((hp) => {
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 512;
    artCanvas.height = 512;
    const aCtx = artCanvas.getContext('2d')!;
    const grad = aCtx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, hp.c1);
    grad.addColorStop(0.5, hp.c2);
    grad.addColorStop(1, hp.c3);
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, 512, 512);

    aCtx.strokeStyle = hp.trim;
    aCtx.lineWidth = 18;
    aCtx.strokeRect(18, 18, 476, 476);
    aCtx.strokeStyle = hp.accent;
    aCtx.lineWidth = 8;
    aCtx.strokeRect(36, 36, 440, 440);

    // Ornate Dhaka vinyl-stitching quilted diamond pattern + brass border rivets
    aCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    aCtx.lineWidth = 2;
    for (let d = -512; d < 512; d += 64) {
      aCtx.beginPath();
      aCtx.moveTo(d, 0);
      aCtx.lineTo(d + 512, 512);
      aCtx.stroke();
      aCtx.beginPath();
      aCtx.moveTo(d + 512, 0);
      aCtx.lineTo(d, 512);
      aCtx.stroke();
    }
    aCtx.fillStyle = '#fef08a';
    for (let b = 48; b <= 464; b += 52) {
      [28, 484].forEach((edge) => {
        aCtx.beginPath();
        aCtx.arc(b, edge, 5, 0, Math.PI * 2);
        aCtx.arc(edge, b, 5, 0, Math.PI * 2);
        aCtx.fill();
      });
    }

    const drawFlower = (cx: number, cy: number, r: number) => {
      // Dark green folk-art leaf halo behind flower
      aCtx.fillStyle = '#065f46';
      for (let l = 0; l < 8; l++) {
        const ang = (l * Math.PI) / 4 + Math.PI / 8;
        aCtx.save();
        aCtx.translate(cx + Math.cos(ang) * r * 0.72, cy + Math.sin(ang) * r * 0.72);
        aCtx.rotate(ang);
        aCtx.beginPath();
        aCtx.ellipse(0, 0, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
        aCtx.fill();
        aCtx.restore();
      }
      for (let p = 0; p < 8; p++) {
        const ang = (p * Math.PI) / 4;
        aCtx.save();
        aCtx.translate(cx + Math.cos(ang) * r * 0.55, cy + Math.sin(ang) * r * 0.55);
        aCtx.rotate(ang);
        aCtx.fillStyle = p % 2 === 0 ? hp.petalA : hp.petalB;
        aCtx.beginPath();
        aCtx.ellipse(0, 0, r * 0.48, r * 0.24, 0, 0, Math.PI * 2);
        aCtx.fill();
        aCtx.restore();
      }
      aCtx.fillStyle = '#ffffff';
      aCtx.beginPath();
      aCtx.arc(cx, cy, r * 0.26, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.fillStyle = '#dc2626';
      aCtx.beginPath();
      aCtx.arc(cx, cy, r * 0.12, 0, Math.PI * 2);
      aCtx.fill();
    };
    drawFlower(256, 256, 98);
    drawFlower(115, 115, 50);
    drawFlower(397, 115, 50);
    drawFlower(115, 397, 50);
    drawFlower(397, 397, 50);
    const tex = finalizeColorTexture(artCanvas, maxAnisotropy);
    allTextures.push(tex);
    return tex;
  });
  const rickshawArt = rickshawHoodVariants[0];

  // 5. Rear Rickshaw Tin Art Plate ("মায়ের দোয়া পরিবহন · ঢাকা মেট্রো")
  const rearCanvas = document.createElement('canvas');
  rearCanvas.width = 512;
  rearCanvas.height = 256;
  const rrCtx = rearCanvas.getContext('2d')!;
  const rrGrad = rrCtx.createLinearGradient(0, 0, 0, 256);
  rrGrad.addColorStop(0, '#0f766e');
  rrGrad.addColorStop(1, '#115e59');
  rrCtx.fillStyle = rrGrad;
  rrCtx.fillRect(0, 0, 512, 256);
  rrCtx.strokeStyle = '#facc15';
  rrCtx.lineWidth = 14;
  rrCtx.strokeRect(12, 12, 488, 232);
  rrCtx.strokeStyle = '#fb7185';
  rrCtx.lineWidth = 4;
  rrCtx.strokeRect(24, 24, 464, 208);
  // Decorative corner lotus rosettes
  [[46, 46], [466, 46], [46, 210], [466, 210]].forEach(([rx, ry]) => {
    rrCtx.fillStyle = '#f43f5e';
    rrCtx.beginPath();
    rrCtx.arc(rx, ry, 13, 0, Math.PI * 2);
    rrCtx.fill();
    rrCtx.fillStyle = '#fef08a';
    rrCtx.beginPath();
    rrCtx.arc(rx, ry, 6, 0, Math.PI * 2);
    rrCtx.fill();
  });
  rrCtx.fillStyle = '#fef08a';
  rrCtx.font = 'bold 50px "Hind Siliguri", sans-serif';
  rrCtx.textAlign = 'center';
  rrCtx.textBaseline = 'middle';
  rrCtx.fillText('মায়ের দোয়া পরিবহন', 256, 106);
  rrCtx.fillStyle = '#ffffff';
  rrCtx.font = 'bold 28px "Hind Siliguri", sans-serif';
  rrCtx.fillText('সমগ্র ঢাকা সিটি সার্ভিস', 256, 174);
  const rickshawRearArt = finalizeColorTexture(rearCanvas, maxAnisotropy);
  allTextures.push(rickshawRearArt);

  // 6. Radial Contact Shadow Texture
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const shCtx = shCanvas.getContext('2d')!;
  const rad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  rad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
  rad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  shCtx.fillStyle = rad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeColorTexture(shCanvas, maxAnisotropy);
  allTextures.push(contactShadow);

  // 7. Weathered Galvanized Corrugated Tin (ঢেউটিন — realistic zinc patina & rust streaks)
  const tinCanvas = document.createElement('canvas');
  tinCanvas.width = 256;
  tinCanvas.height = 256;
  const tCtx = tinCanvas.getContext('2d')!;
  for (let x = 0; x < 256; x += 16) {
    const g = tCtx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, '#5a6370');
    g.addColorStop(0.5, '#9ea7b3');
    g.addColorStop(1, '#474f59');
    tCtx.fillStyle = g;
    tCtx.fillRect(x, 0, 16, 256);
  }
  for (let y = 0; y < 256; y += 8) {
    for (let x = 0; x < 256; x += 16) {
      if (((x * 13 + y * 7) % 19) < 3) {
        tCtx.fillStyle = 'rgba(116, 54, 22, 0.28)';
        tCtx.fillRect(x + 2, y, 11, 14);
      }
    }
  }
  tCtx.fillStyle = 'rgba(110, 48, 18, 0.34)';
  tCtx.fillRect(20, 26, 78, 48);
  tCtx.fillRect(142, 152, 84, 54);
  tCtx.fillStyle = 'rgba(82, 36, 14, 0.28)';
  tCtx.fillRect(96, 98, 46, 86);
  const corrugatedTin = finalizeColorTexture(tinCanvas, maxAnisotropy, 2, 1);
  allTextures.push(corrugatedTin);

  // 8. Authentic Dhaka Building Facade Textures (7 architectural concrete/brick finishes with rainwater drip streaks & real glass)
  const facadePalettes = [
    { wall: '#c4b6a0', trim: '#632917', lit: '#b5a073', dark: '#1e252e', grill: true },   // Weathered sandstone concrete
    { wall: '#aeb7c0', trim: '#114d48', lit: '#9fb3c2', dark: '#18212b', grill: true },   // Ash RCC concrete + muted teal
    { wall: '#bd8a6e', trim: '#6e2816', lit: '#b89f72', dark: '#241e1c', grill: true },   // Old Dhaka dusty terracotta
    { wall: '#ccc8be', trim: '#1d3664', lit: '#a4b5c7', dark: '#162038', grill: false },  // Aged limestone & navy
    { wall: '#b89d74', trim: '#4b463f', lit: '#b5a980', dark: '#1a1815', grill: true },   // Earthy ochre commercial plaster
    { wall: '#99aea8', trim: '#0d4534', lit: '#9fb8a7', dark: '#142620', grill: false },  // Weathered seafoam concrete
    { wall: '#9f6a56', trim: '#5e1b1b', lit: '#b39578', dark: '#231715', grill: true },   // Burnt sienna plaster flat
  ];
  const buildingWindows = facadePalettes.map((pal, pIdx) => {
    const bCanvas = document.createElement('canvas');
    bCanvas.width = 256;
    bCanvas.height = 512;
    const bCtx = bCanvas.getContext('2d')!;
    bCtx.fillStyle = pal.wall;
    bCtx.fillRect(0, 0, 256, 512);

    // Subtle concrete & plaster mottling (monsoon dampness + fine surface grain)
    for (let gy = 0; gy < 512; gy += 16) {
      for (let gx = 0; gx < 256; gx += 16) {
        const h = (gx * 37 + gy * 19 + pIdx * 53) % 23;
        if (h < 6) {
          bCtx.fillStyle = 'rgba(20, 22, 26, 0.05)';
          bCtx.fillRect(gx, gy, 18, 16);
        } else if (h > 18) {
          bCtx.fillStyle = 'rgba(255, 250, 240, 0.04)';
          bCtx.fillRect(gx, gy, 14, 14);
        }
      }
    }

    // Monsoon soot & slab cornice drip bands
    for (let y = 0; y < 512; y += 128) {
      const sootGrad = bCtx.createLinearGradient(0, y + 10, 0, y + 36);
      sootGrad.addColorStop(0, 'rgba(20, 24, 30, 0.28)');
      sootGrad.addColorStop(1, 'rgba(20, 24, 30, 0)');
      bCtx.fillStyle = sootGrad;
      bCtx.fillRect(0, y + 10, 256, 26);

      bCtx.fillStyle = pal.trim;
      bCtx.fillRect(0, y, 256, 10);

      for (let col = 0; col < 3; col++) {
        const wx = 22 + col * 78;
        const wy = y + 26;
        const isLit = (y + col * 37 + pIdx * 11) % 7 === 0;

        // Vertical rainwater / AC condensate streaks beneath each window sill
        const dripGrad = bCtx.createLinearGradient(0, wy + 72, 0, wy + 108);
        dripGrad.addColorStop(0, 'rgba(24, 28, 32, 0.22)');
        dripGrad.addColorStop(1, 'rgba(24, 28, 32, 0)');
        bCtx.fillStyle = dripGrad;
        bCtx.fillRect(wx + 4, wy + 72, 10, 32);
        bCtx.fillRect(wx + 36, wy + 72, 12, 28);

        // Outer recessed concrete lintel & sill shadow
        bCtx.fillStyle = 'rgba(12, 16, 22, 0.42)';
        bCtx.fillRect(wx - 4, wy - 5, 60, 80);

        // Glass gradient (subtle sky reflection top -> deep interior bottom, zero bright bloom!)
        const wGrad = bCtx.createLinearGradient(wx, wy, wx, wy + 72);
        wGrad.addColorStop(0, isLit ? '#cbb889' : '#2d3f50');
        wGrad.addColorStop(0.55, isLit ? pal.lit : pal.dark);
        wGrad.addColorStop(1, isLit ? '#8a7448' : '#0f1620');
        bCtx.fillStyle = wGrad;
        bCtx.fillRect(wx, wy, 52, 72);

        // Subtle mullion shadow & faint glass reflection
        bCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        bCtx.beginPath();
        bCtx.moveTo(wx + 4, wy + 4);
        bCtx.lineTo(wx + 22, wy + 4);
        bCtx.lineTo(wx + 8, wy + 50);
        bCtx.lineTo(wx + 4, wy + 50);
        bCtx.closePath();
        bCtx.fill();

        bCtx.strokeStyle = pal.trim;
        bCtx.lineWidth = 3;
        bCtx.strokeRect(wx, wy, 52, 72);
        bCtx.fillStyle = pal.trim;
        bCtx.fillRect(wx - 3, wy + 34, 58, 4);
        bCtx.fillRect(wx - 5, wy + 71, 62, 5); // Protruding concrete sill

        // Dhaka-style dark wrought-iron security grill bars
        if (pal.grill) {
          bCtx.strokeStyle = 'rgba(15, 18, 22, 0.68)';
          bCtx.lineWidth = 2;
          for (let gx = wx + 13; gx < wx + 50; gx += 13) {
            bCtx.beginPath();
            bCtx.moveTo(gx, wy);
            bCtx.lineTo(gx, wy + 72);
            bCtx.stroke();
          }
        }
      }
    }
    const tex = finalizeColorTexture(bCanvas, maxAnisotropy);
    allTextures.push(tex);
    return tex;
  });

  // 8B. Ground-Floor Dhaka Shuttered Shopfront Arcades (Weathered steel shutters + realistic weathered fascia)
  const shopGroundDefs = [
    { top: '#134627', title: 'বিসমিল্লাহ ফার্মেসি ও সার্জিক্যাল', shutter: '#586270', accent: '#c9a628' },
    { top: '#7f1a1a', title: 'মায়ের দোয়া টেইলার্স এন্ড ফ্যাশন', shutter: '#62626b', accent: '#d9c470' },
    { top: '#19316e', title: 'ঢাকা হার্ডওয়্যার ও ইলেকট্রিক মার্ট', shutter: '#414c59', accent: '#629bc2' },
  ];
  const dhakaShopfrontGround = shopGroundDefs.map((sg) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#2b3542';
    ctx.fillRect(0, 0, 512, 192);

    // Top signboard fascia (auto-fitted so Bengali shop names never clip edges)
    ctx.fillStyle = sg.top;
    ctx.fillRect(8, 8, 496, 48);
    ctx.strokeStyle = sg.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 492, 44);
    ctx.fillStyle = '#e8eaed';
    ctx.textAlign = 'center';
    let sgPx = 25;
    ctx.font = `bold ${sgPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (sgPx > 16 && ctx.measureText(sg.title).width > 466) {
      sgPx -= 1;
      ctx.font = `bold ${sgPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(sg.title, 256, 40, 466);

    // 3 weathered rolling steel corrugated shutters
    for (let s = 0; s < 3; s++) {
      const sx = 18 + s * 164;
      ctx.fillStyle = s === 1 ? '#18212b' : sg.shutter;
      ctx.fillRect(sx, 64, 148, 120);
      if (s === 1) {
        ctx.fillStyle = '#b8a982';
        ctx.fillRect(sx + 8, 102, 132, 78);
        ctx.fillStyle = sg.shutter;
        ctx.fillRect(sx, 64, 148, 38);
      }
      ctx.strokeStyle = '#182029';
      ctx.lineWidth = 2;
      const limitY = s === 1 ? 102 : 182;
      for (let ry = 72; ry < limitY; ry += 8) {
        ctx.beginPath();
        ctx.moveTo(sx, ry);
        ctx.lineTo(sx + 148, ry);
        ctx.stroke();
      }
      // Rust & ground splash grime near bottom of shutter
      const grime = ctx.createLinearGradient(0, 148, 0, 184);
      grime.addColorStop(0, 'rgba(30, 24, 18, 0)');
      grime.addColorStop(1, 'rgba(30, 24, 18, 0.42)');
      ctx.fillStyle = grime;
      ctx.fillRect(sx, 148, 148, 36);
    }
    const tex = finalizeColorTexture(c, maxAnisotropy);
    allTextures.push(tex);
    return tex;
  });

  // 9. Bengali Shop Signboards - Including Shobji / Vegetable Mart!
  const signsData = [
    { bg: '#15803d', border: '#fde047', title: 'তাজা সবজির আড়ৎ', sub: 'টাটকা বেগুন, আলু, লাউ ও টমেটো' },
    { bg: '#991b1b', border: '#facc15', title: 'হাজী কাচ্চি বিরিয়ানি', sub: 'পুরান ঢাকা অরিজিনাল স্বাদ' },
    { bg: '#047857', border: '#fef08a', title: 'বিসমিল্লাহ মালাই চা', sub: 'স্পেশাল টং চা ও বাকরখানি' },
    { bg: '#1d4ed8', border: '#67e8f9', title: 'ঢাকা শাহী ফুচকা ও চটপটি', sub: 'টক-ঝাল-মিষ্টি দই ফুচকা' },
    { bg: '#b45309', border: '#fde68a', title: 'দেশি ফল ও সবজি ভান্ডার', sub: 'পাইকারি ও খুচরা বিক্রয় কেন্দ্র' },
  ];
  const shopSigns = signsData.map((s) => {
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 512;
    sCanvas.height = 128;
    const sCtx = sCanvas.getContext('2d')!;
    sCtx.fillStyle = s.bg;
    sCtx.fillRect(0, 0, 512, 128);
    sCtx.strokeStyle = s.border;
    sCtx.lineWidth = 8;
    sCtx.strokeRect(6, 6, 500, 116);
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    sCtx.shadowBlur = 4;
    sCtx.shadowOffsetY = 2;

    let titlePx = 40;
    sCtx.font = `bold ${titlePx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (titlePx > 26 && sCtx.measureText(s.title).width > 468) {
      titlePx -= 2;
      sCtx.font = `bold ${titlePx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    sCtx.fillStyle = '#ffffff';
    sCtx.fillText(s.title, 256, 48, 468);

    let subPx = 23;
    sCtx.font = `600 ${subPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (subPx > 15 && sCtx.measureText(s.sub).width > 472) {
      subPx -= 1;
      sCtx.font = `600 ${subPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    sCtx.fillStyle = s.border;
    sCtx.fillText(s.sub, 256, 94, 472);
    sCtx.shadowBlur = 0;
    sCtx.shadowOffsetY = 0;

    const tex = finalizeColorTexture(sCanvas, maxAnisotropy);
    allTextures.push(tex);
    return tex;
  });

  // 10. Dhaka Bus Side Livery Banner
  const busCanvas = document.createElement('canvas');
  busCanvas.width = 512;
  busCanvas.height = 128;
  const busCtx = busCanvas.getContext('2d')!;
  busCtx.fillStyle = '#0284c7';
  busCtx.fillRect(0, 0, 512, 128);
  busCtx.fillStyle = '#e11d48';
  busCtx.fillRect(0, 85, 512, 43);
  busCtx.fillStyle = '#facc15';
  busCtx.fillRect(0, 75, 512, 10);
  busCtx.fillStyle = '#ffffff';
  busCtx.font = 'bold 32px "Hind Siliguri", sans-serif';
  busCtx.textAlign = 'center';
  busCtx.textBaseline = 'middle';
  busCtx.fillText('মিরপুর ১০ ➔ ফার্মগেট ➔ মতিঝিল ➔ সদরঘাট', 256, 42);
  const busBanner = finalizeColorTexture(busCanvas, maxAnisotropy);
  allTextures.push(busBanner);

  // 11. Checkered Lungis for Crowd & Pedestrians
  const lungiPalettes = [
    ['#15803d', '#bbf7d0', '#14532d'],
    ['#1d4ed8', '#bfdbfe', '#1e3a8a'],
    ['#b91c1c', '#fecaca', '#7f1d1d'],
    ['#7c3aed', '#ede9fe', '#5b21b6'],
    ['#c2410c', '#ffedd5', '#7c2d12'],
  ];
  const lungis = lungiPalettes.map(([c1, c2, c3]) => {
    const lCanvas = document.createElement('canvas');
    lCanvas.width = 128;
    lCanvas.height = 128;
    const lCtx = lCanvas.getContext('2d')!;
    lCtx.fillStyle = c1;
    lCtx.fillRect(0, 0, 128, 128);
    lCtx.fillStyle = c3;
    for (let i = 0; i < 128; i += 32) {
      lCtx.fillRect(i, 0, 16, 128);
      lCtx.fillRect(0, i, 128, 16);
    }
    lCtx.strokeStyle = c2;
    lCtx.lineWidth = 2;
    for (let i = 8; i < 128; i += 32) {
      lCtx.beginPath();
      lCtx.moveTo(i, 0);
      lCtx.lineTo(i, 128);
      lCtx.stroke();
      lCtx.beginPath();
      lCtx.moveTo(0, i);
      lCtx.lineTo(128, i);
      lCtx.stroke();
    }
    const tex = finalizeColorTexture(lCanvas, maxAnisotropy, 2, 2);
    allTextures.push(tex);
    return tex;
  });

  // 12. REALISTIC BANGLADESHI WALL POSTERS (Cinema, Coaching, Shubheccha, Ayurvedic, Telecom, Qawwali)
  const posterDefs = [
    {
      // 1. Cinema: Tufan (শাকিব খান / ব্লকবাস্টার)
      render: (ctx: CanvasRenderingContext2D) => {
        const g = ctx.createLinearGradient(0, 0, 0, 384);
        g.addColorStop(0, '#7f1d1d');
        g.addColorStop(0.5, '#dc2626');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 384);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 8;
        ctx.strokeRect(6, 6, 244, 372);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ বাংলা সিনেমা ★', 128, 36);

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 52px "Hind Siliguri", sans-serif';
        ctx.fillText('তুফান', 128, 105);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
        ctx.fillText('শাকিব খান', 128, 150);

        ctx.fillStyle = '#fed7aa';
        ctx.font = '500 16px "Hind Siliguri", sans-serif';
        ctx.fillText('চলতি সপ্তাহের মেগাধামাকা!', 128, 195);
        ctx.fillText('স্টার সিনেপ্লেক্স ও মধুমিতা', 128, 225);

        ctx.fillStyle = '#facc15';
        ctx.fillRect(20, 255, 216, 4);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText('আজই টিকিট কাটুন', 128, 290);
        ctx.fillStyle = '#fef08a';
        ctx.font = '14px "Hind Siliguri", sans-serif';
        ctx.fillText('মারপিট · অ্যাকশন · রোমাঞ্চ', 128, 325);
      },
    },
    {
      // 2. Coaching: ভর্তি চলছে! (উদ্ভাস-উন্মেষ / UCC)
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 256, 384);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, 248, 376);

        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 36px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ভর্তি চলছে!', 128, 48);

        ctx.fillStyle = '#1d4ed8';
        ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
        ctx.fillText('বুয়েট ও মেডিকেল', 128, 92);
        ctx.fillText('ভর্তি কোচিং', 128, 126);

        ctx.fillStyle = '#0f172a';
        ctx.font = '500 17px "Hind Siliguri", sans-serif';
        ctx.fillText('ঢাকা বিশ্ববিদ্যালয় স্পেশাল ব্যাচ', 128, 175);
        ctx.fillText('অভিজ্ঞ শিক্ষক দ্বারা পরিচালিত', 128, 210);

        ctx.fillStyle = '#15803d';
        ctx.fillRect(16, 245, 224, 38);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText('সীমিত আসন সংখ্যা', 128, 270);

        ctx.fillStyle = '#475569';
        ctx.font = '14px "Hind Siliguri", sans-serif';
        ctx.fillText('লালবাগ ও চকবাজার শাখা', 128, 315);
        ctx.fillText('মোবাইল: ০১৭১২-৩৪৫৬৭৮', 128, 345);
      },
    },
    {
      // 3. Election & Greetings: সকলের দোয়া প্রার্থী
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(0, 0, 256, 384);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 8;
        ctx.strokeRect(6, 6, 244, 372);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('পবিত্র ঈদ ও নববর্ষের শুভেচ্ছা', 128, 40);

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(128, 115, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px "Hind Siliguri", sans-serif';
        ctx.fillText('দোয়া প্রার্থী', 128, 120);

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 28px "Hind Siliguri", sans-serif';
        ctx.fillText('হাজী মোঃ রফিক', 128, 205);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText('সাবেক কাউন্সিলর', 128, 240);
        ctx.fillText('পুরান ঢাকা বাসী ঐক্য পরিষদ', 128, 275);

        ctx.fillStyle = '#86efac';
        ctx.font = '15px "Hind Siliguri", sans-serif';
        ctx.fillText('সুখে দুঃখে পাশে থাকতে চাই', 128, 315);
        ctx.fillText('সকলের সমর্থন কাম্য', 128, 345);
      },
    },
    {
      // 4. Ayurvedic & Hakim: কলকাতার বিখ্যাত হাকিম
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(0, 0, 256, 384);
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, 244, 372);

        ctx.fillStyle = '#991b1b';
        ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('কলকাতার বিখ্যাত হাকিম', 128, 42);

        ctx.fillStyle = '#1c1917';
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText('বাতের ব্যথা ও পুরাতন রোগের', 128, 88);
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 28px "Hind Siliguri", sans-serif';
        ctx.fillText('১০০% সফল চিকিৎসা', 128, 126);

        ctx.fillStyle = '#292524';
        ctx.font = '500 16px "Hind Siliguri", sans-serif';
        ctx.fillText('কোমর ব্যথা · হাঁটু ব্যথা', 128, 175);
        ctx.fillText('গ্যাস্ট্রিক ও চর্মরোগের দাওয়াই', 128, 210);

        ctx.fillStyle = '#047857';
        ctx.fillRect(16, 240, 224, 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
        ctx.fillText('সম্পূর্ণ পার্শ্বপ্রতিক্রিয়াহীন', 128, 263);

        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
        ctx.fillText('স্থান: চকবাজার মোড়, ঢাকা', 128, 310);
        ctx.font = '14px "Hind Siliguri", sans-serif';
        ctx.fillText('সাক্ষাৎ: সকাল ১০টা - রাত ৮টা', 128, 345);
      },
    },
    {
      // 5. Telecom: বাংলালিংক ৪জি আনলিমিটেড
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(0, 0, 256, 384);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(230, 40, 80, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 32px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('বাংলালিংক ৪জি', 128, 55);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
        ctx.fillText('সুপার ধামাকা অফার!', 128, 102);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(20, 128, 216, 92);
        ctx.fillStyle = '#c2410c';
        ctx.font = 'bold 44px "Hind Siliguri", sans-serif';
        ctx.fillText('১০ জিবি', 128, 175);
        ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
        ctx.fillText('মাত্র ৯৯ টাকা', 128, 210);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText('মেয়াদ ৩০ দিন', 128, 262);
        ctx.font = '500 16px "Hind Siliguri", sans-serif';
        ctx.fillText('ডায়াল করুন *১২১*৯৯#', 128, 298);

        ctx.fillStyle = '#fef08a';
        ctx.font = '14px "Hind Siliguri", sans-serif';
        ctx.fillText('পুরান ঢাকায় দ্রুততম ইন্টারনেট', 128, 345);
      },
    },
    {
      // 6. Cultural: পুরান ঢাকা কাওয়ালি সন্ধ্যা
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(0, 0, 256, 384);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, 240, 368);

        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ঐতিহ্যবাহী', 128, 45);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
        ctx.fillText('কাওয়ালি সন্ধ্যা', 128, 92);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
        ctx.fillText('ও সুফি সঙ্গীত উৎসব', 128, 130);

        ctx.fillStyle = '#fde68a';
        ctx.font = '16px "Hind Siliguri", sans-serif';
        ctx.fillText('দেশবরেণ্য শিল্পীদের পরিবেশনায়', 128, 185);

        ctx.fillStyle = '#312e81';
        ctx.fillRect(20, 218, 216, 55);
        ctx.strokeStyle = '#38bdf8';
        ctx.strokeRect(20, 218, 216, 55);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 17px "Hind Siliguri", sans-serif';
        ctx.fillText('স্থান: তারা মসজিদ প্রাঙ্গণ', 128, 245);
        ctx.font = '14px "Hind Siliguri", sans-serif';
        ctx.fillText('রাত ৮টা · সবার জন্য উন্মুক্ত', 128, 265);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px "Hind Siliguri", sans-serif';
        ctx.fillText('আয়োজনে: পুরান ঢাকা যুব সমিতি', 128, 335);
      },
    },
    {
      // 7. Classic Dhaka To-Let: বাসা / দোকান ভাড়া দেওয়া হবে
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 256, 384);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, 0, 256, 74);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TO-LET / ভাড়া হবে', 128, 50);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
        ctx.fillText('ব্যাচেলর / ফ্যামিলি বাসা', 128, 128);
        ctx.fillStyle = '#1d4ed8';
        ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
        ctx.fillText('২ বেড · ডাইনিং · গ্যাস আছে', 128, 174);
        ctx.fillStyle = '#15803d';
        ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
        ctx.fillText('আগামী মাস থেকে উঠা যাবে', 128, 224);

        ctx.fillStyle = '#fef08a';
        ctx.fillRect(14, 255, 228, 62);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.strokeRect(14, 255, 228, 62);
        ctx.fillStyle = '#991b1b';
        ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
        ctx.fillText('যোগাযোগ: ০১৮১৯-XXXXXX', 128, 293);
      },
    },
    {
      // 8. Spoken English & IELTS Coaching Poster
      render: (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(0, 0, 256, 384);
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 8;
        ctx.strokeRect(6, 6, 244, 372);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(12, 16, 232, 62);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('IELTS ও স্পোকেন', 128, 56);

        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
        ctx.fillText('১০০% ইংরেজিতে কথা', 128, 130);
        ctx.fillText('বলার গ্যারান্টি!', 128, 170);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText('৩০% ছাড়ে নতুন ব্যাচ শুরু', 128, 225);
        ctx.fillStyle = '#047857';
        ctx.fillText('সায়েন্স ল্যাব · ফার্মগেট মোড়', 128, 275);
        ctx.fillStyle = '#1e293b';
        ctx.font = '15px "Hind Siliguri", sans-serif';
        ctx.fillText('ফ্রি সেমিনার প্রতি শুক্রবার', 128, 330);
      },
    },
  ];

  const bangladeshiPosters = posterDefs.map((def) => {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 256;
    pCanvas.height = 384;
    const pCtx = pCanvas.getContext('2d')!;
    def.render(pCtx);
    const tex = finalizeColorTexture(pCanvas, maxAnisotropy);
    allTextures.push(tex);
    return tex;
  });

  // 13. AUTHENTIC DHAKA CNG TEXTURES
  // A. CNG Diamond Wire-Mesh Grille ("সিএনজির লোহার খাঁচা")
  const meshCanvas = document.createElement('canvas');
  meshCanvas.width = 256;
  meshCanvas.height = 256;
  const mCtx = meshCanvas.getContext('2d')!;
  mCtx.fillStyle = '#064e3b';
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.fillStyle = '#065f46';
  mCtx.fillRect(10, 10, 236, 236);

  mCtx.strokeStyle = '#cbd5e1';
  mCtx.lineWidth = 3;
  for (let i = 24; i < 256; i += 28) {
    mCtx.beginPath();
    mCtx.moveTo(i, 10);
    mCtx.lineTo(i, 246);
    mCtx.stroke();
    mCtx.beginPath();
    mCtx.moveTo(10, i);
    mCtx.lineTo(246, i);
    mCtx.stroke();
  }
  // Door latch plate
  mCtx.fillStyle = '#047857';
  mCtx.fillRect(205, 110, 35, 36);
  mCtx.fillStyle = '#facc15';
  mCtx.fillRect(218, 122, 12, 12);

  const cngWireMesh = finalizeColorTexture(meshCanvas, maxAnisotropy);
  allTextures.push(cngWireMesh);

  // B. Official Bangladeshi Green Digital Number Plate ("ঢাকা মেট্রো-থ ১১-৪২০২")
  const plateCanvas = document.createElement('canvas');
  plateCanvas.width = 256;
  plateCanvas.height = 128;
  const plCtx = plateCanvas.getContext('2d')!;
  plCtx.fillStyle = '#047857';
  plCtx.fillRect(0, 0, 256, 128);
  plCtx.strokeStyle = '#ffffff';
  plCtx.lineWidth = 6;
  plCtx.strokeRect(6, 6, 244, 116);

  // Seal circle
  plCtx.fillStyle = '#facc15';
  plCtx.beginPath();
  plCtx.arc(36, 64, 18, 0, Math.PI * 2);
  plCtx.fill();

  plCtx.fillStyle = '#ffffff';
  plCtx.font = 'bold 34px "Hind Siliguri", sans-serif';
  plCtx.textAlign = 'center';
  plCtx.fillText('ঢাকা মেট্রো-থ', 145, 52);
  plCtx.font = 'bold 42px "Hind Siliguri", sans-serif';
  plCtx.fillText('১১-৪২০২', 145, 102);
  const cngPlate = finalizeColorTexture(plateCanvas, maxAnisotropy);
  allTextures.push(cngPlate);

  // C. Front Windshield Visor Banner ("আল্লাহ সর্বশক্তিমান")
  const bannerCanvas = document.createElement('canvas');
  bannerCanvas.width = 512;
  bannerCanvas.height = 96;
  const bVisorCtx = bannerCanvas.getContext('2d')!;
  bVisorCtx.fillStyle = '#facc15';
  bVisorCtx.fillRect(0, 0, 512, 96);
  bVisorCtx.fillStyle = '#064e3b';
  bVisorCtx.fillRect(0, 80, 512, 16);

  bVisorCtx.fillStyle = '#065f46';
  bVisorCtx.font = 'bold 44px "Hind Siliguri", sans-serif';
  bVisorCtx.textAlign = 'center';
  bVisorCtx.textBaseline = 'middle';
  bVisorCtx.fillText('আল্লাহ সর্বশক্তিমান ★ গতিসীমা ৪০ কিঃমিঃ', 256, 44);
  const cngFrontBanner = finalizeColorTexture(bannerCanvas, maxAnisotropy);
  allTextures.push(cngFrontBanner);

  // D. Digital Fare Meter ("ডিজিটাল মিটার" with glowing red LED readout)
  const meterCanvas = document.createElement('canvas');
  meterCanvas.width = 128;
  meterCanvas.height = 64;
  const metCtx = meterCanvas.getContext('2d')!;
  metCtx.fillStyle = '#09090b';
  metCtx.fillRect(0, 0, 128, 64);
  metCtx.strokeStyle = '#27272a';
  metCtx.lineWidth = 4;
  metCtx.strokeRect(2, 2, 124, 60);

  metCtx.fillStyle = '#1c1917';
  metCtx.fillRect(10, 8, 108, 34);

  metCtx.fillStyle = '#ef4444';
  metCtx.font = 'bold 24px "Chakra Petch", monospace';
  metCtx.textAlign = 'right';
  metCtx.fillText('85.50', 108, 32);

  metCtx.fillStyle = '#a1a1aa';
  metCtx.font = 'bold 11px "Hind Siliguri", sans-serif';
  metCtx.textAlign = 'center';
  metCtx.fillText('ট্যাক্সি মিটার', 64, 54);
  const cngMeter = finalizeColorTexture(meterCanvas, maxAnisotropy);
  allTextures.push(cngMeter);

  // E. CNG Rear Bumper Yellow & Black Hazard Chevrons ("নিরাপদ দূরত্ব বজায় রাখুন")
  const chevronCanvas = document.createElement('canvas');
  chevronCanvas.width = 512;
  chevronCanvas.height = 64;
  const chvCtx = chevronCanvas.getContext('2d')!;
  chvCtx.fillStyle = '#facc15';
  chvCtx.fillRect(0, 0, 512, 64);
  chvCtx.fillStyle = '#18181b';
  // Alternating 45-degree angled safety stripes
  const stripeW = 32;
  for (let x = -64; x < 576; x += stripeW * 2) {
    chvCtx.beginPath();
    chvCtx.moveTo(x, 0);
    chvCtx.lineTo(x + stripeW, 0);
    chvCtx.lineTo(x + stripeW + 36, 64);
    chvCtx.lineTo(x + 36, 64);
    chvCtx.closePath();
    chvCtx.fill();
  }
  const cngChevrons = finalizeColorTexture(chevronCanvas, maxAnisotropy, 2, 1);
  allTextures.push(cngChevrons);

  // F. Bangladeshi Rubber Mudflap ("মায়ের দোয়া ★ সাবধানে চালান")
  const mudflapCanvas = document.createElement('canvas');
  mudflapCanvas.width = 128;
  mudflapCanvas.height = 128;
  const mfCtx = mudflapCanvas.getContext('2d')!;
  mfCtx.fillStyle = '#18181b';
  mfCtx.fillRect(0, 0, 128, 128);
  mfCtx.strokeStyle = '#3f3f46';
  mfCtx.lineWidth = 4;
  mfCtx.strokeRect(4, 4, 120, 120);

  // Red & White decorative header
  mfCtx.fillStyle = '#ef4444';
  mfCtx.fillRect(8, 8, 112, 32);
  mfCtx.fillStyle = '#ffffff';
  mfCtx.font = 'bold 18px "Hind Siliguri", sans-serif';
  mfCtx.textAlign = 'center';
  mfCtx.fillText('মায়ের দোয়া', 64, 30);

  // Bengali warning text
  mfCtx.fillStyle = '#facc15';
  mfCtx.font = 'bold 13px "Hind Siliguri", sans-serif';
  mfCtx.fillText('দূরত্ব বজায়', 64, 68);
  mfCtx.fillText('রাখুন', 64, 88);

  // Star symbol
  mfCtx.fillStyle = '#22c55e';
  mfCtx.font = '16px sans-serif';
  mfCtx.fillText('★ ★ ★', 64, 112);

  const cngMudflap = finalizeColorTexture(mudflapCanvas, maxAnisotropy);
  allTextures.push(cngMudflap);

  // 14. HERITAGE OLD PURANA DHAKA RED BRICK & WOODEN SHUTTER WALL (512x512)
  const brickCanvas = document.createElement('canvas');
  brickCanvas.width = 512;
  brickCanvas.height = 512;
  const brCtx = brickCanvas.getContext('2d')!;
  // Lime-sand mortar bed
  brCtx.fillStyle = '#5c5247';
  brCtx.fillRect(0, 0, 512, 512);

  // Authentic burnt-clay Bengali brick courses with natural firing variation
  const brickShades = ['#7c2d12', '#8f391b', '#6d2511', '#9c4324', '#632110', '#843118'];
  for (let row = 0, y = 0; y < 512; y += 22, row++) {
    const offset = row % 2 === 0 ? 0 : 28;
    for (let col = 0, x = -28; x < 540; x += 56, col++) {
      const shadeIdx = (row * 7 + col * 11) % brickShades.length;
      brCtx.fillStyle = brickShades[shadeIdx];
      brCtx.fillRect(x + offset + 2, y + 2, 52, 18);
      brCtx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      brCtx.fillRect(x + offset + 2, y + 17, 52, 3);
    }
  }
  // Monsoon dampness & moss-soot weathering near bottom
  const brickDamp = brCtx.createLinearGradient(0, 380, 0, 512);
  brickDamp.addColorStop(0, 'rgba(20, 26, 20, 0)');
  brickDamp.addColorStop(1, 'rgba(20, 26, 20, 0.42)');
  brCtx.fillStyle = brickDamp;
  brCtx.fillRect(0, 380, 512, 132);

  // Aged lime-plaster spalling patches
  brCtx.fillStyle = 'rgba(186, 178, 165, 0.42)';
  brCtx.beginPath();
  brCtx.ellipse(140, 180, 74, 44, 0.3, 0, Math.PI * 2);
  brCtx.fill();
  brCtx.beginPath();
  brCtx.ellipse(360, 340, 88, 52, -0.2, 0, Math.PI * 2);
  brCtx.fill();

  // Vintage Purana Dhaka arched wooden shutters & wrought iron grills
  for (let col = 0; col < 2; col++) {
    const wx = 65 + col * 240;
    const wy = 120;
    // Arch frame
    brCtx.fillStyle = '#451a03';
    brCtx.beginPath();
    brCtx.arc(wx + 70, wy, 70, Math.PI, 0);
    brCtx.lineTo(wx + 140, wy + 210);
    brCtx.lineTo(wx, wy + 210);
    brCtx.closePath();
    brCtx.fill();

    // Dark green wooden louvered slats
    brCtx.fillStyle = '#064e3b';
    brCtx.fillRect(wx + 12, wy + 15, 116, 180);
    brCtx.strokeStyle = '#022c22';
    brCtx.lineWidth = 3;
    for (let ly = wy + 25; ly < wy + 190; ly += 12) {
      brCtx.beginPath();
      brCtx.moveTo(wx + 16, ly);
      brCtx.lineTo(wx + 124, ly);
      brCtx.stroke();
    }
    // Decorative wrought iron balcony railing
    brCtx.strokeStyle = '#18181b';
    brCtx.lineWidth = 4;
    brCtx.strokeRect(wx - 8, wy + 155, 156, 55);
    for (let rx = wx; rx < wx + 145; rx += 18) {
      brCtx.beginPath();
      brCtx.moveTo(rx, wy + 155);
      brCtx.lineTo(rx, wy + 210);
      brCtx.stroke();
    }
  }
  const heritageBrick = finalizeColorTexture(brickCanvas, maxAnisotropy, 1, 2);
  allTextures.push(heritageBrick);

  // 15. PURANA DHAKA TARA MASJID & MUGHAL MOSQUE MOSAIC (512x512)
  const msqCanvas = document.createElement('canvas');
  msqCanvas.width = 512;
  msqCanvas.height = 512;
  const mqCtx = msqCanvas.getContext('2d')!;
  // White marble base
  mqCtx.fillStyle = '#f8fafc';
  mqCtx.fillRect(0, 0, 512, 512);

  // Turquoise geometric arabesque borders
  mqCtx.strokeStyle = '#059669';
  mqCtx.lineWidth = 12;
  mqCtx.strokeRect(10, 10, 492, 492);
  mqCtx.strokeStyle = '#0284c7';
  mqCtx.lineWidth = 6;
  mqCtx.strokeRect(26, 26, 460, 460);

  // Blue floral mosaic stars (inspired by Tara Masjid / Star Mosque)
  const drawMosqueStar = (cx: number, cy: number, r: number, color: string) => {
    mqCtx.fillStyle = color;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      mqCtx.save();
      mqCtx.translate(cx, cy);
      mqCtx.rotate(ang);
      mqCtx.beginPath();
      mqCtx.moveTo(0, -r);
      mqCtx.lineTo(r * 0.35, -r * 0.35);
      mqCtx.lineTo(r, 0);
      mqCtx.lineTo(r * 0.35, r * 0.35);
      mqCtx.lineTo(0, r);
      mqCtx.lineTo(-r * 0.35, r * 0.35);
      mqCtx.lineTo(-r, 0);
      mqCtx.lineTo(-r * 0.35, -r * 0.35);
      mqCtx.closePath();
      mqCtx.fill();
      mqCtx.restore();
    }
  };

  drawMosqueStar(256, 256, 110, '#0284c7');
  drawMosqueStar(256, 256, 65, '#059669');
  drawMosqueStar(110, 110, 48, '#0284c7');
  drawMosqueStar(402, 110, 48, '#0284c7');
  drawMosqueStar(110, 402, 48, '#0284c7');
  drawMosqueStar(402, 402, 48, '#0284c7');

  // Crescent Moon & Islamic arch crest
  mqCtx.fillStyle = '#facc15';
  mqCtx.beginPath();
  mqCtx.arc(256, 256, 28, 0, Math.PI * 2);
  mqCtx.fill();
  mqCtx.fillStyle = '#059669';
  mqCtx.beginPath();
  mqCtx.arc(264, 252, 24, 0, Math.PI * 2);
  mqCtx.fill();

  const mosqueMosaic = finalizeColorTexture(msqCanvas, maxAnisotropy);
  allTextures.push(mosqueMosaic);

  // 16. DHAKA METRO RAIL (MRT LINE 6) TRAIN LIVERY (512x128)
  const metroCanvas = document.createElement('canvas');
  metroCanvas.width = 512;
  metroCanvas.height = 128;
  const metTrCtx = metroCanvas.getContext('2d')!;
  // Sleek stainless silver train carriage body
  metTrCtx.fillStyle = '#e2e8f0';
  metTrCtx.fillRect(0, 0, 512, 128);

  // Bangladesh Green cheat line
  metTrCtx.fillStyle = '#047857';
  metTrCtx.fillRect(0, 38, 512, 28);

  // Red circle sun of Bangladesh flag
  metTrCtx.fillStyle = '#dc2626';
  metTrCtx.beginPath();
  metTrCtx.arc(256, 52, 24, 0, Math.PI * 2);
  metTrCtx.fill();

  // Dark tinted passenger windows
  metTrCtx.fillStyle = '#0f172a';
  for (let x = 20; x < 500; x += 68) {
    if (Math.abs(x - 240) < 40) continue; // skip door/center
    metTrCtx.fillRect(x, 14, 48, 22);
  }

  // Bengali Metro Logo text
  metTrCtx.fillStyle = '#ffffff';
  metTrCtx.font = 'bold 22px "Hind Siliguri", sans-serif';
  metTrCtx.textAlign = 'center';
  metTrCtx.fillText('ঢাকা মেট্রোরেল ★ MRT-6', 256, 105);

  const metroLivery = finalizeColorTexture(metroCanvas, maxAnisotropy);
  allTextures.push(metroLivery);

  // 17. DHAKA CITY CORPORATION DUMPSTER & ROADSIDE TRASH ("সিটি কর্পোরেশন ডাস্টবিন")
  const trashCanvas = document.createElement('canvas');
  trashCanvas.width = 256;
  trashCanvas.height = 256;
  const trCtx = trashCanvas.getContext('2d')!;
  // DSCC / DNCC green painted metal
  trCtx.fillStyle = '#15803d';
  trCtx.fillRect(0, 0, 256, 256);

  // Rust & dirt weathering
  trCtx.fillStyle = 'rgba(120, 53, 15, 0.4)';
  trCtx.fillRect(0, 190, 256, 66);
  trCtx.fillRect(18, 0, 42, 256);

  // Yellow DSCC stencil
  trCtx.fillStyle = '#facc15';
  trCtx.font = 'bold 24px "Hind Siliguri", sans-serif';
  trCtx.textAlign = 'center';
  trCtx.fillText('ঢাকা সিটি কর্পোরেশন', 128, 80);
  trCtx.font = 'bold 18px "Hind Siliguri", sans-serif';
  trCtx.fillText('নির্দিষ্ট স্থানে ময়লা ফেলুন', 128, 120);

  // Stencil trash can icon
  trCtx.strokeStyle = '#facc15';
  trCtx.lineWidth = 4;
  trCtx.strokeRect(96, 145, 64, 75);

  const trashTexture = finalizeColorTexture(trashCanvas, maxAnisotropy);
  allTextures.push(trashTexture);

  // 18. VIBRANT FESTIVE BUNTING PENNANT FLAGS ("রঙিন কাগজের ঝালর / মেলা পতাকা")
  const buntCanvas = document.createElement('canvas');
  buntCanvas.width = 512;
  buntCanvas.height = 128;
  const bntCtx = buntCanvas.getContext('2d')!;
  bntCtx.clearRect(0, 0, 512, 128);

  // Hanging guide string
  bntCtx.strokeStyle = '#cbd5e1';
  bntCtx.lineWidth = 3;
  bntCtx.beginPath();
  bntCtx.moveTo(0, 15);
  bntCtx.quadraticCurveTo(256, 35, 512, 15);
  bntCtx.stroke();

  // Multi-colored triangular pennants
  const flagColors = ['#ef4444', '#facc15', '#10b981', '#3b82f6', '#ec4899', '#f97316', '#8b5cf6'];
  for (let i = 0; i < 14; i++) {
    const fx = 18 + i * 36;
    const fy = 18 + Math.sin((i / 13) * Math.PI) * 16;
    bntCtx.fillStyle = flagColors[i % flagColors.length];
    bntCtx.beginPath();
    bntCtx.moveTo(fx, fy);
    bntCtx.lineTo(fx + 30, fy);
    bntCtx.lineTo(fx + 15, fy + 65);
    bntCtx.closePath();
    bntCtx.fill();
    bntCtx.strokeStyle = 'rgba(0,0,0,0.2)';
    bntCtx.lineWidth = 1;
    bntCtx.stroke();
  }
  const buntingFlags = finalizeColorTexture(buntCanvas, maxAnisotropy, 4, 1);
  allTextures.push(buntingFlags);

  // 19. OBAIDUL QUADER PHOTO FACE TEXTURE
  const texLoader = new THREE.TextureLoader();
  const baseAssetUrl = `${import.meta.env.BASE_URL}assets/aistudio/`;
  const kaderFace = texLoader.load(
    `${baseAssetUrl}WhatsApp_Image_2026-10-25_at_1.33.47_PM_72f9cad8.jpeg`,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.needsUpdate = true;
    }
  );
  kaderFace.colorSpace = THREE.SRGBColorSpace;
  allTextures.push(kaderFace);

  // 19b. FIRST BUILDING STARTING ELECTION BILLBOARD BANNER ("মগা মার্কায় ভোট দিন")
  const startElectionBanner = texLoader.load(
    `${baseAssetUrl}WhatsApp_Image_2026-12-01_at_4.56.36_PM_7fc35c91.jpeg`,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    }
  );
  startElectionBanner.colorSpace = THREE.SRGBColorSpace;
  startElectionBanner.anisotropy = maxAnisotropy;
  allTextures.push(startElectionBanner);

  // 20. DHAKA ZEBRA CROSSING & STOP LINE ("জেব্রা ক্রসিং ও স্টপ লাইন")
  const zebraCanvas = document.createElement('canvas');
  zebraCanvas.width = 512;
  zebraCanvas.height = 256;
  const zCtx = zebraCanvas.getContext('2d')!;
  zCtx.fillStyle = '#181b22';
  zCtx.fillRect(0, 0, 512, 256);

  // Solid white stop bar
  zCtx.fillStyle = '#f8fafc';
  zCtx.fillRect(16, 12, 480, 24);

  // Bold alternating zebra pedestrian stripes
  for (let x = 24; x < 490; x += 54) {
    zCtx.fillStyle = '#f8fafc';
    zCtx.fillRect(x, 60, 36, 175);
    // Slight weathering wear
    zCtx.fillStyle = 'rgba(24, 27, 34, 0.15)';
    zCtx.fillRect(x + 4, 110, 28, 25);
  }
  const zebraCrossing = finalizeColorTexture(zebraCanvas, maxAnisotropy, 1, 1);
  allTextures.push(zebraCrossing);

  // 21. DMP TRAFFIC GANTRY SIGNBOARD ("ঢাকা মেট্রোপলিটন পুলিশ ট্রাফিক সিগন্যাল সাইনবোর্ড")
  const dmpCanvas = document.createElement('canvas');
  dmpCanvas.width = 512;
  dmpCanvas.height = 160;
  const dCtx = dmpCanvas.getContext('2d')!;
  dCtx.fillStyle = '#1e3a8a';
  dCtx.fillRect(0, 0, 512, 160);

  // Border and header
  dCtx.strokeStyle = '#ffffff';
  dCtx.lineWidth = 6;
  dCtx.strokeRect(6, 6, 500, 148);

  dCtx.fillStyle = '#facc15';
  dCtx.fillRect(12, 12, 488, 36);

  dCtx.fillStyle = '#1e293b';
  dCtx.font = 'bold 22px sans-serif';
  dCtx.textAlign = 'center';
  dCtx.fillText('ঢাকা মেট্রোপলিটন পুলিশ • ট্রাফিক বিভাগ', 256, 38);

  dCtx.fillStyle = '#ffffff';
  dCtx.font = '900 28px sans-serif';
  dCtx.fillText('DMP TRAFFIC INTERSECTION', 256, 84);

  dCtx.fillStyle = '#93c5fd';
  dCtx.font = 'bold 18px sans-serif';
  dCtx.fillText('লাল বাতি: থামুন • সিগন্যাল অমান্য আইনত দণ্ডনীয়', 256, 122);

  // Signal dots
  const dotY = 82;
  dCtx.fillStyle = '#ef4444';
  dCtx.beginPath();
  dCtx.arc(42, dotY, 14, 0, Math.PI * 2);
  dCtx.fill();
  dCtx.fillStyle = '#10b981';
  dCtx.beginPath();
  dCtx.arc(470, dotY, 14, 0, Math.PI * 2);
  dCtx.fill();

  const trafficSignDmp = finalizeColorTexture(dmpCanvas, maxAnisotropy, 1, 1);
  allTextures.push(trafficSignDmp);

  // 22. DHAKA STREET WALL GRAFFITI & CHARUKALA MURALS ("ঢাকা দেয়াল গ্রাফিতি ও দেয়াল লিখন")
  const wallGraffitis: THREE.CanvasTexture[] = [];
  const graffitiDefs: Array<{
    bg: string;
    brickTint: string;
    splashA: string;
    splashB: string;
    headline: string;
    subline: string;
    tag: string;
    headlineColor: string;
    subColor: string;
    motif: 'sun_tiger' | 'rickshaw_peacock' | 'tea_cup' | 'green_leaf' | 'road_alert' | 'cricket_pride';
  }> = [
    {
      bg: '#1e293b',
      brickTint: 'rgba(148, 163, 184, 0.14)',
      splashA: '#ef4444',
      splashB: '#facc15',
      headline: 'জেগে ওঠো ঢাকা',
      subline: 'তারুণ্যের শহর • স্বাপ্নিক বাংলাদেশ',
      tag: 'DHAKA 1205',
      headlineColor: '#facc15',
      subColor: '#f8fafc',
      motif: 'sun_tiger',
    },
    {
      bg: '#881337',
      brickTint: 'rgba(251, 113, 133, 0.16)',
      splashA: '#10b981',
      splashB: '#f59e0b',
      headline: 'ঢাকা শহর • প্রাণের শহর',
      subline: 'রিকশা শিল্প ও চারুকলার ঐতিহ্য',
      tag: 'SHAHBAGH',
      headlineColor: '#fef08a',
      subColor: '#a7f3d0',
      motif: 'rickshaw_peacock',
    },
    {
      bg: '#7c2d12',
      brickTint: 'rgba(253, 186, 116, 0.15)',
      splashA: '#06b6d4',
      splashB: '#f97316',
      headline: 'পুরান ঢাকা ১১০০',
      subline: 'এক কাপ চায়ে জমে প্রাণের আড্ডা',
      tag: 'CHAWKBAZAR',
      headlineColor: '#fde68a',
      subColor: '#cffafe',
      motif: 'tea_cup',
    },
    {
      bg: '#064e3b',
      brickTint: 'rgba(110, 231, 183, 0.13)',
      splashA: '#84cc16',
      splashB: '#facc15',
      headline: 'সবুজ ঢাকা • পরিচ্ছন্ন শহর',
      subline: 'গাছ লাগান, হর্ন কম বাজান',
      tag: 'GREEN DHAKA',
      headlineColor: '#fef9c3',
      subColor: '#bbf7d0',
      motif: 'green_leaf',
    },
    {
      bg: '#e2e8f0',
      brickTint: 'rgba(100, 116, 139, 0.16)',
      splashA: '#dc2626',
      splashB: '#0f172a',
      headline: 'ধীরে চলুন • জীবন মূল্যবান',
      subline: 'জেব্রা ক্রসিং ও ফুটপাত ব্যবহার করুন',
      tag: 'সতর্কতা',
      headlineColor: '#b91c1c',
      subColor: '#0f172a',
      motif: 'road_alert',
    },
    {
      bg: '#14532d',
      brickTint: 'rgba(255, 255, 255, 0.12)',
      splashA: '#dc2626',
      splashB: '#38bdf8',
      headline: 'বাংলার বাঘ • জয়ের নেশা',
      subline: 'হার মানি না কখনো • DHAKA VIBES',
      tag: 'TIGERS',
      headlineColor: '#ffffff',
      subColor: '#fca5a5',
      motif: 'cricket_pride',
    },
  ];

  graffitiDefs.forEach((def, idx) => {
    const gCanvas = document.createElement('canvas');
    gCanvas.width = 512;
    gCanvas.height = 256;
    const gCtx = gCanvas.getContext('2d')!;

    // Base weathered wall
    gCtx.fillStyle = def.bg;
    gCtx.fillRect(0, 0, 512, 256);

    // Subtle underlying brick courses
    gCtx.fillStyle = def.brickTint;
    for (let row = 0; row < 16; row++) {
      const y = row * 16;
      const offset = row % 2 === 0 ? 0 : 18;
      for (let x = -18; x < 512; x += 36) {
        gCtx.fillRect(x + offset, y + 1, 33, 13);
      }
    }

    // Dynamic aerosol spray clouds
    const drawSpray = (cx: number, cy: number, rx: number, ry: number, col: string) => {
      gCtx.save();
      gCtx.globalAlpha = 0.42;
      gCtx.fillStyle = col;
      gCtx.beginPath();
      gCtx.ellipse(cx, cy, rx, ry, (idx % 2 === 0 ? 1 : -1) * 0.25, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.globalAlpha = 0.72;
      for (let d = 0; d < 28; d++) {
        const ang = (d * 2.399) % (Math.PI * 2);
        const dist = 0.4 + ((d * 17) % 100) / 100;
        const px = cx + Math.cos(ang) * rx * dist;
        const py = cy + Math.sin(ang) * ry * dist;
        gCtx.beginPath();
        gCtx.arc(px, py, 2 + (d % 4), 0, Math.PI * 2);
        gCtx.fill();
      }
      gCtx.restore();
    };

    drawSpray(125, 118, 92, 68, def.splashA);
    drawSpray(385, 136, 98, 64, def.splashB);

    // Motif artwork
    gCtx.save();
    if (def.motif === 'sun_tiger') {
      gCtx.fillStyle = '#dc2626';
      gCtx.beginPath();
      gCtx.arc(92, 132, 48, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.strokeStyle = '#facc15';
      gCtx.lineWidth = 4;
      for (let r = 0; r < 9; r++) {
        const a = -Math.PI + (r / 8) * Math.PI;
        gCtx.beginPath();
        gCtx.moveTo(92 + Math.cos(a) * 52, 132 + Math.sin(a) * 52);
        gCtx.lineTo(92 + Math.cos(a) * 68, 132 + Math.sin(a) * 68);
        gCtx.stroke();
      }
    } else if (def.motif === 'rickshaw_peacock') {
      // Stylized Charukala lotus petals
      for (let p = -2; p <= 2; p++) {
        gCtx.fillStyle = p % 2 === 0 ? '#facc15' : '#10b981';
        gCtx.beginPath();
        gCtx.ellipse(92 + p * 14, 132 + Math.abs(p) * 5, 12, 34, p * 0.25, 0, Math.PI * 2);
        gCtx.fill();
      }
    } else if (def.motif === 'tea_cup') {
      // Steaming Dhaka clay tea cup stencil
      gCtx.fillStyle = '#fde68a';
      gCtx.fillRect(62, 118, 54, 46);
      gCtx.strokeStyle = '#fde68a';
      gCtx.lineWidth = 6;
      gCtx.beginPath();
      gCtx.arc(118, 140, 14, -Math.PI / 2, Math.PI / 2);
      gCtx.stroke();
      gCtx.strokeStyle = '#cffafe';
      gCtx.lineWidth = 3;
      [76, 90, 104].forEach((sx, si) => {
        gCtx.beginPath();
        gCtx.moveTo(sx, 110);
        gCtx.quadraticCurveTo(sx + (si % 2 === 0 ? 8 : -8), 90, sx, 74);
        gCtx.stroke();
      });
    } else if (def.motif === 'green_leaf') {
      gCtx.fillStyle = '#84cc16';
      gCtx.beginPath();
      gCtx.ellipse(88, 132, 38, 22, -0.5, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.strokeStyle = '#064e3b';
      gCtx.lineWidth = 3;
      gCtx.beginPath();
      gCtx.moveTo(58, 152);
      gCtx.lineTo(116, 110);
      gCtx.stroke();
    } else if (def.motif === 'road_alert') {
      // Black/Red stencil triangle
      gCtx.fillStyle = '#dc2626';
      gCtx.beginPath();
      gCtx.moveTo(88, 76);
      gCtx.lineTo(128, 160);
      gCtx.lineTo(48, 160);
      gCtx.closePath();
      gCtx.fill();
      gCtx.fillStyle = '#ffffff';
      gCtx.font = '900 42px sans-serif';
      gCtx.textAlign = 'center';
      gCtx.fillText('!', 88, 148);
    } else {
      // Red Bangladesh flag disc + stripes
      gCtx.fillStyle = '#dc2626';
      gCtx.beginPath();
      gCtx.arc(88, 128, 42, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.strokeStyle = '#facc15';
      gCtx.lineWidth = 4;
      gCtx.strokeRect(44, 80, 88, 96);
    }
    gCtx.restore();

    // Bold Graffiti Headline + Spray Outline
    gCtx.textAlign = 'center';
    gCtx.font = 'bold 34px "Hind Siliguri", sans-serif';
    gCtx.lineWidth = 6;
    gCtx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
    gCtx.strokeText(def.headline, 315, 115);
    gCtx.fillStyle = def.headlineColor;
    gCtx.fillText(def.headline, 315, 115);

    // Paint drips down from headline
    gCtx.fillStyle = def.headlineColor;
    [195, 250, 320, 395, 442].forEach((dx, di) => {
      gCtx.fillRect(dx, 122, 3, 12 + (di % 3) * 11);
    });

    // Subline stencil banner
    gCtx.font = 'bold 19px "Hind Siliguri", sans-serif';
    gCtx.fillStyle = def.subColor;
    gCtx.fillText(def.subline, 315, 168);

    // Street Tag Badge
    gCtx.fillStyle = '#0f172a';
    gCtx.fillRect(382, 198, 114, 32);
    gCtx.strokeStyle = def.splashB;
    gCtx.lineWidth = 2;
    gCtx.strokeRect(382, 198, 114, 32);
    gCtx.fillStyle = '#facc15';
    gCtx.font = 'bold 14px sans-serif';
    gCtx.fillText(def.tag, 439, 219);

    // Moss/damp bottom weathering strip along street wall base
    const dampGrad = gCtx.createLinearGradient(0, 214, 0, 256);
    dampGrad.addColorStop(0, 'rgba(20, 30, 22, 0)');
    dampGrad.addColorStop(1, 'rgba(20, 30, 22, 0.55)');
    gCtx.fillStyle = dampGrad;
    gCtx.fillRect(0, 214, 512, 42);

    const gTex = finalizeColorTexture(gCanvas, maxAnisotropy, 1, 1);
    allTextures.push(gTex);
    wallGraffitis.push(gTex);
  });

  // 23. DHAKA CULTURAL INTERSECTION STREET ALPANA ("চারুকলা রাস্তার আলপনা")
  const alpanaCanvas = document.createElement('canvas');
  alpanaCanvas.width = 512;
  alpanaCanvas.height = 512;
  const aCtx = alpanaCanvas.getContext('2d')!;
  aCtx.clearRect(0, 0, 512, 512);
  aCtx.translate(256, 256);

  // Outer dashed folk ring
  aCtx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  aCtx.lineWidth = 8;
  aCtx.setLineDash([18, 14]);
  aCtx.beginPath();
  aCtx.arc(0, 0, 228, 0, Math.PI * 2);
  aCtx.stroke();
  aCtx.setLineDash([]);

  // Middle saffron ring + lotus petals
  aCtx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  aCtx.lineWidth = 6;
  aCtx.beginPath();
  aCtx.arc(0, 0, 185, 0, Math.PI * 2);
  aCtx.stroke();

  const petalCount = 16;
  for (let i = 0; i < petalCount; i++) {
    aCtx.save();
    aCtx.rotate((i / petalCount) * Math.PI * 2);
    aCtx.fillStyle = i % 2 === 0 ? 'rgba(248, 250, 252, 0.78)' : 'rgba(239, 68, 68, 0.78)';
    aCtx.beginPath();
    aCtx.ellipse(0, -140, 18, 38, 0, 0, Math.PI * 2);
    aCtx.fill();

    aCtx.fillStyle = 'rgba(250, 204, 21, 0.86)';
    aCtx.beginPath();
    aCtx.arc(0, -206, 6, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.restore();
  }

  // Inner mandala star
  for (let i = 0; i < 12; i++) {
    aCtx.save();
    aCtx.rotate((i / 12) * Math.PI * 2);
    aCtx.fillStyle = i % 2 === 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(248, 250, 252, 0.82)';
    aCtx.beginPath();
    aCtx.moveTo(0, -92);
    aCtx.lineTo(14, -54);
    aCtx.lineTo(-14, -54);
    aCtx.closePath();
    aCtx.fill();
    aCtx.restore();
  }
  aCtx.fillStyle = 'rgba(250, 204, 21, 0.85)';
  aCtx.beginPath();
  aCtx.arc(0, 0, 36, 0, Math.PI * 2);
  aCtx.fill();
  aCtx.fillStyle = 'rgba(220, 38, 38, 0.85)';
  aCtx.beginPath();
  aCtx.arc(0, 0, 18, 0, Math.PI * 2);
  aCtx.fill();

  const streetAlpana = finalizeColorTexture(alpanaCanvas, maxAnisotropy, 1, 1);
  allTextures.push(streetAlpana);

  // 24. CROSS-STREET DHAKA EVENT & HERITAGE BANNERS ("ঢাকা উৎসব ও বইমেলা ব্যানার")
  const streetBanners: THREE.CanvasTexture[] = [];
  const bannerDefs = [
    {
      bg: '#b91c1c',
      accent: '#facc15',
      title: 'পুরান ঢাকা ঐতিহ্য ও খাদ্য উৎসব',
      sub: 'চকবাজার • নাজিরাবাজার • লালবাগ কেল্লা এলাকা',
    },
    {
      bg: '#065f46',
      accent: '#fde047',
      title: 'ঢাকা বইমেলা ও চারুকলা প্রদর্শনী',
      sub: 'টিএসসি • শাহবাগ • সোহরাওয়ার্দী উদ্যান',
    },
    {
      bg: '#1e3a8a',
      accent: '#fde047',
      title: 'মেডিকেল ও ইঞ্জিনিয়ারিং ভর্তি মেলা ২০২৬',
      sub: 'নিউ মার্কেট • নীলক্ষেত • এলিফ্যান্ট রোড শাখা',
    },
    {
      bg: '#7c2d12',
      accent: '#fef08a',
      title: 'সড়ক নিরাপত্তা ও মেট্রোরেল সচেতনতা সপ্তাহ',
      sub: 'জেব্রা ক্রসিং ও ফুটওভার ব্রিজ ব্যবহার করুন • ডিএমপি',
    },
    {
      bg: '#881337',
      accent: '#facc15',
      title: 'শারদীয় ও ঈদ মহা-বৈশাখী বস্ত্র মেলা',
      sub: 'গাউছিয়া • চন্দ্রিমা • নিউ মার্কেট ৫০% ডিসকাউন্ট!',
    },
    {
      bg: '#047857',
      accent: '#fef08a',
      title: 'শাবাশ বাংলাদেশ! মিরপুর স্টেডিয়াম ক্রিকেট ধামাকা',
      sub: 'টাইগার্স বনাম বিশ্ব একাদশ • লাইভ বড় পর্দায়',
    },
  ];
  bannerDefs.forEach((bDef) => {
    const bCan = document.createElement('canvas');
    bCan.width = 512;
    bCan.height = 128;
    const bCtx = bCan.getContext('2d')!;
    bCtx.fillStyle = bDef.bg;
    bCtx.fillRect(0, 0, 512, 128);
    bCtx.strokeStyle = bDef.accent;
    bCtx.lineWidth = 6;
    bCtx.strokeRect(5, 5, 502, 118);
    bCtx.fillStyle = bDef.accent;
    bCtx.font = 'bold 28px "Hind Siliguri", sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText(bDef.title, 256, 56);
    bCtx.fillStyle = '#ffffff';
    bCtx.font = 'bold 18px "Hind Siliguri", sans-serif';
    bCtx.fillText(bDef.sub, 256, 94);
    const bTex = finalizeColorTexture(bCan, maxAnisotropy, 1, 1);
    allTextures.push(bTex);
    streetBanners.push(bTex);
  });

  // 25. DHAKA NEW MARKET GATE ARCH SIGN ("ঢাকা নিউ মার্কেট ★ স্থাপিত ১৯৫৪")
  const nmArchCan = document.createElement('canvas');
  nmArchCan.width = 512;
  nmArchCan.height = 128;
  const nmCtx = nmArchCan.getContext('2d')!;
  nmCtx.fillStyle = '#fef3c7';
  nmCtx.fillRect(0, 0, 512, 128);
  nmCtx.fillStyle = '#991b1b';
  nmCtx.fillRect(8, 8, 496, 112);
  nmCtx.strokeStyle = '#fbbf24';
  nmCtx.lineWidth = 4;
  nmCtx.strokeRect(14, 14, 484, 100);
  nmCtx.fillStyle = '#fef08a';
  nmCtx.font = 'bold 34px "Hind Siliguri", sans-serif';
  nmCtx.textAlign = 'center';
  nmCtx.fillText('ঢাকা নিউ মার্কেট ★ ১৯৫৪', 256, 62);
  nmCtx.fillStyle = '#ffffff';
  nmCtx.font = 'bold 17px "Hind Siliguri", sans-serif';
  nmCtx.fillText('DHAKA NEW MARKET • শপিং কমপ্লেক্স • গেট নং ১', 256, 98);
  const newMarketArchSign = finalizeColorTexture(nmArchCan, maxAnisotropy, 1, 1);
  allTextures.push(newMarketArchSign);

  // 26. NEW MARKET — GAWSIA FOOT OVERBRIDGE BANNER
  const obCan = document.createElement('canvas');
  obCan.width = 512;
  obCan.height = 128;
  const obCtx = obCan.getContext('2d')!;
  obCtx.fillStyle = '#065f46';
  obCtx.fillRect(0, 0, 512, 128);
  obCtx.fillStyle = '#facc15';
  obCtx.fillRect(0, 0, 512, 14);
  obCtx.fillRect(0, 114, 512, 14);
  obCtx.fillStyle = '#ffffff';
  obCtx.font = 'bold 26px "Hind Siliguri", sans-serif';
  obCtx.textAlign = 'center';
  obCtx.fillText('নিউ মার্কেট ⇄ গাউছিয়া ⇄ চন্দ্রিমা', 256, 58);
  obCtx.fillStyle = '#fde68a';
  obCtx.font = 'bold 18px "Hind Siliguri", sans-serif';
  obCtx.fillText('ফুটওভার ব্রিজ ব্যবহার করুন • নীলক্ষেত — এলিফ্যান্ট রোড', 256, 94);
  const newMarketOverbridgeBanner = finalizeColorTexture(obCan, maxAnisotropy, 1, 1);
  allTextures.push(newMarketOverbridgeBanner);

  // 27. COLORFUL HANGING SAREES / PANJABIS / GARMENT DISPLAY RACK
  const garCan = document.createElement('canvas');
  garCan.width = 256;
  garCan.height = 256;
  const garCtx = garCan.getContext('2d')!;
  garCtx.fillStyle = '#1e293b';
  garCtx.fillRect(0, 0, 256, 256);
  const clothPalette = ['#e11d48', '#f59e0b', '#10b981', '#0284c7', '#a855f7', '#ec4899', '#eab308', '#14b8a6'];
  for (let i = 0; i < 8; i++) {
    garCtx.fillStyle = clothPalette[i];
    garCtx.fillRect(6 + i * 31, 22, 26, 200);
    // Decorative saree zari/embroidery stripes
    garCtx.fillStyle = '#fef08a';
    garCtx.fillRect(6 + i * 31, 175, 26, 12);
    garCtx.fillRect(6 + i * 31, 32, 26, 6);
  }
  // Top steel hanging rail
  garCtx.fillStyle = '#cbd5e1';
  garCtx.fillRect(0, 14, 256, 10);
  const newMarketGarmentRack = finalizeColorTexture(garCan, maxAnisotropy, 1, 1);
  allTextures.push(newMarketGarmentRack);

  // 28. NEW MARKET FOOTPATH STRIPED TARPAULIN AWNING ("দোকানের রঙিন ত্রিপল ছাউনি")
  const awnCan = document.createElement('canvas');
  awnCan.width = 256;
  awnCan.height = 128;
  const awnCtx = awnCan.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    awnCtx.fillStyle = i % 2 === 0 ? '#1d4ed8' : '#f8fafc';
    awnCtx.fillRect(i * 32, 0, 32, 128);
  }
  awnCtx.fillStyle = 'rgba(220, 38, 38, 0.9)';
  awnCtx.fillRect(0, 108, 256, 20);
  const marketStripedAwning = finalizeColorTexture(awnCan, maxAnisotropy, 2, 1);
  allTextures.push(marketStripedAwning);

  // 29. NILKHET OLD BOOK MARKET STACK TEXTURE
  const bkCan = document.createElement('canvas');
  bkCan.width = 256;
  bkCan.height = 256;
  const bkCtx = bkCan.getContext('2d')!;
  bkCtx.fillStyle = '#78350f';
  bkCtx.fillRect(0, 0, 256, 256);
  const bookCols = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#f8fafc', '#9333ea', '#0891b2'];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 10; col++) {
      bkCtx.fillStyle = bookCols[(row * 3 + col) % bookCols.length];
      bkCtx.fillRect(8 + col * 24, 16 + row * 48, 20, 40);
      bkCtx.fillStyle = 'rgba(255,255,255,0.45)';
      bkCtx.fillRect(10 + col * 24, 24 + row * 48, 16, 6);
    }
  }
  const nilkhetBooksTex = finalizeColorTexture(bkCan, maxAnisotropy, 1, 1);
  allTextures.push(nilkhetBooksTex);

  // 30. LARGE DHAKA ROADSIDE & ROOFTOP BILLBOARDS (512x256)
  const billboardDefs = [
    {
      bgA: '#991b1b',
      bgB: '#dc2626',
      accent: '#facc15',
      badge: 'নং ১ পছন্দ',
      headline: 'বসুন্ধরা গোল্ডেন সিমেন্ট',
      sub: 'মজবুত ঢাকার ভিত্তি · শতভাগ খাঁটি ক্লিংকার',
      tag: 'সারা বাংলাদেশে ডিলার নিয়োগ চলছে',
    },
    {
      bgA: '#0369a1',
      bgB: '#0ea5e9',
      accent: '#fef08a',
      badge: 'গ্রামীণফোন ৫জি',
      headline: 'চলো বহুদূর — ১০০ জিবি ৯৯৳',
      sub: 'দেশের সবচেয়ে দ্রুতগতির নেটওয়ার্ক এখন ঢাকায়',
      tag: 'মাইজিপি অ্যাপে আজই অ্যাক্টিভেট করুন',
    },
    {
      bgA: '#14532d',
      bgB: '#16a34a',
      accent: '#fde047',
      badge: '১০০% আসল স্বাদ',
      headline: 'ইস্পাহানি মির্জাপুর ও প্রাণ জুস',
      sub: 'প্রতি চুমুকে সিলেটের বাগানের সতেজ আমেজ',
      tag: 'সকল খোলা মুদি দোকানে পাওয়া যাচ্ছে',
    },
    {
      bgA: '#1e1b4b',
      bgB: '#3730a3',
      accent: '#38bdf8',
      badge: 'ভর্তি চলছে',
      headline: 'উদ্ভাস ও উন্মেষ কোচিং',
      sub: 'বুয়েট · ঢাকা মেডিকেল · ঢাবি ক-ইউনিট ২০২৬',
      tag: 'ফার্মগেট · সায়েন্স ল্যাব · মিরপুর শাখা',
    },
    {
      bgA: '#0f172a',
      bgB: '#1e293b',
      accent: '#f59e0b',
      badge: 'দেশীয় গর্ব',
      headline: 'ওয়ালটন স্মার্ট টিভি ও ফ্রিজ',
      sub: 'ঈদ ধামাকা অফার · জিতে নিন লাখ টাকার ক্যাশ ভাউচার!',
      tag: 'ওয়ালটন প্লাজা — এলিফ্যান্ট রোড ও নিউ মার্কেট',
    },
    {
      bgA: '#be185d',
      bgB: '#db2777',
      accent: '#fde047',
      badge: 'বিকাশ আছে!',
      headline: 'পেমেন্ট করলেই ২০% ক্যাশব্যাক',
      sub: 'শপিং · খাবার · রিকশা ভাড়া সবকিছু এখন মুহূর্তে',
      tag: 'ডায়াল *২৪৭# অথবা বিকাশ অ্যাপ',
    },
  ];
  const billboards = billboardDefs.map((b) => {
    const can = document.createElement('canvas');
    can.width = 512;
    can.height = 256;
    const ctx = can.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, b.bgA);
    grad.addColorStop(1, b.bgB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Decorative diagonal accent stripe
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(320, 0);
    ctx.lineTo(512, 0);
    ctx.lineTo(512, 256);
    ctx.lineTo(220, 256);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = b.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 240);

    // Corner badge
    ctx.fillStyle = b.accent;
    ctx.fillRect(22, 22, 168, 38);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.badge, 106, 48);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    let bHeadPx = 35;
    ctx.font = `bold ${bHeadPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (bHeadPx > 22 && ctx.measureText(b.headline).width > 456) {
      bHeadPx -= 1;
      ctx.font = `bold ${bHeadPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(b.headline, 256, 118, 456);

    ctx.fillStyle = '#fef08a';
    let bSubPx = 21;
    ctx.font = `bold ${bSubPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (bSubPx > 14 && ctx.measureText(b.sub).width > 460) {
      bSubPx -= 1;
      ctx.font = `bold ${bSubPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(b.sub, 256, 168, 460);

    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.fillRect(28, 194, 456, 36);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 17px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(b.tag, 256, 218, 440);

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // 31. LAMP-POST & METRO PILLAR VERTICAL FESTOONS (192x384)
  const vBannerDefs = [
    { bg: '#dc2626', accent: '#facc15', t1: 'ভর্তি চলছে', t2: 'সায়েন্স ল্যাব', t3: 'ফ্রি ক্লাস' },
    { bg: '#047857', accent: '#fef08a', t1: 'সবুজ ঢাকা', t2: 'গাছ লাগান', t3: 'পরিবেশ বাঁচান' },
    { bg: '#1d4ed8', accent: '#ffffff', t1: 'ফাইবার নেট', t2: '৫০০ টাকায়', t3: 'আনলিমিটেড' },
    { bg: '#9a3412', accent: '#fde047', t1: 'ঈদ সেল', t2: 'নিউ মার্কেট', t3: '৫০% ছাড়' },
  ];
  const verticalBanners = vBannerDefs.map((vb) => {
    const can = document.createElement('canvas');
    can.width = 192;
    can.height = 384;
    const ctx = can.getContext('2d')!;
    ctx.fillStyle = vb.bg;
    ctx.fillRect(0, 0, 192, 384);
    ctx.strokeStyle = vb.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 176, 368);
    ctx.fillStyle = vb.accent;
    ctx.font = 'bold 28px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(vb.t1, 96, 108, 162);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
    ctx.fillText(vb.t2, 96, 196, 162);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
    ctx.fillText(vb.t3, 96, 282, 162);
    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // 32. OPEN SHOP SIGNBOARDS (768x160 crisp 4.8:1 aspect ratio, zero badge overlap or text clipping)
  const openShopDefs = [
    { bg: '#065f46', bar: '#22c55e', title: 'লাজ ফার্মা ও মেডিসিন কর্নার', sub: 'খোলা • ২৪ ঘণ্টা ওষুধ ও ফার্স্ট এইড' },
    { bg: '#7c2d12', bar: '#f59e0b', title: 'মায়ের দোয়া মুদি ও কনফেকশনারি', sub: 'খোলা • চাল ডাল বিস্কুট কোল্ড ড্রিঙ্কস' },
    { bg: '#0f172a', bar: '#ec4899', title: 'ডিজিটাল মোবাইল ও বিকাশ পয়েন্ট', sub: 'খোলা • রিচার্জ • বিকাশ • নগদ ক্যাশ আউট' },
    { bg: '#881337', bar: '#facc15', title: 'হাজী হোটেল ও স্পেশাল চা-পরোটা', sub: 'খোলা • গরম পরোটা · মালাই চা · সিঙ্গারা' },
  ];
  const openShopSigns = openShopDefs.map((os) => {
    const can = document.createElement('canvas');
    can.width = 768;
    can.height = 160;
    const ctx = can.getContext('2d')!;
    ctx.fillStyle = os.bg;
    ctx.fillRect(0, 0, 768, 160);

    // Top & outer frame border
    ctx.fillStyle = os.bar;
    ctx.fillRect(0, 0, 768, 14);
    ctx.strokeStyle = os.bar;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 760, 152);

    // Left "OPEN" status badge cleanly separated from shop title
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(18, 26, 128, 48);
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 26, 128, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('খোলা দোকান', 82, 51, 118);

    // Auto-fitted main shop name safely inside right column (x = 162..748)
    ctx.fillStyle = '#ffffff';
    let titlePx = 36;
    ctx.font = `bold ${titlePx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (titlePx > 22 && ctx.measureText(os.title).width > 570) {
      titlePx -= 1;
      ctx.font = `bold ${titlePx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(os.title, 456, 54, 570);

    // Subtle divider bar
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(24, 92, 720, 2);

    // Corner mounting bolt heads + subtle sun-weathering gradient for physical realism
    ctx.fillStyle = '#cbd5e1';
    [
      [14, 18],
      [754, 18],
      [14, 142],
      [754, 142],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bottom subtitle banner
    ctx.fillStyle = '#fef08a';
    let subPx = 23;
    ctx.font = `bold ${subPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (subPx > 16 && ctx.measureText(os.sub).width > 712) {
      subPx -= 1;
      ctx.font = `bold ${subPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(os.sub, 384, 124, 712);

    const wGrad = ctx.createLinearGradient(0, 0, 0, 160);
    wGrad.addColorStop(0, 'rgba(255,255,255,0.06)');
    wGrad.addColorStop(0.65, 'rgba(0,0,0,0)');
    wGrad.addColorStop(1, 'rgba(15,12,8,0.16)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, 0, 768, 160);

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // 32B. OPEN SHOP REALISTIC STOCKED INTERIOR WALL BACKDROPS (512x256)
  const openShopInteriorDefs = [
    { kind: 'pharmacy', wall: '#eef4f7', lowerWall: '#cbd5e1', accent: '#059669' },
    { kind: 'mudi', wall: '#f5ebd6', lowerWall: '#d6c3a5', accent: '#d97706' },
    { kind: 'recharge', wall: '#eff6ff', lowerWall: '#cbd5e1', accent: '#db2777' },
    { kind: 'hotel', wall: '#f8f5ee', lowerWall: '#e2d9c8', accent: '#b91c1c' },
  ];
  const openShopInteriors = openShopInteriorDefs.map((def) => {
    const can = document.createElement('canvas');
    can.width = 512;
    can.height = 256;
    const ctx = can.getContext('2d')!;

    // Upper painted wall + lower tiled wainscot dado
    ctx.fillStyle = def.wall;
    ctx.fillRect(0, 0, 512, 180);
    ctx.fillStyle = def.lowerWall;
    ctx.fillRect(0, 180, 512, 76);

    // Subtle ceramic tile grid on lower wall (stronger on tea-hotel)
    ctx.strokeStyle = def.kind === 'hotel' ? 'rgba(71, 85, 105, 0.28)' : 'rgba(15, 23, 42, 0.1)';
    ctx.lineWidth = 1;
    const tileStartY = def.kind === 'hotel' ? 60 : 180;
    for (let ty = tileStartY; ty < 256; ty += 16) {
      ctx.beginPath();
      ctx.moveTo(0, ty);
      ctx.lineTo(512, ty);
      ctx.stroke();
    }
    for (let tx = 0; tx < 512; tx += 24) {
      ctx.beginPath();
      ctx.moveTo(tx, tileStartY);
      ctx.lineTo(tx, 256);
      ctx.stroke();
    }

    // Wall-mounted Round Dhaka Clock top-right
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(466, 36, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(466, 36);
    ctx.lineTo(466, 24);
    ctx.moveTo(466, 36);
    ctx.lineTo(476, 39);
    ctx.stroke();

    if (def.kind === 'pharmacy') {
      // Neat green & white wooden medicine shelf compartments packed with strips & syrup bottles
      ctx.fillStyle = '#065f46';
      ctx.fillRect(24, 22, 396, 152);
      ctx.fillStyle = '#f8fafc';
      for (let r = 0; r < 4; r++) {
        const sy = 30 + r * 36;
        ctx.fillRect(32, sy, 380, 28);
        for (let c = 0; c < 15; c++) {
          const bx = 38 + c * 25;
          const colors = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#0d9488'];
          ctx.fillStyle = colors[(r * 3 + c) % colors.length];
          ctx.fillRect(bx, sy + 5, 18, 20);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(bx + 3, sy + 8, 12, 5);
        }
        ctx.fillStyle = '#f8fafc';
      }
      // Red Cross medical certificate poster
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(436, 72, 60, 74);
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 2;
      ctx.strokeRect(436, 72, 60, 74);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(462, 86, 8, 24);
      ctx.fillRect(454, 94, 24, 8);
    } else if (def.kind === 'mudi') {
      // Packed grocery wooden shelves: oil bottles, biscuit jars, soft drinks & soap boxes
      ctx.fillStyle = '#78350f';
      ctx.fillRect(20, 20, 405, 158);
      for (let r = 0; r < 4; r++) {
        const sy = 28 + r * 38;
        ctx.fillStyle = '#292524';
        ctx.fillRect(26, sy, 392, 30);
        for (let c = 0; c < 14; c++) {
          const px = 32 + c * 27;
          const jarCols = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#f97316', '#ec4899'];
          ctx.fillStyle = jarCols[(r + c * 2) % jarCols.length];
          ctx.fillRect(px, sy + 4, 20, 24);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 2, sy + 10, 16, 7);
        }
      }
      // Wall calendar ("বৈশাখ ১৪৩৩")
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(442, 74, 52, 74);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(442, 74, 52, 22);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(448, 104, 40, 36);
    } else if (def.kind === 'recharge') {
      // Magenta & Navy Telecom / bKash / Nagad rate chart + phone accessories pegboard
      ctx.fillStyle = '#e2136e';
      ctx.fillRect(26, 22, 188, 148);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(30, 26, 180, 140);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('bKash · বিকাশ', 120, 62);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
      ctx.fillText('সেন্ড মানি • ক্যাশ আউট', 120, 96);
      ctx.fillText('মোবাইল রিচার্জ · নগদ', 120, 126);

      // Accessory pegboard & phone boxes
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(228, 22, 198, 148);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const cols = ['#38bdf8', '#facc15', '#ec4899', '#22c55e', '#f8fafc', '#fb923c'];
          ctx.fillStyle = cols[(r + c) % cols.length];
          ctx.fillRect(240 + c * 30, 34 + r * 44, 22, 34);
        }
      }
    } else {
      // Tea Hotel & Paratha Kitchen tiled wall + Blackboard Menu + Framed Scenery
      ctx.fillStyle = '#14532d';
      ctx.fillRect(26, 22, 232, 120);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 24, 228, 116);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('আজকের মেনু · গরম নাস্তা', 142, 54);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Hind Siliguri", sans-serif';
      ctx.fillText('স্পেশাল মালাই চা — ২০৳', 142, 86);
      ctx.fillText('পরোটা · ডিম · সিঙ্গারা — ২৫৳', 142, 116);

      // Steel hanging cup rack + wall shelf
      ctx.fillStyle = '#475569';
      ctx.fillRect(276, 36, 150, 14);
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(284 + k * 23, 56, 16, 18);
      }
      ctx.fillStyle = '#92400e';
      ctx.fillRect(276, 94, 150, 12);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(290, 74, 34, 20);
      ctx.fillRect(344, 70, 40, 24);
    }

    // Subtle upper shadow under ceiling soffit
    const topShad = ctx.createLinearGradient(0, 0, 0, 48);
    topShad.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
    topShad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = topShad;
    ctx.fillRect(0, 0, 512, 48);

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // 32C. PROJECTING SIDE BLADE SIGNS FOR OPEN SHOPS (256x512 crisp 1:2 vertical)
  const openShopBladeDefs = [
    { bg: '#065f46', accent: '#4ade80', t1: 'খোলা', t2: 'ফার্মেসি', t3: '২৪ ঘণ্টা' },
    { bg: '#92400e', accent: '#facc15', t1: 'মায়ের দোয়া', t2: 'মুদি স্টোর', t3: 'খোলা আছে' },
    { bg: '#be185d', accent: '#fbcfe8', t1: 'বিকাশ', t2: 'নগদ · ফ্লেক্সি', t3: 'ক্যাশ আউট' },
    { bg: '#991b1b', accent: '#fde047', t1: 'হাজী হোটেল', t2: 'মালাই চা', t3: 'গরম পরোটা' },
  ];
  const openShopBladeSigns = openShopBladeDefs.map((bd) => {
    const can = document.createElement('canvas');
    can.width = 256;
    can.height = 512;
    const ctx = can.getContext('2d')!;
    ctx.fillStyle = bd.bg;
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = bd.accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 492);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = bd.accent;
    ctx.font = 'bold 42px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(bd.t1, 128, 124, 214);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(bd.t2, 128, 256, 214);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 34px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(bd.t3, 128, 388, 214);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // 32D. CHECKERED DHAKA TERRAZZO / MOSAIC SHOP FLOOR TILES (256x256)
  const ftCan = document.createElement('canvas');
  ftCan.width = 256;
  ftCan.height = 256;
  const ftCtx = ftCan.getContext('2d')!;
  const tileN = 4;
  const tileSz = 256 / tileN;
  for (let r = 0; r < tileN; r++) {
    for (let c = 0; c < tileN; c++) {
      ftCtx.fillStyle = (r + c) % 2 === 0 ? '#d8d4c8' : '#b8b2a4';
      ftCtx.fillRect(c * tileSz, r * tileSz, tileSz, tileSz);
      ftCtx.strokeStyle = 'rgba(71, 85, 105, 0.32)';
      ftCtx.lineWidth = 2;
      ftCtx.strokeRect(c * tileSz, r * tileSz, tileSz, tileSz);
    }
  }
  // Subtle terrazzo speckles & foot traffic grime
  for (let i = 0; i < 160; i++) {
    ftCtx.fillStyle = i % 2 === 0 ? 'rgba(60,55,48,0.16)' : 'rgba(255,255,255,0.18)';
    ftCtx.fillRect((i * 73) % 254, (i * 137) % 254, 3, 3);
  }
  const shopFloorTiles = finalizeColorTexture(ftCan, maxAnisotropy, 3, 2);
  allTextures.push(shopFloorTiles);

  // 33. DHAKA ELECTION POSTERS ("নির্বাচনী পোস্টার ও মার্কা") (256x384)
  const drawCandidateSilhouette = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    coatColor: string,
    hasGlasses: boolean,
    hasTupi: boolean
  ) => {
    // Shoulders & Panjabi / Mujib Coat
    ctx.fillStyle = coatColor;
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy + 72);
    ctx.quadraticCurveTo(cx - 50, cy + 16, cx, cy + 12);
    ctx.quadraticCurveTo(cx + 50, cy + 16, cx + 56, cy + 72);
    ctx.closePath();
    ctx.fill();
    // White inner collar
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 12);
    ctx.lineTo(cx, cy + 44);
    ctx.lineTo(cx + 14, cy + 12);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.fillStyle = '#d4d4d8';
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Hair or Tupi
    if (hasTupi) {
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 24, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(cx, cy - 20, 24, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    if (hasGlasses) {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(cx - 16, cy - 20, 12, 8);
      ctx.strokeRect(cx + 4, cy - 20, 12, 8);
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 16);
      ctx.lineTo(cx + 4, cy - 16);
      ctx.stroke();
    }
  };

  const electionPosterDefs = [
    {
      bg: '#f8fafc',
      border: '#09090b',
      headerBg: '#09090b',
      headerFg: '#ffffff',
      topTag: 'ওয়ার্ড নং ১৮ · সিটি নির্বাচন',
      slogan: 'আসন্ন নির্বাচনে সৎ ও যোগ্য প্রার্থী',
      name: 'হাজী মতিউর রহমান',
      symbolName: 'রিকশা মার্কা',
      cta: 'রিকশা মার্কায় আপনার মূল্যবান ভোট দিন',
      accentBg: '#18181b',
      accentFg: '#facc15',
      hasGlasses: true,
      hasTupi: true,
      drawSymbol: (ctx: CanvasRenderingContext2D, sx: number, sy: number) => {
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(sx - 18, sy + 14, 13, 0, Math.PI * 2);
        ctx.arc(sx + 20, sy + 14, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.moveTo(sx - 20, sy + 12);
        ctx.lineTo(sx - 6, sy - 16);
        ctx.lineTo(sx + 16, sy - 16);
        ctx.lineTo(sx + 18, sy + 6);
        ctx.closePath();
        ctx.fill();
      },
    },
    {
      bg: '#f1f5f9',
      border: '#111827',
      headerBg: '#111827',
      headerFg: '#fef08a',
      topTag: 'নগর উন্নয়ন জোট মনোনীত',
      slogan: 'এলাকার উন্নয়ন ও শান্তির লক্ষ্যে',
      name: 'অ্যাডভোকেট কামাল উদ্দিন',
      symbolName: 'ফুটবল মার্কা',
      cta: 'ফুটবল মার্কায় ভোট দিয়ে সেবা করার সুযোগ দিন',
      accentBg: '#0f172a',
      accentFg: '#ffffff',
      hasGlasses: false,
      hasTupi: false,
      drawSymbol: (ctx: CanvasRenderingContext2D, sx: number, sy: number) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(sx, sy + 2, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(sx, sy + 2, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx, sy - 7);
        ctx.lineTo(sx, sy - 24);
        ctx.moveTo(sx - 8, sy + 6);
        ctx.lineTo(sx - 22, sy + 14);
        ctx.moveTo(sx + 8, sy + 6);
        ctx.lineTo(sx + 22, sy + 14);
        ctx.stroke();
      },
    },
    {
      bg: '#064e3b',
      border: '#ef4444',
      headerBg: '#dc2626',
      headerFg: '#ffffff',
      topTag: 'বাংলাদেশ নির্বাচন কমিশন · প্রচারণা',
      slogan: 'আমার ভোট আমি দেবো, দেখে শুনে বুঝে দেবো',
      name: 'সচেতন নাগরিক সমাজ',
      symbolName: 'ব্যালট বক্স',
      cta: 'সকাল ৮টা – বিকাল ৪টা · ভোট কেন্দ্রে আসুন',
      accentBg: '#facc15',
      accentFg: '#0f172a',
      hasGlasses: true,
      hasTupi: false,
      drawSymbol: (ctx: CanvasRenderingContext2D, sx: number, sy: number) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(sx - 24, sy - 8, 48, 34);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeRect(sx - 24, sy - 8, 48, 34);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sx - 12, sy - 4, 24, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx - 8, sy - 26, 16, 22);
      },
    },
    {
      bg: '#fffbeb',
      border: '#09090b',
      headerBg: '#b91c1c',
      headerFg: '#fef08a',
      topTag: 'তারুণ্যের প্রথম ভোট · ঢাকা-৭',
      slogan: 'দুর্নীতিমুক্ত স্মার্ট ও পরিচ্ছন্ন নগর গড়তে',
      name: 'ইঞ্জি. তানভীর আহমেদ',
      symbolName: 'ছাতা মার্কা',
      cta: 'ছাতা মার্কায় সিল মেরে জয়যুক্ত করুন',
      accentBg: '#18181b',
      accentFg: '#fef08a',
      hasGlasses: true,
      hasTupi: false,
      drawSymbol: (ctx: CanvasRenderingContext2D, sx: number, sy: number) => {
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(sx, sy + 2, 28, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 26);
        ctx.lineTo(sx, sy + 24);
        ctx.arc(sx - 6, sy + 24, 6, 0, Math.PI);
        ctx.stroke();
      },
    },
  ];

  const electionPosters = electionPosterDefs.map((ep, idx) => {
    const can = document.createElement('canvas');
    can.width = 256;
    can.height = 384;
    const ctx = can.getContext('2d')!;
    ctx.fillStyle = ep.bg;
    ctx.fillRect(0, 0, 256, 384);

    // Classic thick halftone poster border
    ctx.strokeStyle = ep.border;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 244, 372);

    // Header band
    ctx.fillStyle = ep.headerBg;
    ctx.fillRect(14, 14, 228, 36);
    ctx.fillStyle = ep.headerFg;
    ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ep.topTag, 128, 38);

    // Slogan
    ctx.fillStyle = idx === 2 ? '#fef08a' : '#1e293b';
    ctx.font = 'bold 14px "Hind Siliguri", sans-serif';
    ctx.fillText(ep.slogan, 128, 69);

    // Left: Candidate portrait frame, Right: Election Symbol box
    ctx.fillStyle = idx === 2 ? '#ecfdf5' : '#e2e8f0';
    ctx.fillRect(18, 82, 114, 134);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 82, 114, 134);
    drawCandidateSilhouette(
      ctx,
      75,
      144,
      idx % 2 === 0 ? '#18181b' : '#334155',
      ep.hasGlasses,
      ep.hasTupi
    );

    // Right: Election Symbol Frame
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(138, 82, 100, 134);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 3;
    ctx.strokeRect(138, 82, 100, 134);
    ep.drawSymbol(ctx, 188, 132);
    ctx.fillStyle = '#09090b';
    ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
    ctx.fillText(ep.symbolName, 188, 202);

    // Candidate Name
    ctx.fillStyle = idx === 2 ? '#ffffff' : '#09090b';
    ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
    ctx.fillText(ep.name, 128, 252);

    // Big Vote CTA Bar
    ctx.fillStyle = ep.accentBg;
    ctx.fillRect(16, 272, 224, 54);
    ctx.fillStyle = ep.accentFg;
    ctx.font = 'bold 15px "Hind Siliguri", sans-serif';
    ctx.fillText(ep.cta, 128, 305);

    ctx.fillStyle = idx === 2 ? '#fde68a' : '#475569';
    ctx.font = 'bold 13px "Hind Siliguri", sans-serif';
    ctx.fillText('প্রচারে: এলাকাবাসী ও তরুণ সমাজ', 128, 355);

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // 34. OVERHEAD HANGING ELECTION POSTER STRING ("রশিতে ঝোলানো নির্বাচনী পোস্টার") (512x160 transparent)
  const eRopeCanvas = document.createElement('canvas');
  eRopeCanvas.width = 512;
  eRopeCanvas.height = 160;
  const eRopeCtx = eRopeCanvas.getContext('2d')!;
  eRopeCtx.clearRect(0, 0, 512, 160);
  // Black hanging twine across top
  eRopeCtx.strokeStyle = '#0f172a';
  eRopeCtx.lineWidth = 4;
  eRopeCtx.beginPath();
  eRopeCtx.moveTo(0, 12);
  eRopeCtx.quadraticCurveTo(256, 24, 512, 12);
  eRopeCtx.stroke();

  const posterCount = 7;
  for (let i = 0; i < posterCount; i++) {
    const px = 14 + i * 70;
    const py = 14 + Math.round(Math.sin((i / (posterCount - 1)) * Math.PI) * 7);
    if (i % 3 === 1) {
      // Triangular red/green election pennant
      eRopeCtx.fillStyle = i % 2 === 0 ? '#dc2626' : '#16a34a';
      eRopeCtx.beginPath();
      eRopeCtx.moveTo(px + 6, py);
      eRopeCtx.lineTo(px + 54, py);
      eRopeCtx.lineTo(px + 30, py + 76);
      eRopeCtx.closePath();
      eRopeCtx.fill();
      eRopeCtx.fillStyle = '#fef08a';
      eRopeCtx.font = 'bold 14px "Hind Siliguri", sans-serif';
      eRopeCtx.textAlign = 'center';
      eRopeCtx.fillText('ভোট', px + 30, py + 32);
    } else {
      // Hanging B&W Laminated Election Poster Card
      eRopeCtx.fillStyle = '#f8fafc';
      eRopeCtx.fillRect(px, py, 58, 96);
      eRopeCtx.strokeStyle = '#09090b';
      eRopeCtx.lineWidth = 3;
      eRopeCtx.strokeRect(px, py, 58, 96);
      eRopeCtx.fillStyle = i % 2 === 0 ? '#09090b' : '#b91c1c';
      eRopeCtx.fillRect(px + 4, py + 4, 50, 16);
      // Mini candidate face + symbol circles
      eRopeCtx.fillStyle = '#cbd5e1';
      eRopeCtx.beginPath();
      eRopeCtx.arc(px + 29, py + 40, 12, 0, Math.PI * 2);
      eRopeCtx.fill();
      eRopeCtx.fillStyle = '#18181b';
      eRopeCtx.fillRect(px + 11, py + 54, 36, 22);
      eRopeCtx.fillStyle = '#facc15';
      eRopeCtx.font = 'bold 11px "Hind Siliguri", sans-serif';
      eRopeCtx.textAlign = 'center';
      eRopeCtx.fillText('ভোট দিন', px + 29, py + 90);
    }
  }
  const electionPosterRope = finalizeColorTexture(eRopeCanvas, maxAnisotropy, 1, 1);
  allTextures.push(electionPosterRope);

  // 35. COMIC BANGLA SCOLD / GALAGALI SPEECH BUBBLES (NPCs & Drivers) (512x176 transparent)
  const buildScoldBubbleTex = (line: string, accentColor: string, tagText: string): THREE.CanvasTexture => {
    const can = document.createElement('canvas');
    can.width = 512;
    can.height = 176;
    const ctx = can.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 176);

    const bx = 18;
    const by = 14;
    const bw = 476;
    const bh = 114;
    const rad = 28;

    // Soft drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.roundRect(bx + 4, by + 6, bw, bh, rad);
    ctx.fill();

    // Comic bubble body + downward pointer triangle
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(bx + rad, by);
    ctx.lineTo(bx + bw - rad, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + rad);
    ctx.lineTo(bx + bw, by + bh - rad);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - rad, by + bh);
    ctx.lineTo(282, by + bh);
    ctx.lineTo(256, by + bh + 34);
    ctx.lineTo(230, by + bh);
    ctx.lineTo(bx + rad, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - rad);
    ctx.lineTo(bx, by + rad);
    ctx.quadraticCurveTo(bx, by, bx + rad, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top accent pill tag inside bubble
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(bx + 18, by + 12, 152, 26, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, bx + 94, by + 25);

    // Main bold Bengali scold / galagali line
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 34px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(line, 256, by + 76, bw - 34);

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  };

  const npcScoldLines: Array<[string, string, string]> = [
    ['আবে অন্ধ নাকি ব্যাটা?!', '#dc2626', 'পথচারী ক্ষিপ্ত'],
    ['চোখ কি মাথায় তুলছস?!', '#b91c1c', 'সাবধান!'],
    ['মামা মেরে দিলি রে!', '#ea580c', 'আহত পথচারী'],
    ['রাস্তা তোর বাপের নাকি?!', '#dc2626', 'মেজাজ খারাপ'],
    ['বেয়াদব কোথাকার!', '#991b1b', 'গালি দিচ্ছে'],
    ['দেখে চালা হারামজাদা!', '#dc2626', 'বড় বিপদ!'],
    ['ফুটপাত দিয়েও চালাবি নাকি?!', '#c2410c', 'পথচারী রাগান্বিত'],
    ['পা ভেঙে দিলি রে শালা!', '#b91c1c', 'চিৎকার!'],
    ['কই থিকা আইছে আবাল!', '#9f1239', 'ক্ষিপ্ত জনতা'],
    ['চশমা পরে গাড়ি চালা!', '#d97706', 'সাবধান!'],
    ['ওয়াসার গর্তে পা গেলো রে!', '#ea580c', 'রাস্তা খোঁড়াখুঁড়ি'],
    ['রাস্তায় বালু রাখসে ক্যান?!', '#d97706', 'পথচারী বিরক্ত'],
    ['খোলা ম্যানহোল! সাবধান রে!', '#b91c1c', 'বিপদজনক গর্ত'],
    ['গরম ফুচকা-টক রেডি মামা!', '#059669', 'ফুচকা ভ্যান'],
    ['ঝালমুড়ি-চানাচুর খাইয়া যান!', '#ea580c', 'চানাচুর মামা'],
    ['গরম সিঙ্গারা-পেঁয়াজু নামসে!', '#d97706', 'ভাজাপোড়া গাড়ি'],
    ['ধোঁয়া ওঠা স্পেশাল চা!', '#0284c7', 'কেতলি চা-ওয়ালা'],
  ];

  const vehicleScoldLines: Array<[string, string, string]> = [
    ['ওই শালা ব্রেক ধর!', '#dc2626', 'ড্রাইভার ক্ষিপ্ত'],
    ['ওই খালি সাইড দে!', '#ea580c', 'জ্যাম অ্যালার্ট'],
    ['গাড়ি কিনেছিস না চুরি?!', '#b91c1c', 'ধাক্কা!'],
    ['লাইসেন্স কে দিছে তোরে?!', '#991b1b', 'ড্রাইভারের গালি'],
    ['পেছন থেকে মারলি ক্যান?!', '#dc2626', 'সংঘর্ষ!'],
    ['রাস্তা আটকায় ক্যান গাধা!', '#d97706', 'হর্ন বাজাচ্ছে'],
    ['বেল বাজায়া মাথা খাইলো!', '#c2410c', 'বেল শকওয়েভ'],
    ['ধাক্কা মারিস ক্যান ওস্তাদ?!', '#b91c1c', 'মেজাজ গরম'],
    ['ওই রাস্তায় গর্ত! ব্রেক ধর!', '#ea580c', 'ড্রাইভার সতর্ক'],
    ['ইট-বালুর স্তূপে গাড়ি আটকায়!', '#d97706', 'রাস্তার বাধা'],
    ['ওয়াসা আবার রাস্তা খুঁড়ছে!', '#b91c1c', 'ড্রাইভার ক্ষিপ্ত'],
  ];

  const npcScoldBubbles = npcScoldLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );
  const vehicleScoldBubbles = vehicleScoldLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );

  const chainSnatchLines: Array<[string, string, string]> = [
    ['বাঁচাও! আমার চেইন নিয়ে গেলো!', '#dc2626', '🚨 ছিনতাই!'],
    ['ধর ধর! চোর চোর! পালাচ্ছে!', '#b91c1c', '🏃 জনতার ধাওয়া'],
    ['ওই খালি চেইন দে! ধর ওরে!', '#ea580c', '🏃 তাড়া করছে'],
    ['সর সামনে থেইকা! পালা!', '#1e293b', '🥷 ছিনতাইকারী'],
    ['সাবাশ মামা! চোর ধরা পড়ছে!', '#15803d', '🏆 জনতার আনন্দ'],
  ];
  const chainSnatchBubbles = chainSnatchLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );

  // 35b. DHAKA STREET PROTEST / ANDOLON BILLBOARD PLACARDS, FLAGS & SLOGAN BUBBLES
  const protestPlacardDefs = [
    {
      bgA: '#991b1b',
      bgB: '#dc2626',
      border: '#facc15',
      tagBg: '#14532d',
      tag: 'রাজপথ মিছিল',
      line1: 'জয় বাংলা!',
      line2: 'জয় বাংলা স্লোগান',
    },
    {
      bgA: '#f8fafc',
      bgB: '#e2e8f0',
      border: '#dc2626',
      tagBg: '#dc2626',
      tag: 'জনতার স্লোগান',
      line1: 'শেখ হাসিনা আসবে!',
      line2: 'মিছিলে রাজপথ মুখরিত',
    },
    {
      bgA: '#b91c1c',
      bgB: '#7f1d1d',
      border: '#fde047',
      tagBg: '#facc15',
      tag: 'গণমিছিল · ঢাকা',
      line1: 'জয় বাংলা!',
      line2: 'শেখ হাসিনা আসবে!',
    },
    {
      bgA: '#064e3b',
      bgB: '#047857',
      border: '#ef4444',
      tagBg: '#dc2626',
      tag: '৫০+ জনতা',
      line1: 'শেখ হাসিনা আসবে!',
      line2: 'জয় বাংলা · রাজপথে',
    },
    {
      bgA: '#fef08a',
      bgB: '#fde047',
      border: '#991b1b',
      tagBg: '#1e293b',
      tag: 'বাংলার জনতা',
      line1: 'জয় বাংলা!',
      line2: 'শেখ হাসিনা আসবেই!',
    },
    {
      bgA: '#1e293b',
      bgB: '#0f172a',
      border: '#22c55e',
      tagBg: '#dc2626',
      tag: 'বিশাল গণমিছিল',
      line1: 'শেখ হাসিনা আসবে!',
      line2: 'রাজপথে জয় বাংলা!',
    },
  ];
  const protestPlacards = protestPlacardDefs.map((pp, idx) => {
    const can = document.createElement('canvas');
    can.width = 256;
    can.height = 176;
    const ctx = can.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 256, 176);
    grad.addColorStop(0, pp.bgA);
    grad.addColorStop(1, pp.bgB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 176);

    // Subtle fabric/cardboard fiber grain
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let y = 0; y < 176; y += 6) {
      ctx.fillRect(0, y, 256, 2);
    }

    ctx.strokeStyle = pp.border;
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, 246, 166);

    ctx.fillStyle = pp.tagBg;
    ctx.fillRect(24, 16, 208, 30);
    ctx.fillStyle = idx === 2 ? '#0f172a' : '#ffffff';
    ctx.font = 'bold 16px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pp.tag, 128, 32, 196);

    const lightBg = idx === 1 || idx === 4;
    ctx.fillStyle = lightBg ? '#991b1b' : '#ffffff';
    let px1 = 30;
    ctx.font = `900 ${px1}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (px1 > 18 && ctx.measureText(pp.line1).width > 224) {
      px1 -= 1;
      ctx.font = `900 ${px1}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(pp.line1, 128, 86, 224);

    ctx.fillStyle = lightBg ? '#0f172a' : '#fde047';
    let px2 = 21;
    ctx.font = `bold ${px2}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (px2 > 14 && ctx.measureText(pp.line2).width > 226) {
      px2 -= 1;
      ctx.font = `bold ${px2}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(pp.line2, 128, 134, 226);

    // Wooden stick tack nails bottom center
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(128, 162, 3.5, 0, Math.PI * 2);
    ctx.fill();

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // Wide Handheld Protest Front Cloth Banner (512x128)
  const pbCan = document.createElement('canvas');
  pbCan.width = 512;
  pbCan.height = 128;
  const pbCtx = pbCan.getContext('2d')!;
  const pbGrad = pbCtx.createLinearGradient(0, 0, 512, 0);
  pbGrad.addColorStop(0, '#7f1d1d');
  pbGrad.addColorStop(0.5, '#dc2626');
  pbGrad.addColorStop(1, '#14532d');
  pbCtx.fillStyle = pbGrad;
  pbCtx.fillRect(0, 0, 512, 128);

  // Subtle cloth fold creases across banner
  for (let cx = 36; cx < 490; cx += 64) {
    pbCtx.fillStyle = 'rgba(0,0,0,0.09)';
    pbCtx.fillRect(cx, 0, 12, 128);
  }
  pbCtx.strokeStyle = '#facc15';
  pbCtx.lineWidth = 6;
  pbCtx.strokeRect(5, 5, 502, 118);

  pbCtx.fillStyle = '#fef08a';
  pbCtx.font = 'bold 18px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  pbCtx.textAlign = 'center';
  pbCtx.textBaseline = 'middle';
  pbCtx.fillText('✊ রাজপথের বিশাল আন্দোলন ও গণমিছিল · ঢাকা ✊', 256, 28, 476);

  pbCtx.fillStyle = '#ffffff';
  pbCtx.font = '900 32px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  pbCtx.fillText('জয় বাংলা! · শেখ হাসিনা আসবে!', 256, 72, 480);

  pbCtx.fillStyle = '#bbf7d0';
  pbCtx.font = 'bold 16px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  pbCtx.fillText('৫০+ জনতার বিক্ষোভ মিছিল — সাবধানে পাশ কাটিয়ে চলুন', 256, 106, 476);

  const protestBanner = finalizeColorTexture(pbCan, maxAnisotropy, 1, 1);
  allTextures.push(protestBanner);

  // Waving Protest Hand Flag (Red-Green Bangladeshi/Rally cloth flag, 256x160)
  const pfCan = document.createElement('canvas');
  pfCan.width = 256;
  pfCan.height = 160;
  const pfCtx = pfCan.getContext('2d')!;
  pfCtx.fillStyle = '#046a38';
  pfCtx.fillRect(0, 0, 256, 160);
  pfCtx.fillStyle = '#da291c';
  pfCtx.beginPath();
  pfCtx.arc(116, 80, 48, 0, Math.PI * 2);
  pfCtx.fill();
  pfCtx.strokeStyle = '#facc15';
  pfCtx.lineWidth = 5;
  pfCtx.strokeRect(3, 3, 250, 154);
  // Subtle fabric wave shading
  const pfShad = pfCtx.createLinearGradient(0, 0, 256, 0);
  pfShad.addColorStop(0, 'rgba(0,0,0,0.12)');
  pfShad.addColorStop(0.35, 'rgba(255,255,255,0.08)');
  pfShad.addColorStop(0.7, 'rgba(0,0,0,0.12)');
  pfShad.addColorStop(1, 'rgba(255,255,255,0.04)');
  pfCtx.fillStyle = pfShad;
  pfCtx.fillRect(0, 0, 256, 160);
  const protestFlag = finalizeColorTexture(pfCan, maxAnisotropy, 1, 1);
  allTextures.push(protestFlag);

  const protestBubbleLines: Array<[string, string, string]> = [
    ['জয় বাংলা! জয় বাংলা!', '#dc2626', '📢 নৌকা / আ.লীগ'],
    ['শেখ হাসিনা আসবে!', '#b91c1c', '✊ স্লোগান চলছে'],
    ['শেখ হাসিনা আসবে — ইনশাআল্লাহ!', '#15803d', '📢 রাজপথ উত্তাল'],
    ['এগিয়ে চলো! জয় বাংলা!', '#1d4ed8', '📢 হ্যান্ড মাইক'],
  ];
  const protestBubbles = protestBubbleLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );

  // 35c. RIVAL FACTION (বিএনপি / বিরোধী মিছিল: "শেখ হাসিনা আসবে না!") PLACARDS, BANNER, FLAG & CLASH BUBBLES
  const protestPlacardBDefs = [
    {
      bgA: '#1e3a8a',
      bgB: '#1d4ed8',
      border: '#facc15',
      tagBg: '#facc15',
      tag: 'বিএনপি · গণমিছিল',
      line1: 'শেখ হাসিনা আসবে না!',
      line2: 'রাজপথ ছাড়বো না!',
    },
    {
      bgA: '#f8fafc',
      bgB: '#dbeafe',
      border: '#1e40af',
      tagBg: '#1e3a8a',
      tag: 'পাল্টা স্লোগান',
      line1: 'শেখ হাসিনা আসবে না!',
      line2: 'বিএনপি · জিন্দাবাদ',
    },
    {
      bgA: '#312e81',
      bgB: '#1e1b4b',
      border: '#38bdf8',
      tagBg: '#dc2626',
      tag: 'প্রতিবাদ সমাবেশ',
      line1: 'আসবে না! আসবে না!',
      line2: 'শেখ হাসিনা আসবে না!',
    },
    {
      bgA: '#fef08a',
      bgB: '#fde047',
      border: '#1e3a8a',
      tagBg: '#1e3a8a',
      tag: 'ধানের শীষ · ঢাকা',
      line1: 'শেখ হাসিনা আসবে না!',
      line2: 'জনতার রাজপথ · ঐক্য',
    },
  ];
  const protestPlacardsB = protestPlacardBDefs.map((pp, idx) => {
    const can = document.createElement('canvas');
    can.width = 256;
    can.height = 176;
    const ctx = can.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 256, 176);
    grad.addColorStop(0, pp.bgA);
    grad.addColorStop(1, pp.bgB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 176);

    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let y = 0; y < 176; y += 6) {
      ctx.fillRect(0, y, 256, 2);
    }

    ctx.strokeStyle = pp.border;
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, 246, 166);

    ctx.fillStyle = pp.tagBg;
    ctx.fillRect(24, 16, 208, 30);
    ctx.fillStyle = idx === 0 ? '#0f172a' : '#ffffff';
    ctx.font = 'bold 16px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pp.tag, 128, 32, 196);

    const lightBg = idx === 1 || idx === 3;
    ctx.fillStyle = lightBg ? '#1e3a8a' : '#ffffff';
    let px1 = 28;
    ctx.font = `900 ${px1}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (px1 > 16 && ctx.measureText(pp.line1).width > 224) {
      px1 -= 1;
      ctx.font = `900 ${px1}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(pp.line1, 128, 86, 224);

    ctx.fillStyle = lightBg ? '#0f172a' : '#facc15';
    let px2 = 21;
    ctx.font = `bold ${px2}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (px2 > 14 && ctx.measureText(pp.line2).width > 226) {
      px2 -= 1;
      ctx.font = `bold ${px2}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    ctx.fillText(pp.line2, 128, 134, 226);

    const tex = finalizeColorTexture(can, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  });

  // Rival Handheld Cloth Banner (512x128)
  const pbBCan = document.createElement('canvas');
  pbBCan.width = 512;
  pbBCan.height = 128;
  const pbBCtx = pbBCan.getContext('2d')!;
  const pbBGrad = pbBCtx.createLinearGradient(0, 0, 512, 0);
  pbBGrad.addColorStop(0, '#0f172a');
  pbBGrad.addColorStop(0.5, '#1d4ed8');
  pbBGrad.addColorStop(1, '#1e3a8a');
  pbBCtx.fillStyle = pbBGrad;
  pbBCtx.fillRect(0, 0, 512, 128);
  for (let cx = 36; cx < 490; cx += 64) {
    pbBCtx.fillStyle = 'rgba(0,0,0,0.09)';
    pbBCtx.fillRect(cx, 0, 12, 128);
  }
  pbBCtx.strokeStyle = '#facc15';
  pbBCtx.lineWidth = 6;
  pbBCtx.strokeRect(5, 5, 502, 118);

  pbBCtx.fillStyle = '#fde047';
  pbBCtx.font = 'bold 18px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  pbBCtx.textAlign = 'center';
  pbBCtx.textBaseline = 'middle';
  pbBCtx.fillText('✊ পাল্টা প্রতিবাদ ও গণমিছিল · বিএনপি ঢাকা ✊', 256, 28, 476);

  pbBCtx.fillStyle = '#ffffff';
  pbBCtx.font = '900 32px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  pbBCtx.fillText('শেখ হাসিনা আসবে না! আসবে না!', 256, 72, 480);

  pbBCtx.fillStyle = '#bae6fd';
  pbBCtx.font = 'bold 16px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  pbBCtx.fillText('রাজপথে দুই দলের মুখোমুখি অবস্থান — সতর্ক থাকুন!', 256, 106, 476);

  const protestBannerB = finalizeColorTexture(pbBCan, maxAnisotropy, 1, 1);
  allTextures.push(protestBannerB);

  // Rival Party Flag (Blue-Yellow-White Tri-band Rally Flag, 256x160)
  const pfBCan = document.createElement('canvas');
  pfBCan.width = 256;
  pfBCan.height = 160;
  const pfBCtx = pfBCan.getContext('2d')!;
  pfBCtx.fillStyle = '#1e3a8a';
  pfBCtx.fillRect(0, 0, 256, 80);
  pfBCtx.fillStyle = '#15803d';
  pfBCtx.fillRect(0, 80, 256, 80);
  pfBCtx.fillStyle = '#facc15';
  pfBCtx.beginPath();
  pfBCtx.arc(128, 80, 38, 0, Math.PI * 2);
  pfBCtx.fill();
  pfBCtx.strokeStyle = '#ffffff';
  pfBCtx.lineWidth = 5;
  pfBCtx.strokeRect(3, 3, 250, 154);
  const protestFlagB = finalizeColorTexture(pfBCan, maxAnisotropy, 1, 1);
  allTextures.push(protestFlagB);

  const protestBubbleBLines: Array<[string, string, string]> = [
    ['শেখ হাসিনা আসবে না!', '#1d4ed8', '📢 বিএনপি মিছিল'],
    ['আসবে না! আসবে না!', '#1e3a8a', '✊ পাল্টা স্লোগান'],
    ['রাজপথ ছাড়বো না!', '#0369a1', '📢 হ্যান্ড মাইক'],
    ['শেখ হাসিনা আসবে না — একদফা!', '#1e40af', '✊ মুখোমুখি মিছিল'],
  ];
  const protestBubblesB = protestBubbleBLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );

  const protestClashLines: Array<[string, string, string]> = [
    ['ধর ধর! মার শালাদের!', '#dc2626', '💥 মারামারি শুরু!'],
    ['আসবে না — হঠা ওদের!', '#1d4ed8', '⚔️ ধাওয়া-পাল্টা ধাওয়া'],
    ['শেখ হাসিনা আসবে! ধর ওদের!', '#b91c1c', '💥 দুই দলে সংঘর্ষ!'],
    ['পালা পালা! ইট মারছে রে!', '#ea580c', '🚨 রাজপথে উত্তেজনা'],
  ];
  const protestClashBubbles = protestClashLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );

  const protestChaseLines: Array<[string, string, string]> = [
    ['হামলা করসস?! ধর ওরে!', '#dc2626', '😡 ক্ষিপ্ত আন্দোলনকারী'],
    ['পালাবি কই! লাঠি দিয়ে মার!', '#b91c1c', '💥 পিছু ধাওয়া!'],
    ['রিকশা থামা — ধর শালাকে!', '#1d4ed8', '⚔️ মিছিলের ধাওয়া'],
    ['আন্দোলনে গায়ে হাত?! মার ওরে!', '#ea580c', '🚨 ধাওয়া-পাল্টা ধাওয়া'],
  ];
  const protestChaseBubbles = protestChaseLines.map(([line, accent, tag]) =>
    buildScoldBubbleTex(line, accent, tag)
  );

  // 36. U-TURN BAY ROAD MARKING DECAL (256x256 transparent)
  const uMarkCanvas = document.createElement('canvas');
  uMarkCanvas.width = 256;
  uMarkCanvas.height = 256;
  const umCtx = uMarkCanvas.getContext('2d')!;
  umCtx.clearRect(0, 0, 256, 256);

  // Yellow dashed U-turn turning zone border
  umCtx.strokeStyle = '#facc15';
  umCtx.lineWidth = 8;
  umCtx.setLineDash([18, 12]);
  umCtx.strokeRect(14, 14, 228, 228);
  umCtx.setLineDash([]);

  // Crisp White Painted Curved U-Turn Arrow
  umCtx.strokeStyle = '#f8fafc';
  umCtx.lineWidth = 22;
  umCtx.lineCap = 'round';
  umCtx.beginPath();
  umCtx.moveTo(74, 206);
  umCtx.lineTo(74, 98);
  umCtx.arc(128, 98, 54, Math.PI, 0, false);
  umCtx.lineTo(182, 186);
  umCtx.stroke();

  umCtx.fillStyle = '#f8fafc';
  umCtx.beginPath();
  umCtx.moveTo(182, 220);
  umCtx.lineTo(148, 174);
  umCtx.lineTo(216, 174);
  umCtx.closePath();
  umCtx.fill();

  const uTurnRoadMark = finalizeColorTexture(uMarkCanvas, maxAnisotropy, 1, 1);
  allTextures.push(uTurnRoadMark);

  // 37. DMP BLUE "ইউ-টার্ন / U-TURN" SIGNBOARD TEXTURE (256x256)
  const uSignCanvas = document.createElement('canvas');
  uSignCanvas.width = 256;
  uSignCanvas.height = 256;
  const usCtx = uSignCanvas.getContext('2d')!;
  usCtx.fillStyle = '#1d4ed8';
  usCtx.fillRect(0, 0, 256, 256);
  usCtx.strokeStyle = '#ffffff';
  usCtx.lineWidth = 10;
  usCtx.strokeRect(10, 10, 236, 236);

  usCtx.strokeStyle = '#ffffff';
  usCtx.lineWidth = 20;
  usCtx.lineCap = 'round';
  usCtx.beginPath();
  usCtx.moveTo(78, 165);
  usCtx.lineTo(78, 86);
  usCtx.arc(128, 86, 50, Math.PI, 0, false);
  usCtx.lineTo(178, 145);
  usCtx.stroke();

  usCtx.fillStyle = '#ffffff';
  usCtx.beginPath();
  usCtx.moveTo(178, 172);
  usCtx.lineTo(152, 134);
  usCtx.lineTo(204, 134);
  usCtx.closePath();
  usCtx.fill();

  usCtx.fillStyle = '#fef08a';
  usCtx.font = 'bold 30px "Hind Siliguri", sans-serif';
  usCtx.textAlign = 'center';
  usCtx.fillText('ইউ-টার্ন • U-TURN', 128, 224);

  const uTurnSign = finalizeColorTexture(uSignCanvas, maxAnisotropy, 1, 1);
  allTextures.push(uTurnSign);

  // 38. DHAKA METRO RAIL MRT-6 PILLAR BADGE WRAP (512x256)
  const mpCanvas = document.createElement('canvas');
  mpCanvas.width = 512;
  mpCanvas.height = 256;
  const mpCtx = mpCanvas.getContext('2d')!;
  mpCtx.fillStyle = '#064e3b';
  mpCtx.fillRect(0, 0, 512, 256);
  mpCtx.fillStyle = '#dc2626';
  mpCtx.fillRect(0, 0, 512, 34);
  mpCtx.fillRect(0, 222, 512, 34);
  mpCtx.strokeStyle = '#facc15';
  mpCtx.lineWidth = 6;
  mpCtx.strokeRect(12, 42, 488, 172);

  mpCtx.fillStyle = '#ffffff';
  mpCtx.font = 'bold 38px "Hind Siliguri", sans-serif';
  mpCtx.textAlign = 'center';
  mpCtx.fillText('ঢাকা মেট্রো-রেল · MRT-6', 256, 110);
  mpCtx.fillStyle = '#fef08a';
  mpCtx.font = 'bold 26px "Hind Siliguri", sans-serif';
  mpCtx.fillText('পিলার নং M-104 · ধীরগতিতে চলুন', 256, 168);

  const metroPillarBadge = finalizeColorTexture(mpCanvas, maxAnisotropy, 1, 1);
  allTextures.push(metroPillarBadge);

  // 39. INTERACTIVE STREET VENDOR POWER-UP KIOSK SIGNS (Chai-Break & Jhal-Muri)
  const buildKioskSign = (
    bgTop: string,
    bgBot: string,
    border: string,
    badgeBg: string,
    badgeText: string,
    title: string,
    sub: string
  ) => {
    const kCanvas = document.createElement('canvas');
    kCanvas.width = 512;
    kCanvas.height = 192;
    const kCtx = kCanvas.getContext('2d')!;
    const grad = kCtx.createLinearGradient(0, 0, 0, 192);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBot);
    kCtx.fillStyle = grad;
    kCtx.fillRect(0, 0, 512, 192);

    kCtx.strokeStyle = border;
    kCtx.lineWidth = 8;
    kCtx.strokeRect(8, 8, 496, 176);

    kCtx.fillStyle = badgeBg;
    kCtx.fillRect(24, 18, 464, 40);
    kCtx.fillStyle = '#09090b';
    kCtx.font = 'bold 22px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    kCtx.textAlign = 'center';
    kCtx.fillText(badgeText, 256, 45, 448);

    let titlePx = 40;
    kCtx.font = `bold ${titlePx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    while (titlePx > 28 && kCtx.measureText(title).width > 448) {
      titlePx -= 2;
      kCtx.font = `bold ${titlePx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
    }
    kCtx.fillStyle = '#ffffff';
    kCtx.fillText(title, 256, 108, 448);

    kCtx.fillStyle = '#fef08a';
    kCtx.font = 'bold 23px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    kCtx.fillText(sub, 256, 154, 456);

    const tex = finalizeColorTexture(kCanvas, maxAnisotropy, 1, 1);
    allTextures.push(tex);
    return tex;
  };

  const chaiBreakKioskSign = buildKioskSign(
    '#064e3b',
    '#022c22',
    '#34d399',
    '#34d399',
    '⚡ পাওয়ার-আপ স্টেশন · ইনভিন্সিবল শিল্ড',
    '☕ স্পেশাল চা-ব্রেক',
    'পাশ দিয়ে গেলেই ৬ সেকেন্ড অজেয় শিল্ড!'
  );

  const jhalMuriKioskSign = buildKioskSign(
    '#9a3412',
    '#450a0a',
    '#fb923c',
    '#facc15',
    '🔥 পাওয়ার-আপ স্টেশন · সুপার স্পিড বুস্ট',
    '🌶️ মামার ঝালমুড়ি',
    'পাশ দিয়ে গেলেই ৪.৫ সেকেন্ড রকেট গতি!'
  );

  // 40. SOFT RADIAL WARM LAMP HALO SPRITE TEXTURE (Zero-cost night streetlight glow)
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 64;
  glowCanvas.height = 64;
  const glCtx = glowCanvas.getContext('2d')!;
  const glGrad = glCtx.createRadialGradient(32, 32, 2, 32, 32, 31);
  glGrad.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
  glGrad.addColorStop(0.28, 'rgba(251, 191, 36, 0.55)');
  glGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.16)');
  glGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  glCtx.fillStyle = glGrad;
  glCtx.fillRect(0, 0, 64, 64);
  const lampGlowTex = finalizeColorTexture(glowCanvas, 1, 1, 1);
  allTextures.push(lampGlowTex);

  return {
    asphalt,
    centerAsphalt,
    asphaltBump,
    curb,
    sidewalk,
    sidewalkBump,
    rickshawArt,
    rickshawHoodVariants,
    rickshawRearArt,
    contactShadow,
    corrugatedTin,
    buildingWindows,
    dhakaShopfrontGround,
    shopSigns,
    bangladeshiPosters,
    heritageBrick,
    mosqueMosaic,
    metroLivery,
    trashTexture,
    buntingFlags,
    busBanner,
    cngWireMesh,
    cngPlate,
    cngFrontBanner,
    cngMeter,
    cngChevrons,
    cngMudflap,
    kaderFace,
    lungis,
    zebraCrossing,
    trafficSignDmp,
    wallGraffitis,
    streetAlpana,
    streetBanners,
    newMarketArchSign,
    newMarketOverbridgeBanner,
    newMarketGarmentRack,
    marketStripedAwning,
    nilkhetBooksTex,
    billboards,
    verticalBanners,
    openShopSigns,
    openShopInteriors,
    openShopBladeSigns,
    shopFloorTiles,
    electionPosters,
    electionPosterRope,
    npcScoldBubbles,
    vehicleScoldBubbles,
    chainSnatchBubbles,
    protestPlacards,
    protestBanner,
    protestFlag,
    protestBubbles,
    protestPlacardsB,
    protestBannerB,
    protestFlagB,
    protestBubblesB,
    protestClashBubbles,
    protestChaseBubbles,
    uTurnRoadMark,
    uTurnSign,
    metroPillarBadge,
    chaiBreakKioskSign,
    jhalMuriKioskSign,
    lampGlowTex,
    startElectionBanner,
    disposeAll: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
