import * as THREE from 'three';
import { ProceduralTexturePack } from './textures';
import { createContactShadowMesh } from './models';

/**
 * Cached Bengali Building Signboard Textures
 */
let cachedMarketSign: THREE.CanvasTexture | null = null;
let cachedBiryaniSign: THREE.CanvasTexture | null = null;
let cachedHospitalSign: THREE.CanvasTexture | null = null;
let cachedCoachingSign: THREE.CanvasTexture | null = null;
let cachedCollegeSign: THREE.CanvasTexture | null = null;
let cachedRooftopAdSign: THREE.CanvasTexture | null = null;
let cachedNewMarketArcadeSigns: THREE.CanvasTexture[] | null = null;
let cachedBuetSign: THREE.CanvasTexture | null = null;
let cachedGlassBankSign: THREE.CanvasTexture | null = null;
let cachedTinMarketSign: THREE.CanvasTexture | null = null;
let cachedBusCounterSign: THREE.CanvasTexture | null = null;
let cachedBoutiqueHotelSigns: THREE.CanvasTexture[] | null = null;
let cachedBladeSignPlaza: THREE.CanvasTexture | null = null;

function addBuildingSideWindows(
  group: THREE.Group,
  width: number,
  depth: number,
  yLevels: number[],
  zSlots: number[],
  winW: number,
  winH: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  acMat?: THREE.Material
): void {
  const halfX = width / 2;
  for (let yi = 0; yi < yLevels.length; yi++) {
    const wy = yLevels[yi];
    for (let zi = 0; zi < zSlots.length; zi++) {
      const wz = zSlots[zi];
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, winH + 0.16, winW + 0.16), frameMat);
        frame.position.set(side * (halfX + 0.04), wy, wz);
        group.add(frame);

        const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), glassMat);
        glass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        glass.position.set(side * (halfX + 0.1), wy, wz);
        group.add(glass);

        if (acMat && (yi + zi) % 2 === 0) {
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.62), acMat);
          ac.position.set(side * (halfX + 0.18), wy - winH * 0.42, wz + 0.65);
          group.add(ac);
        }
      }
    }
  }
}

function makeSignTex(
  bg: string,
  border: string,
  title: string,
  sub: string,
  eng: string,
  withMedicalCross = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 628, 148);

  let cx = 320;
  let maxTextW = 592;
  if (withMedicalCross) {
    cx = 362;
    maxTextW = 500;
    ctx.fillStyle = '#edeae0';
    ctx.beginPath();
    ctx.arc(64, 80, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(56, 58, 16, 44);
    ctx.fillRect(42, 72, 44, 16);
  }

  ctx.textAlign = 'center';

  ctx.fillStyle = '#f1ede4';
  let tPx = 32;
  ctx.font = `bold ${tPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
  while (tPx > 19 && ctx.measureText(title).width > maxTextW) {
    tPx -= 1;
    ctx.font = `bold ${tPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
  }
  ctx.fillText(title, cx, 56, maxTextW);

  ctx.fillStyle = '#e5cf7b';
  let sPx = 21;
  ctx.font = `bold ${sPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
  while (sPx > 14 && ctx.measureText(sub).width > maxTextW) {
    sPx -= 1;
    ctx.font = `bold ${sPx}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
  }
  ctx.fillText(sub, cx, 100, maxTextW);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText(eng, cx, 136, maxTextW);

  // Subtle sun-weathered surface gradient so signboards blend with Dhaka daylight
  const weatherGrad = ctx.createLinearGradient(0, 0, 0, 160);
  weatherGrad.addColorStop(0, 'rgba(255,255,255,0.06)');
  weatherGrad.addColorStop(0.65, 'rgba(0,0,0,0)');
  weatherGrad.addColorStop(1, 'rgba(20,16,12,0.14)');
  ctx.fillStyle = weatherGrad;
  ctx.fillRect(0, 0, 640, 160);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * SUSPENDED HANGING CONSTRUCTION WORKERS ("দড়ি ও বাঁশের ঝুলন্ত মাচায় ঝুলে কাজ করা শ্রমিক / রঙ-মিস্ত্রি")
 * Rooftop steel outrigger beams, twin taut suspension ropes dropping down the facade,
 * suspended bamboo/timber swing-stage cradle (or single bosun's seat), paint bucket,
 * and safety-harnessed Bangladeshi workers actively plastering/painting the exterior wall!
 */
function createSuspendedWorkersRig(
  textures: ProceduralTexturePack,
  seed: number,
  stageW: number,
  stageY: number,
  roofY: number,
  singleSeat = false
): THREE.Group {
  const s = Math.abs(seed);
  const rig = new THREE.Group();

  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc2b280, roughness: 0.9 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.52, metalness: 0.65 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.88 });
  const bucketMat = new THREE.MeshStandardMaterial({
    color: s % 2 === 0 ? 0x0284c7 : 0xdc2626,
    roughness: 0.5,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: [0xc68642, 0xb5743c, 0x9c6030][s % 3],
    roughness: 0.72,
  });
  const harnessMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const gamchaMat = new THREE.MeshStandardMaterial({
    color: s % 2 === 0 ? 0xdc2626 : 0xea580c,
    roughness: 0.85,
  });

  const ropeSpanX = singleSeat ? 0.36 : stageW * 0.44;
  const ropeTopY = Math.max(roofY + 0.15, stageY + 2.4);
  const ropeLen = ropeTopY - stageY;

  // Top parapet/roof cantilever outriggers & vertical suspension cables (-ropeSpanX, +ropeSpanX)
  [-ropeSpanX, ropeSpanX].forEach((rx) => {
    const outrigger = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.35), steelMat);
    outrigger.position.set(rx, ropeTopY, -0.58);
    rig.add(outrigger);

    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, ropeLen, 5), ropeMat);
    cable.position.set(rx, stageY + ropeLen / 2, 0);
    rig.add(cable);
  });

  if (singleSeat) {
    // Compact suspended bosun's plank seat ("দড়ির দোলনা সিট") + seated painter
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.36), plankMat);
    seat.position.set(0, stageY, 0);
    rig.add(seat);

    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.095, 0.22, 6), bucketMat);
    bucket.position.set(0.32, stageY + 0.14, 0.04);
    rig.add(bucket);

    const shirtMat = new THREE.MeshStandardMaterial({
      color: s % 2 === 0 ? 0x1d4ed8 : 0x15803d,
      roughness: 0.75,
    });
    const legMat = new THREE.MeshStandardMaterial({ map: textures.lungis[s % textures.lungis.length], roughness: 0.85 });

    // Seated worker facing the building wall (-Z)
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.24), legMat);
    legs.position.set(0, stageY + 0.16, -0.14);
    rig.add(legs);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.22), shirtMat);
    torso.position.set(0, stageY + 0.46, 0);
    rig.add(torso);

    const harness = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.14, 0.25), harnessMat);
    harness.position.set(0, stageY + 0.42, 0);
    rig.add(harness);

    const armWork = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.42, 5), skinMat);
    armWork.rotation.x = Math.PI / 2 - 0.35;
    armWork.position.set(0.18, stageY + 0.64, -0.2);
    rig.add(armWork);

    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 6), helmetMat);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0.18, stageY + 0.74, -0.44);
    rig.add(roller);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 6), skinMat);
    head.position.set(0, stageY + 0.82, -0.02);
    rig.add(head);

    const gamcha = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 8), gamchaMat);
    gamcha.position.set(0, stageY + 0.9, -0.02);
    rig.add(gamcha);

    return rig;
  }

  // Twin-worker suspended swing-stage bamboo/timber cradle ("ঝুলন্ত কাজের মাচা")
  const deck = new THREE.Mesh(new THREE.BoxGeometry(stageW, 0.1, 0.78), plankMat);
  deck.position.set(0, stageY, 0);
  rig.add(deck);

  // Outer & side safety guardrails
  const outerRail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, stageW, 5), steelMat);
  outerRail.rotation.z = Math.PI / 2;
  outerRail.position.set(0, stageY + 0.86, 0.36);
  rig.add(outerRail);

  const midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, stageW, 5), steelMat);
  midRail.rotation.z = Math.PI / 2;
  midRail.position.set(0, stageY + 0.46, 0.36);
  rig.add(midRail);

  [-stageW / 2 + 0.06, 0, stageW / 2 - 0.06].forEach((px) => {
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 5), steelMat);
    stanchion.position.set(px, stageY + 0.44, 0.36);
    rig.add(stanchion);
  });

  // Paint / cement mortar bucket sitting on the hanging cradle
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.25, 6), bucketMat);
  bucket.position.set(0, stageY + 0.175, -0.14);
  rig.add(bucket);

  // 1 or 2 standing construction workers inside the hanging cradle facing building (-Z)
  const workerOffsets = stageW >= 2.3 ? [-stageW * 0.27, stageW * 0.27] : [0];
  const shirtColors = [0xea580c, 0x0284c7, 0xd97706, 0x16a34a];

  workerOffsets.forEach((wx, wIdx) => {
    const shirtMat = new THREE.MeshStandardMaterial({
      color: shirtColors[(s + wIdx) % shirtColors.length],
      roughness: 0.78,
    });
    const pantMat = new THREE.MeshStandardMaterial({
      color: wIdx % 2 === 0 ? 0x334155 : 0x1e293b,
      roughness: 0.86,
    });

    [-0.09, 0.09].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.62, 5), pantMat);
      leg.position.set(wx + lx, stageY + 0.36, 0.04);
      rig.add(leg);
    });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.22), shirtMat);
    torso.position.set(wx, stageY + 0.92, 0.04);
    rig.add(torso);

    // Reflective orange vest / black safety harness strap clipped to cable
    const harness = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.16, 0.25), harnessMat);
    harness.position.set(wx, stageY + 0.88, 0.04);
    rig.add(harness);

    // Working arm reaching wall (-Z) holding trowel/roller; other arm holding rail/rope
    const workArm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.44, 5), skinMat);
    workArm.rotation.x = Math.PI / 2 - 0.3;
    workArm.position.set(wx + 0.19, stageY + 1.08, -0.18);
    rig.add(workArm);

    const grabArm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.42, 5), skinMat);
    grabArm.rotation.x = -0.55;
    grabArm.position.set(wx - 0.19, stageY + 1.04, 0.18);
    rig.add(grabArm);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 6), skinMat);
    head.position.set(wx, stageY + 1.32, 0.02);
    rig.add(head);

    if ((s + wIdx) % 2 === 0) {
      const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55),
        helmetMat
      );
      helmet.position.set(wx, stageY + 1.34, 0.02);
      rig.add(helmet);
    } else {
      const gamcha = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 8), gamchaMat);
      gamcha.position.set(wx, stageY + 1.4, 0.02);
      rig.add(gamcha);
    }
  });

  return rig;
}

export type ShopkeeperStyle = 'pharmacy' | 'mudi' | 'recharge' | 'hotel' | 'tea_mama' | 'vendor';

/**
 * AUTHENTIC SEATED BANGLADESHI SHOPKEEPER ("দোকানদার / গদিতে বসা ব্যবসায়ী")
 * Wooden stool, patterned lungi or trousers, bent seated legs, shirt/panjabi,
 * optional shoulder gamcha, head with hair/tupi/glasses, and forward resting arms.
 */
export function createSeatedShopkeeperModel(
  style: ShopkeeperStyle,
  seed: number,
  textures: ProceduralTexturePack,
  includeCashBox = true
): THREE.Group {
  const s = Math.abs(seed);
  const keeper = new THREE.Group();

  const skinTones = [0xc68642, 0xb5743c, 0xd49b63, 0x8d5524];
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinTones[s % skinTones.length],
    roughness: 0.72,
  });

  const shirtColor =
    style === 'pharmacy'
      ? 0xe8e4d8
      : style === 'recharge'
        ? 0xd62472
        : style === 'hotel'
          ? 0xd98a12
          : style === 'tea_mama'
            ? (s % 2 === 0 ? 0xd4d9df : 0x3b8cb5)
            : [0x157238, 0x1d47b5, 0xa82020, 0xe8d9b0][s % 4];

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const lungiTex = textures.lungis[s % textures.lungis.length];
  const lowerMat =
    style === 'pharmacy' || style === 'recharge'
      ? new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 })
      : new THREE.MeshStandardMaterial({ map: lungiTex, roughness: 0.85 });

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
  const sandalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });

  // Stool / Plastic Chair ("দোকানের মোড়া / চেয়ার")
  const seatTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), woodMat);
  seatTop.position.set(0, 0.46, 0);
  keeper.add(seatTop);
  [-0.16, 0.16].forEach((lx) => {
    [-0.16, 0.16].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 6), woodMat);
      leg.position.set(lx, 0.22, lz);
      keeper.add(leg);
    });
  });

  // Seated lap + bent shins & sandals facing +Z
  const lap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.34), lowerMat);
  lap.position.set(0, 0.56, 0.12);
  keeper.add(lap);

  [-0.12, 0.12].forEach((lx) => {
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.42, 6), lowerMat);
    shin.position.set(lx, 0.32, 0.26);
    keeper.add(shin);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.16), sandalMat);
    foot.position.set(lx, 0.06, 0.31);
    keeper.add(foot);
  });

  // Upright seated torso leaning slightly forward toward counter
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.26), shirtMat);
  torso.position.set(0, 0.9, 0.02);
  torso.rotation.x = 0.08;
  keeper.add(torso);

  // Classic Dhaka Gamcha towel draped over shoulder for tea_mama / mudi / vendor
  if (style === 'tea_mama' || style === 'mudi' || (style === 'vendor' && s % 2 === 0)) {
    const gamchaMat = new THREE.MeshStandardMaterial({
      color: s % 2 === 0 ? 0xdc2626 : 0xea580c,
      roughness: 0.85,
    });
    const gamcha = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.3), gamchaMat);
    gamcha.position.set(0.17, 0.98, 0.03);
    keeper.add(gamcha);
  }

  // Arms reaching forward onto shop desk/counter (+Z)
  [-0.25, 0.25].forEach((ax) => {
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.28, 6), shirtMat);
    upperArm.position.set(ax, 1.0, 0.08);
    upperArm.rotation.x = -0.55;
    keeper.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.26, 6), skinMat);
    forearm.position.set(ax * 0.88, 0.88, 0.26);
    forearm.rotation.x = Math.PI / 2 - 0.18;
    keeper.add(forearm);
  });

  // Head + Hair + Optional White Prayer Tupi or Glasses
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), skinMat);
  head.position.set(0, 1.33, 0.04);
  keeper.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.154, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52),
    hairMat
  );
  hair.position.set(0, 1.34, 0.03);
  keeper.add(hair);

  if (s % 3 === 0 || style === 'hotel') {
    const tupiMat = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.78 });
    const tupi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.148, 0.09, 10),
      tupiMat
    );
    tupi.position.set(0, 1.44, 0.03);
    keeper.add(tupi);
  }

  if (style === 'pharmacy' || style === 'recharge') {
    const glassRimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
    const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), glassRimMat);
    glasses.position.set(0, 1.34, 0.18);
    keeper.add(glasses);
  }

  // Classic wooden/steel Cash Drawer ("গদি / টাকার বাক্স") beside shopkeeper
  if (includeCashBox) {
    const cashMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.65 });
    const cashBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.28), cashMat);
    cashBox.position.set(0.34, 0.72, 0.32);
    keeper.add(cashBox);

    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.03), brassMat);
    lock.position.set(0.34, 0.72, 0.47);
    keeper.add(lock);
  }

  keeper.scale.setScalar(0.82);
  return keeper;
}

/**
 * 1. DHAKA RESIDENTIAL APARTMENT ("আবাসিক ফ্ল্যাট ও ব্যালকনি ভবন")
 * Ground-floor shutters + upper flats with iron-grilled balconies, sunshade chajjas, AC units, laundry & chilekotha rooftop.
 */
export function createResidentialApartmentModel(
  variant: number,
  textures: ProceduralTexturePack
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 17, 13));

  const palettes = [
    { wall: 0xd9cbb8, accent: 0x7c2d12, trim: 0xf1ece4 }, // Warm sandstone cream + terracotta trim
    { wall: 0xc2d1cb, accent: 0x0f5132, trim: 0xeef3f0 }, // Pale mint sage + Dhaka green
    { wall: 0xd4a383, accent: 0x6b2d1a, trim: 0xf5ebe0 }, // Soft dusty terracotta
    { wall: 0xc5ced9, accent: 0x1e3a5f, trim: 0xdedad0 }, // Ash concrete + deep slate blue
    { wall: 0xded3a8, accent: 0x713f12, trim: 0xfaf5e8 }, // Vintage mustard cream
    { wall: 0xdcc7c2, accent: 0x881337, trim: 0xf5edeb }, // Weathered rose plaster
  ];
  const pal = palettes[Math.abs(variant) % palettes.length];
  const floors = 4 + (Math.abs(variant) % 3); // 4, 5, or 6 floors
  const floorH = 2.95;
  const height = floors * floorH + 0.5;
  const width = 12.6 + (Math.abs(variant * 3) % 3) * 0.9;
  const depth = 9.4 + (Math.abs(variant * 5) % 2) * 0.8;

  const wallMat = new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.88 });
  const accentMat = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.74 });
  const grillMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.18,
    metalness: 0.5,
  });
  const acMat = new THREE.MeshStandardMaterial({ color: 0xd6dbe0, roughness: 0.55 });

  // Main core + stone ground plinth
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.set(0, height / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  building.add(body);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.24, 0.44, depth + 0.24),
    new THREE.MeshStandardMaterial({ color: 0x525b66, roughness: 0.9 })
  );
  plinth.position.set(0, 0.22, 0);
  building.add(plinth);

  // Side vertical pilaster accent bands
  [-width / 2 + 0.55, width / 2 - 0.55].forEach((px) => {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.95, height, depth + 0.16), accentMat);
    pilaster.position.set(px, height / 2, 0);
    building.add(pilaster);
  });

  // Ground Floor: Shuttered local Dhaka shop bays + collapsible gate apartment entry
  const shopTex = textures.dhakaShopfrontGround[Math.abs(variant) % textures.dhakaShopfrontGround.length];
  const groundShop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 2.6, 2.7),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.72 })
  );
  groundShop.position.set(0, 1.45, depth / 2 + 0.08);
  building.add(groundShop);

  // Striped footpath canopy awning over ground shop
  const awningColor = [0x0f766e, 0x991b1b, 0x1e40af, 0xb45309][Math.abs(variant) % 4];
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(width - 2.4, 0.14, 1.5),
    new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.8 })
  );
  awning.position.set(0, 2.95, depth / 2 + 0.75);
  awning.rotation.x = 0.22;
  building.add(awning);

  // Upper residential floors with recessed balconies, chajjas (sunshades), AC units & iron grilles
  for (let f = 1; f < floors; f++) {
    const fy = f * floorH + 0.4;

    // Horizontal concrete slab drip molding
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.2, depth + 0.28), trimMat);
    cornice.position.set(0, fy, 0);
    building.add(cornice);

    [-width * 0.25, width * 0.25].forEach((bx, bIdx) => {
      // Balcony slab & concrete half wall
      const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.45), trimMat);
      slab.position.set(bx, fy + 0.05, depth / 2 + 0.7);
      building.add(slab);

      const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.65, 0.14), accentMat);
      lowerWall.position.set(bx, fy + 0.42, depth / 2 + 1.35);
      building.add(lowerWall);

      // Dhaka style vertical iron safety grill cage enclosing veranda
      const grillFrame = new THREE.Mesh(new THREE.BoxGeometry(3.7, 1.55, 0.06), grillMat);
      grillFrame.position.set(bx, fy + 1.45, depth / 2 + 1.35);
      // Make it wireframe-feel via slender top/mid/side bars rather than solid slab
      grillFrame.visible = false;
      for (let gx = -1.6; gx <= 1.6; gx += 0.64) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 5), grillMat);
        bar.position.set(bx + gx, fy + 1.45, depth / 2 + 1.36);
        building.add(bar);
      }
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.06, 0.08), grillMat);
      topRail.position.set(bx, fy + 2.2, depth / 2 + 1.36);
      building.add(topRail);

      // Window/door behind balcony + slanted concrete sunshade chajja
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.85), glassMat);
      win.position.set(bx, fy + 1.15, depth / 2 + 0.06);
      building.add(win);

      const chajja = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.65), trimMat);
      chajja.position.set(bx, fy + 2.18, depth / 2 + 0.34);
      chajja.rotation.x = 0.1;
      building.add(chajja);

      // Split AC Outdoor Unit on alternate balconies
      if ((f + bIdx + variant) % 2 === 0) {
        const acUnit = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.38), acMat);
        acUnit.position.set(bx + (bx > 0 ? 1.8 : -1.8), fy + 0.75, depth / 2 + 0.24);
        building.add(acUnit);
      }

      // Hanging laundry clothes on select balconies
      if ((f + bIdx + variant) % 3 === 1) {
        const clothColors = [0xb92b24, 0xd4a418, 0x2556a8, 0xe4dfd3];
        for (let c = 0; c < 3; c++) {
          const cloth = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.55, 0.04),
            new THREE.MeshStandardMaterial({ color: clothColors[(f + c + variant) % 4], roughness: 0.9 })
          );
          cloth.position.set(bx - 0.7 + c * 0.7, fy + 1.65, depth / 2 + 1.3);
          building.add(cloth);
        }
      }
    });
  }

  // Rooftop Parapet, Chilekotha (stairhead room), and Gazi Black/Blue Water Tanks
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.36, 0.95, depth + 0.36), trimMat);
  parapet.position.set(0, height + 0.45, 0);
  building.add(parapet);

  const chilekotha = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 3.4), accentMat);
  chilekotha.position.set(width * 0.18, height + 1.15, -depth * 0.15);
  chilekotha.castShadow = true;
  building.add(chilekotha);

  const gaziColor = variant % 2 === 0 ? 0x111827 : 0x0369a1;
  const waterTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 1.85, 14),
    new THREE.MeshStandardMaterial({ color: gaziColor, roughness: 0.65 })
  );
  waterTank.position.set(-width * 0.24, height + 1.5, -depth * 0.12);
  building.add(waterTank);

  // Side-wall recessed windows (±X) + AC units + rooftop pergola & satellite dish
  const aptYLevels: number[] = [];
  for (let f = 1; f < floors; f++) {
    aptYLevels.push(f * floorH + 1.55);
  }
  addBuildingSideWindows(
    building,
    width,
    depth,
    aptYLevels,
    [-depth * 0.24, depth * 0.24],
    1.85,
    1.45,
    trimMat,
    glassMat,
    acMat
  );

  // Rooftop DishTV / satellite dish + pergola frame
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 10, 6, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xd2d6dc, roughness: 0.5, metalness: 0.25 })
  );
  dish.rotation.x = -Math.PI / 3;
  dish.position.set(width * 0.28, height + 2.45, -depth * 0.18);
  building.add(dish);

  const pergolaBeam = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 2.8), grillMat);
  pergolaBeam.position.set(-0.6, height + 1.85, depth * 0.18);
  building.add(pergolaBeam);

  return building;
}

/**
 * 2. OLD DHAKA HERITAGE BRICK SHOPHOUSE ("পুরান ঢাকা লাল ইটের ঐতিহ্যবাহী ভবন")
 * Red weathered brick, arched green wooden louvred windows, wrought-iron balconies & ground bazaar stall.
 */
export function createOldDhakaHeritageShophouseModel(
  variant: number,
  textures: ProceduralTexturePack
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 14, 11));

  const brickTone = [0x8c341c, 0x7c2d12, 0x993e24][Math.abs(variant) % 3];
  const width = 10.2 + (Math.abs(variant) % 3) * 1.1;
  const depth = 8.4;
  const floors = 3 + (Math.abs(variant) % 2); // 3 or 4 stories
  const height = floors * 3.4 + 0.8;

  const brickWallMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBrick,
    color: 0xf4ded4,
    roughness: 0.9,
  });
  const solidBrickMat = new THREE.MeshStandardMaterial({ color: brickTone, roughness: 0.88 });
  const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.8 });
  const tinRoofMat = new THREE.MeshStandardMaterial({
    map: textures.corrugatedTin,
    color: 0x94a3b8,
    roughness: 0.65,
    metalness: 0.3,
  });

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), brickWallMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  // Decorative colonial brick cornice at roof line
  const roofCornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.55, depth + 0.5), limestoneMat);
  roofCornice.position.set(0, height + 0.25, 0);
  building.add(roofCornice);

  // Old parapet pilasters / merlons
  for (let px = -width / 2 + 0.5; px <= width / 2 - 0.5; px += 2.2) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.45), solidBrickMat);
    post.position.set(px, height + 0.9, depth / 2 + 0.05);
    building.add(post);
  }

  // Ground-floor Old Dhaka shopfront + slanted corrugated tin verandah canopy
  const shopTex = textures.dhakaShopfrontGround[(Math.abs(variant) + 1) % textures.dhakaShopfrontGround.length];
  const groundShop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.0, 2.8),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.78 })
  );
  groundShop.position.set(0, 1.45, depth / 2 + 0.06);
  building.add(groundShop);

  const tinCanopy = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.1, 2.1), tinRoofMat);
  tinCanopy.position.set(0, 3.05, depth / 2 + 1.0);
  tinCanopy.rotation.x = 0.24;
  tinCanopy.castShadow = true;
  building.add(tinCanopy);

  // Bamboo awning support posts at footpath edge
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 });
  [-width / 2 + 0.4, width / 2 - 0.4].forEach((bx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 6), bambooMat);
    post.position.set(bx, 1.4, depth / 2 + 1.85);
    building.add(post);
  });

  // Upper floor continuous cantilevered old iron-railed verandah
  if (floors >= 2) {
    const verSlab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.2, 1.3), limestoneMat);
    verSlab.position.set(0, 3.9, depth / 2 + 0.65);
    building.add(verSlab);

    const railMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.6 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.12, 0.1), railMat);
    rail.position.set(0, 4.75, depth / 2 + 1.25);
    building.add(rail);
  }

  // Seated Old Dhaka Shopkeeper + Sidewalk Counter under the tin overhang!
  const counterTable = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.84, 0.68),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 })
  );
  counterTable.position.set(-1.3, 0.42, depth / 2 + 1.12);
  building.add(counterTable);

  const heritageKeeper = createSeatedShopkeeperModel('mudi', variant + 3, textures, true);
  heritageKeeper.position.set(-1.3, 0, depth / 2 + 0.56);
  building.add(heritageKeeper);

  // Side-wall shuttered windows (±X) with heritage green shutters & limestone pediments
  const greenShutterMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.65 });
  const sideYs = floors >= 4 ? [5.1, 8.5, 11.8] : [5.1, 8.5];
  addBuildingSideWindows(building, width, depth, sideYs, [-2.1, 2.1], 1.45, 1.65, limestoneMat, greenShutterMat);

  return building;
}

/**
 * 3. DHAKA MIXED-USE COMMERCIAL & COACHING TOWER ("বহুতল বিপণী বিতান ও কোচিং সেন্টার")
 */
export function createMixedUseMidriseModel(
  variant: number,
  textures: ProceduralTexturePack
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 17, 13));

  if (!cachedCoachingSign) {
    cachedCoachingSign = makeSignTex(
      '#1e3a8a',
      '#facc15',
      'স্বপ্নচূড়া একাডেমিক ও কোচিং',
      'ঢাকা বিশ্ববিদ্যালয় · বুয়েট · মেডিকেল স্পেশাল ব্যাচ',
      'GOLDEN TOWER • BANK • CLINIC • COMMERCIAL',
      false
    );
  }
  if (!cachedRooftopAdSign) {
    cachedRooftopAdSign = makeSignTex(
      '#b91c1c',
      '#fde047',
      'দেশবন্ধু সুপার সিমেন্ট',
      'মজবুত নির্মাণে বাংলাদেশের বিশ্বস্ত নাম',
      'TRUSTED STRENGTH ACROSS BANGLADESH',
      false
    );
  }

  const facadeTex = textures.buildingWindows[Math.abs(variant) % textures.buildingWindows.length];
  const width = 13.5 + (Math.abs(variant) % 2) * 1.4;
  const depth = 9.8;
  const height = 16.5 + (Math.abs(variant) % 3) * 3.0;

  const facadeMat = new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.78 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xbbb4a8, roughness: 0.88 });
  const accentColors = [0x0f766e, 0x991b1b, 0x1e40af, 0x9a3412];
  const bandMat = new THREE.MeshStandardMaterial({
    color: accentColors[Math.abs(variant) % accentColors.length],
    roughness: 0.72,
  });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), [
    facadeMat,
    facadeMat,
    sideMat,
    sideMat,
    facadeMat,
    facadeMat,
  ]);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  // Ground stone plinth + 4 structural RC corner pilasters
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.48, depth + 0.28), plinthMat);
  plinth.position.set(0, 0.24, 0);
  building.add(plinth);

  [-width / 2 + 0.35, width / 2 - 0.35].forEach((px) => {
    [-depth / 2 + 0.35, depth / 2 - 0.35].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, height, 0.75), sideMat);
      col.position.set(px, height / 2, pz);
      building.add(col);
    });
  });

  // Exterior grey PVC rainwater drainage pipe along front-left corner
  const drainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, height, 6), plinthMat);
  drainPipe.position.set(-width / 2 + 0.85, height / 2, depth / 2 + 0.08);
  building.add(drainPipe);

  // Ground floor bank/pharmacy storefront
  const shopTex = textures.dhakaShopfrontGround[(Math.abs(variant) + 2) % textures.dhakaShopfrontGround.length];
  const shopFront = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.2, 3.0),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.72 })
  );
  shopFront.position.set(0, 1.55, depth / 2 + 0.08);
  building.add(shopFront);

  // Second-floor coaching / commercial signboard strip (crisp 4:1 ratio with steel backing plate)
  const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.45 });
  const midSignBack = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.5, 0.1), signFrameMat);
  midSignBack.position.set(0, 4.45, depth / 2 + 0.1);
  building.add(midSignBack);

  const midSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 2.3),
    new THREE.MeshStandardMaterial({ map: cachedCoachingSign, roughness: 0.62 })
  );
  midSign.position.set(0, 4.45, depth / 2 + 0.16);
  building.add(midSign);

  // Horizontal slab trim bands & window chajja projections wrapping all 4 facades
  for (let ly = 6.8; ly < height - 1.2; ly += 3.2) {
    const slabRing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.26, 0.24, depth + 0.26), bandMat);
    slabRing.position.set(0, ly, 0);
    building.add(slabRing);
  }

  // Projecting corner horizontal double-sided signboard box (no squished vertical stretch)
  if (!cachedBladeSignPlaza) {
    cachedBladeSignPlaza = makeSignTex('#1e3a8a', '#cbd5e1', 'একাডেমিক টাওয়ার', 'ব্যাংক · কোচিং · অফিস', 'COMMERCIAL PLAZA', false);
  }
  const bladeSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.45, 4.2),
    new THREE.MeshStandardMaterial({ map: cachedBladeSignPlaza, roughness: 0.56 })
  );
  bladeSign.position.set(width / 2 + 0.36, 8.6, depth / 2 - 1.4);
  building.add(bladeSign);

  // Colored structural edge frames & rooftop water tank
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.8, depth + 0.4), bandMat);
  topTrim.position.set(0, height + 0.4, 0);
  building.add(topTrim);

  const waterTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.85, 1.55, 10),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 })
  );
  waterTank.position.set(-width * 0.28, height + 1.45, -depth * 0.2);
  building.add(waterTank);

  // Rooftop steel billboard structure (classic Dhaka rooftop hoarding)
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.5 });
  [-3.8, 3.8].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.8, 6), steelMat);
    leg.position.set(px, height + 2.3, depth / 2 - 0.6);
    building.add(leg);
  });
  const adBoard = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 2.8, 0.18),
    new THREE.MeshStandardMaterial({ map: cachedRooftopAdSign, roughness: 0.58 })
  );
  adBoard.position.set(0, height + 3.0, depth / 2 - 0.55);
  building.add(adBoard);

  return building;
}

/**
 * 4. DHAKA UNDER-CONSTRUCTION RCC BUILDING ("নির্মাণাধীন বহুতল ভবন ও বাঁশের মাচা")
 * Exposed concrete slabs, half-laid red brick infill, bamboo scaffolding, green safety mesh & jutting roof rebar rods.
 */
export function createUnderConstructionBuildingModel(
  variant: number,
  textures: ProceduralTexturePack
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 16, 12));

  const width = 12.2;
  const depth = 9.0;
  const floors = 4 + (Math.abs(variant) % 2);
  const floorH = 3.0;

  const rccMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 }); // Raw poured concrete
  const rawBrickMat = new THREE.MeshStandardMaterial({ color: 0x9a3c23, roughness: 0.9 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 });
  const safetyNetMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.85,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const rebarMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7, metalness: 0.6 });

  // Ground floor shops already operating inside finished ground floor!
  const groundCore = new THREE.Mesh(new THREE.BoxGeometry(width, 3.1, depth), rccMat);
  groundCore.position.set(0, 1.55, 0);
  groundCore.castShadow = true;
  groundCore.receiveShadow = true;
  building.add(groundCore);

  const shopTex = textures.dhakaShopfrontGround[Math.abs(variant) % textures.dhakaShopfrontGround.length];
  const groundShop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.0, 2.6),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.75 })
  );
  groundShop.position.set(0, 1.4, depth / 2 + 0.08);
  building.add(groundShop);

  // Upper open RCC floors + partial red-brick infill walls
  for (let f = 1; f < floors; f++) {
    const slabY = f * floorH;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.26, depth + 0.3), rccMat);
    slab.position.set(0, slabY, 0);
    slab.receiveShadow = true;
    building.add(slab);

    // 4x2 grid of concrete columns
    [-width / 2 + 0.4, -1.8, 1.8, width / 2 - 0.4].forEach((cx) => {
      [-depth / 2 + 0.4, depth / 2 - 0.4].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, floorH, 0.45), rccMat);
        col.position.set(cx, slabY + floorH / 2, cz);
        building.add(col);
      });
    });

    // Partial raw brick infill walls on lower unfinished floors
    if (f < floors - 1) {
      const infill = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, floorH - 0.3, depth - 1.2), rawBrickMat);
      infill.position.set(0, slabY + floorH / 2, -0.2);
      infill.castShadow = true;
      building.add(infill);
    }
  }

  // Top roof slab + jutting rusty rebar starter rods
  const topY = floors * floorH;
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.28, depth + 0.3), rccMat);
  topSlab.position.set(0, topY, 0);
  building.add(topSlab);

  [-width / 2 + 0.4, -1.8, 1.8, width / 2 - 0.4].forEach((cx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 5), rebarMat);
    rod.position.set(cx, topY + 0.75, depth / 2 - 0.4);
    building.add(rod);
  });

  // Bamboo scaffolding poles along front street facade
  const scafH = topY + 1.2;
  for (let bx = -width / 2 + 0.3; bx <= width / 2 - 0.3; bx += 2.2) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, scafH, 6), bambooMat);
    pole.position.set(bx, scafH / 2, depth / 2 + 0.85);
    building.add(pole);
  }
  for (let ry = 3.6; ry <= topY; ry += 2.8) {
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, width + 0.6, 5), bambooMat);
    cross.rotation.z = Math.PI / 2;
    cross.position.set(0, ry, depth / 2 + 0.88);
    building.add(cross);
  }

  // Draped green safety construction net on front bays
  const net = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.6, topY - 3.4), safetyNetMat);
  net.position.set(0, (topY + 3.4) / 2, depth / 2 + 0.82);
  building.add(net);

  // Hanging Construction Workers on suspended swing-stage macha (front) + rope bosun seat (side)
  const frontCradle = createSuspendedWorkersRig(textures, variant, 2.7, 6.2, topY, false);
  frontCradle.position.set(variant % 2 === 0 ? -1.8 : 1.8, 0, depth / 2 + 1.32);
  building.add(frontCradle);

  const sideRopeSeat = createSuspendedWorkersRig(textures, variant + 3, 0.8, 7.6, topY, true);
  sideRopeSeat.rotation.y = Math.PI / 2;
  sideRopeSeat.position.set(width / 2 + 0.56, 0, 0.4);
  building.add(sideRopeSeat);

  return building;
}

/**
 * 5. DHAKA MODEL SCHOOL / COLLEGE CAMPUS ("ঢাকা মডেল কলেজ ও বিদ্যালয়")
 */
export function createDhakaSchoolCollegeModel(
  variant: number,
  textures: ProceduralTexturePack
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 20, 14));

  if (!cachedCollegeSign) {
    cachedCollegeSign = makeSignTex(
      '#14532d',
      '#facc15',
      'ঢাকা মডেল কলেজ ও উচ্চ বিদ্যালয়',
      'স্থাপিত: ১৯৭৮ ইং • আদর্শ ও সুশিক্ষার অঙ্গীকার',
      'DHAKA MODEL COLLEGE & HIGH SCHOOL',
      false
    );
  }

  const creamMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.82 });
  const brickTrimMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0x8f331c : 0x166534,
    roughness: 0.78,
  });
  const classWinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 });

  const width = 16.5;
  const depth = 9.6;
  const height = 10.6; // 3-story educational block

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), creamMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  // Extended corridor verandah colonnade along front
  for (let f = 0; f < 3; f++) {
    const slabY = f * 3.4 + 0.1;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.24, 1.9), brickTrimMat);
    slab.position.set(0, slabY, depth / 2 + 0.9);
    building.add(slab);

    if (f > 0) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.85, 0.18), creamMat);
      parapet.position.set(0, slabY + 0.5, depth / 2 + 1.78);
      building.add(parapet);
    }

    // Pillars
    for (let px = -width / 2 + 0.8; px <= width / 2 - 0.8; px += 3.6) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 0.45), brickTrimMat);
      pillar.position.set(px, f * 3.4 + 1.7, depth / 2 + 1.7);
      building.add(pillar);
    }

    // Classroom windows along recessed corridor wall
    for (let wx = -width / 2 + 2.4; wx <= width / 2 - 2.2; wx += 3.6) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.6), classWinMat);
      win.position.set(wx, f * 3.4 + 1.9, depth / 2 + 0.06);
      building.add(win);
    }
  }

  // Roof overhang & school signboard
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.5, depth + 2.2), brickTrimMat);
  roofCap.position.set(0, height + 0.25, 0.9);
  building.add(roofCap);

  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 2.3),
    new THREE.MeshStandardMaterial({ map: cachedCollegeSign, roughness: 0.62 })
  );
  signMesh.position.set(0, height - 1.2, depth / 2 + 1.92);
  building.add(signMesh);

  // Side classroom windows (±X) & rooftop school clock pediment + flagpole
  addBuildingSideWindows(building, width, depth, [2.0, 5.4, 8.8], [-2.2, 2.2], 2.1, 1.5, brickTrimMat, classWinMat);

  const pediment = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.0, 1.4), creamMat);
  pediment.position.set(0, height + 1.25, depth / 2 + 0.5);
  building.add(pediment);

  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xe6dec3, roughness: 0.62 })
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, height + 1.3, depth / 2 + 1.24);
  building.add(clockFace);

  return building;
}

/**
 * 6. DHAKA SHOPPING PLAZA & MARKET ("ঢাকা গ্র্যান্ড শপিং কমপ্লেক্স ও বস্ত্র বিতান")
 */
export function createShoppingMarketPlazaModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 21, 15));

  if (!cachedMarketSign) {
    cachedMarketSign = makeSignTex(
      '#b91c1c',
      '#facc15',
      'ঢাকা গ্র্যান্ড শপিং কমপ্লেক্স',
      'বস্ত্র বিতান • জুয়েলার্স • মোবাইল ও ইলেকট্রনিক্স',
      'DHAKA GRAND SHOPPING PLAZA',
      false
    );
  }

  const facadeColor = [0x334155, 0x3f3f46, 0x1e3a5f][Math.abs(variant) % 3];
  const facadeMat = new THREE.MeshStandardMaterial({ color: facadeColor, roughness: 0.72, metalness: 0.18 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.58 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f4c64,
    roughness: 0.18,
    metalness: 0.52,
  });

  const height = 14.5 + (Math.abs(variant) % 2) * 3.0;
  const width = 16.8;
  const depth = 11.4;

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), facadeMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  // Granite ground plinth & corner vertical structural piers
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.5, depth + 0.3), plinthMat);
  plinth.position.set(0, 0.25, 0);
  building.add(plinth);

  [-width / 2 + 0.45, width / 2 - 0.45].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.9, height, depth + 0.26), facadeMat);
    pier.position.set(px, height / 2, 0);
    building.add(pier);
  });

  // Ground-floor retail storefronts
  const shopTex = textures.dhakaShopfrontGround[(Math.abs(variant) + 1) % textures.dhakaShopfrontGround.length];
  const shopBay = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.6, 3.0),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.7 })
  );
  shopBay.position.set(0, 1.55, depth / 2 + 0.08);
  building.add(shopBay);

  const glassAtrium = new THREE.Mesh(new THREE.BoxGeometry(13.2, height - 6.0, depth + 0.14), glassMat);
  glassAtrium.position.set(0, 3.5 + (height - 6.0) / 2, 0);
  building.add(glassAtrium);

  // Side curtain-glass & wraparound louver fins on all 4 facades
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, height - 6.0, 7.6), glassMat);
  sideGlass.position.set(0, 3.5 + (height - 6.0) / 2, 0);
  building.add(sideGlass);

  [4.0, 7.2, 10.4, 13.4].forEach((ly) => {
    if (ly >= height) return;
    const louver = new THREE.Mesh(new THREE.BoxGeometry(width + 0.44, 0.25, depth + 0.44), trimMat);
    louver.position.set(0, ly, 0);
    building.add(louver);
  });

  const awning = new THREE.Mesh(new THREE.BoxGeometry(10, 0.35, 2.8), trimMat);
  awning.position.set(0, 3.3, depth / 2 + 1.4);
  building.add(awning);

  // Cleanly mounted upper crown signboard + eye-level plaza canopy signboard (both proud of 13.4m louver!)
  const signBackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.45 });
  const signMat = new THREE.MeshStandardMaterial({ map: cachedMarketSign, roughness: 0.58 });

  const crownBack = new THREE.Mesh(new THREE.BoxGeometry(9.7, 2.5, 0.14), signBackMat);
  crownBack.position.set(0, height - 1.6, depth / 2 + 0.28);
  building.add(crownBack);

  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 2.35), signMat);
  signMesh.position.set(0, height - 1.6, depth / 2 + 0.36);
  building.add(signMesh);

  const lowerBack = new THREE.Mesh(new THREE.BoxGeometry(8.9, 1.85, 0.14), signBackMat);
  lowerBack.position.set(0, 4.65, depth / 2 + 0.28);
  building.add(lowerBack);

  const lowerSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.72), signMat);
  lowerSignMesh.position.set(0, 4.65, depth / 2 + 0.36);
  building.add(lowerSignMesh);

  // Rooftop glass atrium skylight pyramid + HVAC chiller units
  const skylight = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.4, 4), glassMat);
  skylight.rotation.y = Math.PI / 4;
  skylight.position.set(0, height + 1.2, 0);
  building.add(skylight);

  return building;
}

/**
 * 7. DHAKA TRADITIONAL BIRYANI RESTAURANT & HOTEL ("হাজী নান্না বিরিয়ানি ও কাচ্চি ঘর")
 */
export function createStreetRestaurantHotelModel(textures: ProceduralTexturePack): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 15, 12));

  if (!cachedBiryaniSign) {
    cachedBiryaniSign = makeSignTex(
      '#881337',
      '#fbbf24',
      'হাজী নান্না বিরিয়ানি ও কাচ্চি ঘর',
      'খাঁটি গাওয়া ঘিয়ের শাহী মোরগ পোলাও ও বোরহানী',
      'OLD DHAKA TRADITIONAL KACHCHI & BIRYANI',
      false
    );
  }

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBrick,
    color: 0xf1d5c8,
    roughness: 0.88,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.72 });

  const height = 10.6;
  const width = 12.0;
  const depth = 8.6;

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), brickMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.16, 2.3),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 })
  );
  awning.rotation.x = 0.2;
  awning.position.set(0, 3.15, depth / 2 + 1.1);
  building.add(awning);

  // Giant steaming brass Biryani Handi (হাঁড়ি) outside restaurant
  const degMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.4, metalness: 0.62 });
  const deg = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.88, 14), degMat);
  deg.position.set(-3.2, 0.44, depth / 2 + 1.35);
  deg.castShadow = true;
  building.add(deg);

  const redWrap = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.82 })
  );
  redWrap.position.set(-3.2, 0.88, depth / 2 + 1.35);
  building.add(redWrap);

  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 2.2),
    new THREE.MeshStandardMaterial({ map: cachedBiryaniSign, roughness: 0.62 })
  );
  signMesh.position.set(0, 4.4, depth / 2 + 0.08);
  building.add(signMesh);

  const darkWinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.24, metalness: 0.35 });
  [-3.2, 0, 3.2].forEach((wx) => {
    [6.8, 9.2].forEach((wy) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.46, 0.14), trimMat);
      frame.position.set(wx, wy, depth / 2 + 0.04);
      building.add(frame);

      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.22), darkWinMat);
      glass.position.set(wx, wy, depth / 2 + 0.12);
      building.add(glass);

      const chajja = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.45), trimMat);
      chajja.position.set(wx, wy + 0.78, depth / 2 + 0.22);
      building.add(chajja);
    });
  });

  // Cashier desk & Seated Biryani Hotel Master ("বিরিয়ানি ঘরের দোকানদার") beside handi
  const cashDesk = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.88, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 })
  );
  cashDesk.position.set(1.9, 0.44, depth / 2 + 1.22);
  building.add(cashDesk);

  const hotelKeeper = createSeatedShopkeeperModel('hotel', 2, textures, true);
  hotelKeeper.position.set(1.9, 0, depth / 2 + 0.68);
  building.add(hotelKeeper);

  // Side windows (±X), roof parapet cornice & blue water tank
  addBuildingSideWindows(building, width, depth, [5.8, 8.8], [-2.0, 2.0], 1.45, 1.35, trimMat, darkWinMat);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.5, depth + 0.35), trimMat);
  parapet.position.set(0, height + 0.25, 0);
  building.add(parapet);

  const roofTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.45, 10),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 })
  );
  roofTank.position.set(-2.8, height + 1.15, -1.5);
  building.add(roofTank);

  return building;
}

/**
 * 8. DHAKA CITY SPECIALIZED HOSPITAL & DIAGNOSTIC CENTER ("সিটি হাসপাতাল")
 */
export function createCityClinicHospitalModel(textures: ProceduralTexturePack): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 19, 14));

  if (!cachedHospitalSign) {
    cachedHospitalSign = makeSignTex(
      '#0369a1',
      '#7dd3fc',
      'সিটি স্পেশালাইজড হাসপাতাল',
      '২৪ ঘণ্টা জরুরি বিভাগ ও ডায়াগনস্টিক সেন্টার',
      'DHAKA CITY HOSPITAL & EMERGENCY 24/7',
      true
    );
  }

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xd4d9df, roughness: 0.72 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.62 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.68 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x162d47, roughness: 0.18, metalness: 0.45 });

  const height = 15.6;
  const width = 15.2;
  const depth = 9.8;

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), whiteMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.48, depth + 0.3), plinthMat);
  plinth.position.set(0, 0.24, 0);
  building.add(plinth);

  const accent = new THREE.Mesh(new THREE.BoxGeometry(2.1, height, 0.28), blueMat);
  accent.position.set(-5.2, height / 2, depth / 2 + 0.1);
  building.add(accent);

  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 2.3),
    new THREE.MeshStandardMaterial({ map: cachedHospitalSign, roughness: 0.58 })
  );
  signMesh.position.set(1.4, 13.6, depth / 2 + 0.08);
  building.add(signMesh);

  for (let floor = 1; floor <= 4; floor++) {
    const wy = floor * 2.75 + 1.1;
    [-1.8, 1.8, 5.1].forEach((wx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.18, 1.72, 0.12), blueMat);
      frame.position.set(wx, wy, depth / 2 + 0.04);
      building.add(frame);

      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.48), glassMat);
      glass.position.set(wx, wy, depth / 2 + 0.11);
      building.add(glass);

      const chajja = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.1, 0.48), whiteMat);
      chajja.position.set(wx, wy + 0.9, depth / 2 + 0.24);
      building.add(chajja);
    });
  }

  const portico = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 2.6), redMat);
  portico.position.set(0, 3.3, depth / 2 + 1.3);
  building.add(portico);

  [-2.9, 2.9].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.3, 8), whiteMat);
    col.position.set(px, 1.65, depth / 2 + 2.35);
    building.add(col);
  });

  // Side windows (±X) + AC units, 3D Medical Red Cross Emblem on blue tower crown & rooftop helipad pad
  const acWhiteMat = new THREE.MeshStandardMaterial({ color: 0xcfd4da, roughness: 0.6 });
  addBuildingSideWindows(building, width, depth, [4.2, 7.2, 10.2, 13.0], [-2.5, 2.5], 1.85, 1.45, blueMat, glassMat, acWhiteMat);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.1, 0.25), redMat);
  crossV.position.set(-5.2, height - 1.6, depth / 2 + 0.28);
  building.add(crossV);

  const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.25), redMat);
  crossH.position.set(-5.2, height - 1.6, depth / 2 + 0.28);
  building.add(crossH);

  const heliPad = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.32, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
  );
  heliPad.position.set(1.5, height + 0.16, 0);
  building.add(heliPad);

  const chiller = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 1.8), plinthMat);
  chiller.position.set(-4.2, height + 0.52, -1.8);
  building.add(chiller);

  return building;
}

/**
 * 9. DHAKA NEW MARKET HERITAGE SHOPPING ARCADE ("ঢাকা নিউ মার্কেট ★ স্থাপিত ১৯৫৪ • গাউছিয়া — চন্দ্রিমা স্টাইল")
 * Iconic 1954 cream-stucco & terracotta-brick colonnade arcade with arched ground corridor,
 * striped bazaar tarpaulin awnings, colorful hanging saree/garment racks, scalloped roof parapet, and market signboards.
 */
export function createNewMarketArcadeModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 22, 16));

  if (!cachedNewMarketArcadeSigns) {
    cachedNewMarketArcadeSigns = [
      makeSignTex(
        '#991b1b',
        '#fde047',
        'ঢাকা নিউ মার্কেট • স্থাপিত ১৯৫৪',
        'শাড়ি • থ্রি-পিস • চুড়ি • ক্রোকারিজ ও গহনা',
        'DHAKA NEW MARKET HERITAGE ARCADE'
      ),
      makeSignTex(
        '#065f46',
        '#facc15',
        'গাউছিয়া ও চন্দ্রিমা বস্ত্র বিতান',
        'জামদানি • মসলিন • ঈদ কালেকশন • পাইকারি ও খুচরা',
        'GAWSHIA & CHANDRIMA CLOTHING MARKET'
      ),
      makeSignTex(
        '#1e3a8a',
        '#fbbf24',
        'নীলক্ষেত বই বাজার ও স্টেশনারি',
        'স্কুল • কলেজ • বিশ্ববিদ্যালয় ও দুর্লভ বইয়ের সম্ভার',
        'NILKHET BOOK MARKET • DHAKA'
      ),
      makeSignTex(
        '#7c2d12',
        '#fef08a',
        'এলিফ্যান্ট রোড জুতা ও ব্যাগ মেলা',
        'চামড়ার জুতা • স্যান্ডেল • ট্রাভেল ব্যাগ ও লেদার',
        'ELEPHANT ROAD & NEW MARKET FOOTWEAR'
      ),
    ];
  }

  const creamStuccoMat = new THREE.MeshStandardMaterial({
    color: Math.abs(variant) % 2 === 0 ? 0xf5ebd6 : 0xf2e3c6,
    roughness: 0.78,
  });
  const terracottaMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBrick,
    color: 0xb94a38,
    roughness: 0.84,
  });
  const verandaShadowMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.92 });
  const awningMat = new THREE.MeshStandardMaterial({
    map: textures.marketStripedAwning,
    roughness: 0.62,
  });
  const garmentMat = new THREE.MeshStandardMaterial({
    map: textures.newMarketGarmentRack,
    roughness: 0.68,
  });

  const width = 17.0;
  const depth = 11.4;
  const height = 8.8 + (Math.abs(variant) % 2) * 2.4;

  // Main warm cream colonial-modernist market body
  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), creamStuccoMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  // Terracotta brick plinth & colonnade arch piers along the market corridor front (+Z)
  const frontZ = depth / 2;
  const darkRecess = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 3.25, 0.25), verandaShadowMat);
  darkRecess.position.set(0, 1.65, frontZ + 0.02);
  building.add(darkRecess);

  const shopTex = textures.dhakaShopfrontGround[Math.abs(variant) % textures.dhakaShopfrontGround.length];
  const shopRow = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.6, 2.9),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.62 })
  );
  shopRow.position.set(0, 1.55, frontZ + 0.16);
  building.add(shopRow);

  // Terracotta arched pillars along front veranda
  const pillarXs = [-7.6, -3.8, 0, 3.8, 7.6];
  pillarXs.forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 3.65, 1.45), terracottaMat);
    pillar.position.set(px, 1.825, frontZ + 0.72);
    building.add(pillar);
  });

  // Scalloped concrete sunshade veranda cornice beam above colonnade
  const arcadeBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.55, 1.85), creamStuccoMat);
  arcadeBeam.position.set(0, 3.72, frontZ + 0.85);
  building.add(arcadeBeam);

  // Sloped blue-white striped bazaar awning extending over the front footpath corridor
  const stripedAwning = new THREE.Mesh(new THREE.BoxGeometry(width - 0.8, 0.12, 2.25), awningMat);
  stripedAwning.rotation.x = 0.24;
  stripedAwning.position.set(0, 3.25, frontZ + 2.05);
  building.add(stripedAwning);

  // Hanging colorful saree / kurti / panjabi garment display panels tucked between pillars
  [-5.7, -1.9, 1.9, 5.7].forEach((gx, gi) => {
    if ((gi + variant) % 2 === 0) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.65, 0.12), garmentMat);
      rack.position.set(gx, 1.55, frontZ + 1.25);
      building.add(rack);
    } else {
      // Open New Market shop counter with seated cloth/book merchant inside colonnade bay!
      const bayTable = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.84, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 })
      );
      bayTable.position.set(gx, 0.42, frontZ + 1.05);
      building.add(bayTable);

      const bayKeeper = createSeatedShopkeeperModel(gi === 1 ? 'mudi' : 'vendor', variant + gi, textures, true);
      bayKeeper.position.set(gx, 0, frontZ + 0.56);
      building.add(bayKeeper);
    }
  });

  // Upper floor New Market cream concrete louvers & warm shuttered market offices/boutiques
  const winTex = textures.buildingWindows[(Math.abs(variant) + 1) % textures.buildingWindows.length];
  const upperBand = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.2, height - 4.8),
    new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.65 })
  );
  upperBand.position.set(0, 4.1 + (height - 4.8) / 2, frontZ + 0.08);
  building.add(upperBand);

  // Terracotta top parapet crown & crisp mid-century market signboard (cleanly below roofTrim, plus eye-level arcade beam sign)
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.55, depth + 0.5), terracottaMat);
  roofTrim.position.set(0, height + 0.275, 0);
  building.add(roofTrim);

  const signTex = cachedNewMarketArcadeSigns[Math.abs(variant) % cachedNewMarketArcadeSigns.length];
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.62 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.4 });

  const signBack = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.45, 0.14), frameMat);
  signBack.position.set(0, height - 1.45, frontZ + 0.22);
  building.add(signBack);

  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.3, 2.3), signMat);
  signMesh.position.set(0, height - 1.45, frontZ + 0.3);
  building.add(signMesh);

  // Secondary street-level fascia signboard right on the open arcade colonnade beam
  const arcadeSignBack = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.55, 0.12), frameMat);
  arcadeSignBack.position.set(0, 3.92, frontZ + 1.84);
  building.add(arcadeSignBack);

  const arcadeSign = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1.42), signMat);
  arcadeSign.position.set(0, 3.92, frontZ + 1.91);
  building.add(arcadeSign);

  return building;
}

/**
 * 10. DHAKA UNIVERSITY / BUET COLONIAL RED-BRICK HALL ("ঢাকা বিশ্ববিদ্যালয় / কার্জন হল ঐতিহ্য ভবন")
 * Deep terracotta brick, white sandstone arched verandahs, stepped heritage cornice & cupola turret.
 */
export function createBuetCampusAcademicModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 21, 15));

  if (!cachedBuetSign) {
    cachedBuetSign = makeSignTex(
      '#7f1d1d',
      '#fef08a',
      'ঢাকা বিশ্ববিদ্যালয় ও বুয়েট অ্যানেক্স',
      'কলা ভবন • কেন্দ্রীয় গ্রন্থাগার • ঐতিহ্যবাহী ক্যাম্পাস',
      'DHAKA UNIVERSITY & BUET HERITAGE HALL'
    );
  }

  const redBrickMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBrick,
    color: 0xa63a2b,
    roughness: 0.86,
  });
  const whiteStoneMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.72 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.65 });
  const copperDomeMat = new THREE.MeshStandardMaterial({
    color: 0x115e59,
    roughness: 0.42,
    metalness: 0.45,
  });

  const width = 16.4;
  const depth = 10.4;
  const height = 10.8;

  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), redBrickMat);
  main.position.set(0, height / 2, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  building.add(main);

  // White sandstone horizontal dado bands & projecting porch
  [0.6, 3.8, 7.2, height].forEach((by) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.32, depth + 0.35), whiteStoneMat);
    band.position.set(0, by, 0);
    building.add(band);
  });

  const frontZ = depth / 2;
  // Front arched colonnade pillars
  [-6.8, -3.4, 0, 3.4, 6.8].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, height - 0.5, 1.15), whiteStoneMat);
    col.position.set(px, (height - 0.5) / 2, frontZ + 0.52);
    building.add(col);
  });

  // Grand arched windows along front facade
  [-5.1, -1.7, 1.7, 5.1].forEach((wx) => {
    [2.1, 5.5, 8.8].forEach((wy) => {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.05, 0.14), darkWoodMat);
      shutter.position.set(wx, wy, frontZ + 0.08);
      building.add(shutter);
    });
  });

  // Central octagonal Curzon-style roof pavilion & cupola dome
  const pavilion = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.4, 4.6), redBrickMat);
  pavilion.position.set(0, height + 1.2, 0);
  building.add(pavilion);

  const cupola = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    variant % 2 === 0 ? copperDomeMat : whiteStoneMat
  );
  cupola.position.set(0, height + 2.35, 0);
  building.add(cupola);

  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 2.1, 0.16),
    new THREE.MeshStandardMaterial({ map: cachedBuetSign, roughness: 0.62 })
  );
  signMesh.position.set(0, 4.15, frontZ + 1.15);
  building.add(signMesh);

  // Side heritage wood-shuttered windows (±X) & twin corner roof mini-turrets
  addBuildingSideWindows(building, width, depth, [2.1, 5.5, 8.8], [-2.6, 2.6], 1.55, 1.9, whiteStoneMat, darkWoodMat);

  [-width / 2 + 1.1, width / 2 - 1.1].forEach((tx) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 1.8, 8), whiteStoneMat);
    turret.position.set(tx, height + 0.9, depth / 2 - 0.9);
    building.add(turret);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.1, 8), copperDomeMat);
    cap.position.set(tx, height + 2.3, depth / 2 - 0.9);
    building.add(cap);
  });

  return building;
}

/**
 * 11. DHAKA HIGH-RISE CORPORATE BANK & TOWER ("মিরপুর রোড বহুতল বাণিজ্যিক ও ব্যাংক টাওয়ার")
 * 7-8 story curtain-wall glass facade, composite terracotta/silver ACP cladding, ground ATM booth & rooftop antenna.
 */
export function createDhakaHighriseGlassBankModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 18, 14));

  if (!cachedGlassBankSign) {
    cachedGlassBankSign = makeSignTex(
      '#0f172a',
      '#38bdf8',
      'ঢাকা কমার্শিয়াল ব্যাংক ও এটিএম বুথ',
      'সায়েন্স ল্যাব — মিরপুর রোড কর্পোরেট টাওয়ার',
      '24/7 FAST TRACK ATM • CORPORATE PLAZA'
    );
  }

  const acpColors = [0x1e293b, 0x334155, 0x0f3b5c];
  const glassColors = [0x0284c7, 0x0f766e, 0x1d4ed8];
  const acpMat = new THREE.MeshStandardMaterial({
    color: acpColors[Math.abs(variant) % acpColors.length],
    roughness: 0.42,
    metalness: 0.48,
  });
  const glassCurtainMat = new THREE.MeshStandardMaterial({
    color: glassColors[Math.abs(variant) % glassColors.length],
    roughness: 0.12,
    metalness: 0.72,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0xeab308 : 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.65,
  });

  const width = 13.8;
  const depth = 10.2;
  const height = 21.5 + (Math.abs(variant) % 2) * 3.5;

  const core = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), acpMat);
  core.position.set(0, height / 2, 0);
  core.castShadow = true;
  core.receiveShadow = true;
  building.add(core);

  // Reflective curtain wall glass sheet front & sides
  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(width - 1.4, height - 4.5, depth + 0.18), glassCurtainMat);
  glassFront.position.set(0, 3.8 + (height - 4.5) / 2, 0);
  building.add(glassFront);

  const glassSide = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, height - 4.5, depth - 2.2), glassCurtainMat);
  glassSide.position.set(0, 3.8 + (height - 4.5) / 2, 0);
  building.add(glassSide);

  // Wraparound horizontal metallic spandrel bands across all 4 sides
  for (let sy = 5.4; sy < height - 1.2; sy += 3.2) {
    const spandrel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.34, 0.24, depth + 0.34), finMat);
    spandrel.position.set(0, sy, 0);
    building.add(spandrel);
  }

  // Vertical architectural mullions
  for (let fx = -width / 2 + 1.6; fx <= width / 2 - 1.6; fx += 2.6) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, height - 3.5, depth + 0.42), finMat);
    fin.position.set(fx, 3.4 + (height - 3.5) / 2, 0);
    building.add(fin);
  }

  // Ground-floor ATM / Bank Portico + signboard
  const shopTex = textures.dhakaShopfrontGround[(Math.abs(variant) + 2) % textures.dhakaShopfrontGround.length];
  const groundShop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.2, 3.1),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.5 })
  );
  groundShop.position.set(0, 1.55, depth / 2 + 0.12);
  building.add(groundShop);

  const atmCanopy = new THREE.Mesh(new THREE.BoxGeometry(width - 2.0, 0.36, 2.2), finMat);
  atmCanopy.position.set(0, 3.35, depth / 2 + 1.0);
  building.add(atmCanopy);

  const bankSign = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 2.15, 0.18),
    new THREE.MeshStandardMaterial({ map: cachedGlassBankSign, roughness: 0.52 })
  );
  bankSign.position.set(0, 4.65, depth / 2 + 0.25);
  building.add(bankSign);

  // Stepped rooftop crown penthouse, HVAC chillers & telecom mast
  const crownCap = new THREE.Mesh(new THREE.BoxGeometry(width - 3.2, 2.1, depth - 3.0), acpMat);
  crownCap.position.set(0, height + 1.05, 0);
  building.add(crownCap);

  const chiller = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.8), finMat);
  chiller.position.set(-2.6, height + 2.65, -1.2);
  building.add(chiller);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 4.6, 6), finMat);
  mast.position.set(width * 0.22, height + 2.3, 0);
  building.add(mast);

  return building;
}

/**
 * 12. DHAKA TIN-SHED & BAZAAR MARKET ROW ("হকার্স মার্কেট ও টিনশেড বাজার সারি")
 * Classic low-rise weathered brick + pitched corrugated tin roofs, bustling signboard row & hanging awning poles.
 */
export function createDhakaTinShedBazaarRowModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 17, 11));

  if (!cachedTinMarketSign) {
    cachedTinMarketSign = makeSignTex(
      '#14532d',
      '#fde047',
      'হকার্স মার্কেট ও টিনশেড পট্টি',
      'জিন্স • টি-শার্ট • ঘড়ি • চশমা ও গিফট শপ',
      'DHAKA HAWKERS BAZAAR ROW'
    );
  }

  const plasterMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0xd6c7b2 : 0xc5b8a5,
    roughness: 0.9,
  });
  const tinMat = new THREE.MeshStandardMaterial({
    map: textures.corrugatedTin,
    color: variant % 2 === 0 ? 0x94a3b8 : 0x7c8a99,
    roughness: 0.58,
    metalness: 0.36,
  });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 });

  const width = 15.6;
  const depth = 8.4;
  const wallH = 4.95;

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, depth), plasterMat);
  base.position.set(0, wallH / 2, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  building.add(base);

  // Pitched corrugated tin roof + front awning eave
  const roofPitch = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.14, depth + 2.6), tinMat);
  roofPitch.position.set(0, wallH + 0.55, 0.55);
  roofPitch.rotation.x = 0.2;
  roofPitch.castShadow = true;
  building.add(roofPitch);

  // Bamboo / steel front support posts
  [-6.8, -2.2, 2.2, 6.8].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 6), poleMat);
    post.position.set(px, 1.8, depth / 2 + 1.55);
    building.add(post);
  });

  // Ground shop shutters & colorful garment hanging panel
  const shopTex = textures.dhakaShopfrontGround[Math.abs(variant) % textures.dhakaShopfrontGround.length];
  const shopMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.8, 3.05),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.72 })
  );
  shopMesh.position.set(0, 1.58, depth / 2 + 0.06);
  building.add(shopMesh);

  const rack = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.75, 0.14),
    new THREE.MeshStandardMaterial({ map: textures.newMarketGarmentRack, roughness: 0.65 })
  );
  rack.position.set(variant % 2 === 0 ? -4.2 : 4.2, 1.45, depth / 2 + 1.0);
  building.add(rack);

  // Front eave fascia signboard cleanly mounted in front of pitched tin roof (never sliced by roofPitch)
  const signBack = new THREE.Mesh(
    new THREE.BoxGeometry(8.9, 2.15, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.45 })
  );
  signBack.position.set(0, wallH - 0.48, depth / 2 + 1.98);
  building.add(signBack);

  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 2.0, 0.08),
    new THREE.MeshStandardMaterial({ map: cachedTinMarketSign, roughness: 0.62 })
  );
  signMesh.position.set(0, wallH - 0.48, depth / 2 + 2.06);
  building.add(signMesh);

  // Seated Hawkers Bazaar Shopkeepers & counters under the tin-shed awning!
  [-1.2, 4.4].forEach((kx, kIdx) => {
    const shopDesk = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.82, 0.64),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
    );
    shopDesk.position.set(kx, 0.41, depth / 2 + 1.05);
    building.add(shopDesk);

    const tinKeeper = createSeatedShopkeeperModel(kIdx === 0 ? 'vendor' : 'mudi', variant + kIdx, textures, true);
    tinKeeper.position.set(kx, 0, depth / 2 + 0.55);
    building.add(tinKeeper);
  });

  return building;
}

/**
 * 13. DHAKA BUS TICKET COUNTER & CNG REFUELING CANOPY ("নিউ মার্কেট — সায়েন্স ল্যাব বাস কাউন্টার ও স্টেশন")
 */
export function createDhakaBusCounterPumpModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const building = new THREE.Group();
  building.add(createContactShadowMesh(textures.contactShadow, 18, 12));

  if (!cachedBusCounterSign) {
    cachedBusCounterSign = makeSignTex(
      '#991b1b',
      '#facc15',
      'নিউ মার্কেট বাস কাউন্টার ও ফিলিং স্টেশন',
      'এসি / নন-এসি টিকেট • সিএনজি ও পেট্রোল পাম্প',
      'DHAKA COACH TERMINAL & FUEL STATION'
    );
  }

  const canopyMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0xdc2626 : 0x059669,
    roughness: 0.42,
    metalness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const pumpMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.45 });

  const width = 15.2;
  const depth = 9.2;

  // Rear ticket office booth block
  const office = new THREE.Mesh(new THREE.BoxGeometry(width, 4.2, 3.6), concreteMat);
  office.position.set(0, 2.1, -depth / 2 + 1.8);
  office.castShadow = true;
  office.receiveShadow = true;
  building.add(office);

  const shopTex = textures.dhakaShopfrontGround[(Math.abs(variant) + 1) % textures.dhakaShopfrontGround.length];
  const counterFront = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.0, 2.8),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.65 })
  );
  counterFront.position.set(0, 1.5, -depth / 2 + 3.65);
  building.add(counterFront);

  // Towering fueling / bus-bay canopy over paved bay
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.95, 6.2), canopyMat);
  canopy.position.set(0, 4.85, 1.6);
  canopy.castShadow = true;
  building.add(canopy);

  const canopyStripe = new THREE.Mesh(new THREE.BoxGeometry(width + 0.68, 0.22, 6.28), trimMat);
  canopyStripe.position.set(0, 4.42, 1.6);
  building.add(canopyStripe);

  // Canopy pillars + dispenser islands
  [-5.2, 0, 5.2].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.4, 0.45), concreteMat);
    col.position.set(px, 2.2, 1.6);
    building.add(col);
  });
  [-2.6, 2.6].forEach((dx) => {
    const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.65, 0.65), pumpMat);
    dispenser.position.set(dx, 0.825, 1.6);
    building.add(dispenser);
  });

  const signBack = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 2.05, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 })
  );
  signBack.position.set(0, 4.9, 4.82);
  building.add(signBack);

  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 1.9, 0.08),
    new THREE.MeshStandardMaterial({ map: cachedBusCounterSign, roughness: 0.58 })
  );
  signMesh.position.set(0, 4.9, 4.90);
  building.add(signMesh);

  return building;
}

export type OpenShopKind = 'pharmacy' | 'mudi' | 'recharge' | 'hotel';

/**
 * 14. ULTRA-REAL WALK-IN OPEN-SHUTTER DHAKA ROADSIDE SHOP ("খোলা দোকান")
 * Raised terrazzo plinth + concrete front steps, shutter side guide channels & rolled drum,
 * mosaic tiled floor, stocked interior wall backdrop, ceiling fan, type-specific 3D appliances & goods
 * (medicine showcase/fridge, candy jars/beverage cooler/rice sacks, bKash POS showcase, paratha tawa/tea kettle & curb bench),
 * seated shopkeeper + standing Dhaka customer, projecting side-blade sign, and 2nd-floor iron-grilled balcony.
 */
export function createDhakaOpenShopModel(
  textures: ProceduralTexturePack,
  variant = 0
): { mesh: THREE.Group; kind: OpenShopKind } {
  const kinds: OpenShopKind[] = ['pharmacy', 'mudi', 'recharge', 'hotel'];
  const idx = ((variant % kinds.length) + kinds.length) % kinds.length;
  const kind = kinds[idx];
  const s = Math.abs(variant);

  const shop = new THREE.Group();
  shop.add(createContactShadowMesh(textures.contactShadow, 8.8, 7.6));

  const wallColor =
    kind === 'pharmacy'
      ? 0xe2e8f0
      : kind === 'mudi'
        ? 0xf3e5c3
        : kind === 'recharge'
          ? 0xdce6f5
          : 0xebd7b0;
  const accentColor =
    kind === 'pharmacy'
      ? 0x059669
      : kind === 'mudi'
        ? 0xd97706
        : kind === 'recharge'
          ? 0xdb2777
          : 0xb91c1c;

  const outerWallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.84 });
  const trimWallMat = new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.78 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x525b66, roughness: 0.88 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.shopFloorTiles,
    roughness: 0.58,
  });
  const backInteriorMat = new THREE.MeshStandardMaterial({
    map: textures.openShopInteriors[idx],
    roughness: 0.76,
  });
  const innerSideMat = new THREE.MeshStandardMaterial({ color: 0xe6e1d4, roughness: 0.78 });
  const shutterMat = new THREE.MeshStandardMaterial({
    map: textures.corrugatedTin,
    color: 0x64748b,
    roughness: 0.45,
    metalness: 0.6,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.48,
    metalness: 0.62,
  });
  const counterMat = new THREE.MeshStandardMaterial({
    color: kind === 'pharmacy' ? 0x0f766e : kind === 'recharge' ? 0x1e293b : 0x78350f,
    roughness: 0.54,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.14,
    metalness: 0.35,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.8 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.78 });
  const tubeLightMat = new THREE.MeshStandardMaterial({ color: 0xf1ede0, roughness: 0.32 });

  const w = 6.5;
  const d = 4.7;
  const floorY = 0.28; // Flush 2cm above 0.26m Dhaka sidewalk -> zero Z-fighting/clipping
  const h = 4.05;

  // 1. Concrete Foundation Plinth, Mosaic Shop Floor & Two-Step Entrance Threshold
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, floorY, d + 0.16), plinthMat);
  plinth.position.set(0, floorY / 2, 0);
  plinth.receiveShadow = true;
  shop.add(plinth);

  const floorTile = new THREE.Mesh(new THREE.BoxGeometry(w - 0.32, 0.04, d - 0.14), floorMat);
  floorTile.position.set(0, floorY + 0.015, 0.05);
  floorTile.receiveShadow = true;
  shop.add(floorTile);

  // Two clean sidewalk approach steps (depth +Z outside open shutter bay)
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 0.78), plinthMat);
  step1.position.set(0, 0.21, d / 2 + 0.38);
  step1.receiveShadow = true;
  shop.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.10, 0.48), plinthMat);
  step2.position.set(0, 0.11, d / 2 + 0.88);
  step2.receiveShadow = true;
  shop.add(step2);

  // 2. Open-Front Structural Masonry Columns, Side Walls, Ceiling Soffit & High-Res Back Backdrop
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), innerSideMat);
  backWall.position.set(0, floorY + h / 2, -d / 2 + 0.14);
  shop.add(backWall);

  // Stocked realistic interior back mural aligned cleanly on interior wall face
  const backBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.72, h - 0.52), backInteriorMat);
  backBackdrop.position.set(0, floorY + h / 2 + 0.04, -d / 2 + 0.3);
  shop.add(backBackdrop);

  [-w / 2 + 0.18, w / 2 - 0.18].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, h, d), outerWallMat);
    sideWall.position.set(sx, floorY + h / 2, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    shop.add(sideWall);

    // Front concrete framing pier + steel C-channel shutter guide track
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.46, h, 0.42), trimWallMat);
    pier.position.set(sx * 0.98, floorY + h / 2, d / 2 - 0.06);
    shop.add(pier);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, h - 0.28, 0.12), darkIronMat);
    rail.position.set(sx - Math.sign(sx) * 0.24, floorY + (h - 0.28) / 2, d / 2 - 0.06);
    shop.add(rail);
  });

  // Exterior rainwater PVC drainpipe tucked down left corner pier
  const drainPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, h + 3.6, 6),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 })
  );
  drainPipe.position.set(-w / 2 - 0.06, floorY + (h + 3.6) / 2, d / 2 - 0.16);
  shop.add(drainPipe);

  // Ceiling slab + 2nd-floor Dhaka upper residential apartment with iron-grilled balcony & Gazi tank
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.32, d + 0.6), trimWallMat);
  roof.position.set(0, floorY + h + 0.14, 0.16);
  shop.add(roof);

  const upperBlock = new THREE.Mesh(
    new THREE.BoxGeometry(w, 3.6, d - 0.32),
    new THREE.MeshStandardMaterial({
      map: textures.heritageBrick,
      color: 0xe2cfb9,
      roughness: 0.86,
    })
  );
  upperBlock.position.set(0, floorY + h + 2.08, -0.16);
  upperBlock.castShadow = true;
  shop.add(upperBlock);

  const parapetCap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.3, d - 0.04), trimWallMat);
  parapetCap.position.set(0, floorY + h + 4.02, -0.16);
  shop.add(parapetCap);

  // Upper 2nd-floor Dhaka balcony slab, half-wall, iron grill & recessed sliding window
  const balcSlab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 1.05), trimWallMat);
  balcSlab.position.set(0.65, floorY + h + 0.36, d / 2 + 0.22);
  shop.add(balcSlab);

  const balcWall = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.56, 0.12), outerWallMat);
  balcWall.position.set(0.65, floorY + h + 0.7, d / 2 + 0.68);
  shop.add(balcWall);

  for (let gx = -0.8; gx <= 2.1; gx += 0.58) {
    const gBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 5), darkIronMat);
    gBar.position.set(gx, floorY + h + 1.62, d / 2 + 0.68);
    shop.add(gBar);
  }
  const balcRail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.06, 0.08), darkIronMat);
  balcRail.position.set(0.65, floorY + h + 2.3, d / 2 + 0.68);
  shop.add(balcRail);

  const upperWin = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.55), glassMat);
  upperWin.position.set(0.65, floorY + h + 1.55, d / 2 - 0.28);
  shop.add(upperWin);

  // Split AC outdoor box or Gazi rooftop water tank on upper apartment
  if (s % 2 === 0) {
    const acBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.46, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.52 })
    );
    acBox.position.set(-1.9, floorY + h + 1.75, d / 2 + 0.14);
    shop.add(acBox);
  }
  const gaziTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.72, 1.25, 10),
    new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? 0x111827 : 0x0369a1, roughness: 0.62 })
  );
  gaziTank.position.set(-1.6, floorY + h + 4.78, -0.6);
  shop.add(gaziTank);

  // 3. Rolled-up Corrugated Steel Shutter Drum, Lower Lip Apron & Center Pull Handle
  const shutterW = w - 0.72;
  const shutterDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, shutterW, 10), shutterMat);
  shutterDrum.rotation.z = Math.PI / 2;
  shutterDrum.position.set(0, floorY + h - 0.26, d / 2 - 0.06);
  shop.add(shutterDrum);

  // Hanging rolled-up shutter bottom apron + T-handle latch
  const shutterLip = new THREE.Mesh(new THREE.BoxGeometry(shutterW, 0.28, 0.06), shutterMat);
  shutterLip.position.set(0, floorY + h - 0.5, d / 2 - 0.02);
  shop.add(shutterLip);

  const pullHandle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.12), steelMat);
  pullHandle.position.set(0, floorY + h - 0.62, d / 2 + 0.02);
  shop.add(pullHandle);

  // 4. Indoor Ceiling Fan ("সিলিং ফ্যান") & Fluorescent Tube Batten Fixture
  const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 6), steelMat);
  fanRod.position.set(0.2, floorY + h - 0.22, -0.25);
  shop.add(fanRod);

  const fanHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.09, 10),
    new THREE.MeshStandardMaterial({ color: 0xd4d0c5, roughness: 0.45 })
  );
  fanHub.position.set(0.2, floorY + h - 0.44, -0.25);
  shop.add(fanHub);

  for (let b = 0; b < 3; b++) {
    const bladePivot = new THREE.Group();
    bladePivot.position.set(0.2, floorY + h - 0.44, -0.25);
    bladePivot.rotation.y = (b * Math.PI * 2) / 3 + 0.4;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.02, 0.13),
      new THREE.MeshStandardMaterial({ color: 0xe5e0d4, roughness: 0.45 })
    );
    blade.position.set(0.34, 0, 0);
    blade.rotation.x = 0.14;
    bladePivot.add(blade);
    shop.add(bladePivot);
  }

  const tubeHolder = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.12), darkIronMat);
  tubeHolder.position.set(0, floorY + h - 0.14, 0.95);
  shop.add(tubeHolder);

  const tube = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.055, 0.08), tubeLightMat);
  tube.position.set(0, floorY + h - 0.19, 0.95);
  shop.add(tube);

  // 5. Real 3D Side Shelving Racks + Merchandise Stocked Inside
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 });
  const itemColors =
    kind === 'pharmacy'
      ? [0xc4312d, 0x1d8a45, 0x2c66b8, 0xe8e4d8]
      : kind === 'mudi'
        ? [0xf97316, 0xfacc15, 0xdc2626, 0x16a34a]
        : kind === 'recharge'
          ? [0x0ea5e9, 0xec4899, 0xfacc15, 0x1e293b]
          : [0xd97706, 0xf59e0b, 0xef4444, 0xfef3c7];

  for (let row = 0; row < 3; row++) {
    const sy = floorY + 0.72 + row * 0.72;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w - 1.5, 0.07, 0.46), shelfMat);
    shelf.position.set(-0.32, sy, -d / 2 + 0.56);
    shop.add(shelf);

    for (let col = 0; col < 5; col++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.34, 0.24),
        new THREE.MeshStandardMaterial({
          color: itemColors[(row + col) % itemColors.length],
          roughness: 0.48,
        })
      );
      box.position.set(-2.05 + col * 0.85, sy + 0.20, -d / 2 + 0.54);
      shop.add(box);
    }
  }

  // 6. Glass-Topped Serving Counter with Interior Partition Shelf
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.92, 0.72), counterMat);
  counter.position.set(-0.25, floorY + 0.46, 0.76);
  counter.castShadow = true;
  shop.add(counter);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.06, 0.78), glassMat);
  counterTop.position.set(-0.25, floorY + 0.95, 0.76);
  shop.add(counterTop);

  // Recessed glass showcase window on counter front face showing goods inside!
  const showcaseInset = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.44, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.22, metalness: 0.45 })
  );
  showcaseInset.position.set(-0.25, floorY + 0.62, 1.11);
  shop.add(showcaseInset);

  // 7. Type-Specific Ultra-Real 3D Props & Appliances
  if (kind === 'pharmacy') {
    // Tall Glass-Door Medicine / Insulin Cooler Fridge on right wall
    const fridgeBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 2.05, 0.72),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 })
    );
    fridgeBody.position.set(2.38, floorY + 1.03, -1.15);
    shop.add(fridgeBody);

    const fridgeGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.48), glassMat);
    fridgeGlass.position.set(2.38, floorY + 1.18, -0.78);
    shop.add(fridgeGlass);

    // Medicine syrup bottles & prescription pad sitting on counter
    for (let b = 0; b < 4; b++) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.18, 7),
        new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? 0x16a34a : 0x991b1b, roughness: 0.35 })
      );
      bottle.position.set(-1.6 + b * 0.2, floorY + 1.07, 0.84);
      shop.add(bottle);
    }
    const rxPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.03, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
    );
    rxPad.position.set(0.35, floorY + 1.0, 0.78);
    shop.add(rxPad);
  } else if (kind === 'mudi') {
    // Standing Beverage Cooler Fridge on right side
    const cooler = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 2.08, 0.74),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42 })
    );
    cooler.position.set(2.38, floorY + 1.04, -1.15);
    shop.add(cooler);

    const coolerDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.52), glassMat);
    coolerDoor.position.set(2.38, floorY + 1.16, -0.77);
    shop.add(coolerDoor);

    // 3 Clear Plastic Candy/Biscuit Jars ("বয়াম") with colored screw caps along counter
    const lidColors = [0xdc2626, 0x2563eb, 0x16a34a];
    for (let j = 0; j < 3; j++) {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.1, 0.24, 9),
        new THREE.MeshStandardMaterial({ color: 0xe5d3a1, roughness: 0.35 })
      );
      jar.position.set(-1.8 + j * 0.32, floorY + 1.1, 0.84);
      shop.add(jar);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.115, 0.05, 9),
        new THREE.MeshStandardMaterial({ color: lidColors[j], roughness: 0.45 })
      );
      lid.position.set(-1.8 + j * 0.32, floorY + 1.24, 0.84);
      shop.add(lid);
    }

    // Two Open Rolled Jute Gunny Sacks of Rice & Dal ("চালের বস্তা") on front left doorway
    const sackMat = new THREE.MeshStandardMaterial({ color: 0x9a7b4f, roughness: 0.92 });
    const riceMat = new THREE.MeshStandardMaterial({ color: 0xf5f5dc, roughness: 0.85 });
    const dalMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.85 });
    [-2.42, -1.82].forEach((sx, si) => {
      const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.62, 8), sackMat);
      sack.position.set(sx, floorY + 0.31, 1.72);
      shop.add(sack);
      const grainTop = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), si === 0 ? riceMat : dalMat);
      grainTop.position.set(sx, floorY + 0.6, 1.72);
      shop.add(grainTop);
    });

    // Hanging Banana Bunch ("কলার কাঁদি") near left doorway hook
    const bananaMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const bananaBunch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.42, 7), bananaMat);
    bananaBunch.position.set(2.38, floorY + 2.38, d / 2 - 0.25);
    shop.add(bananaBunch);
  } else if (kind === 'recharge') {
    // Counter Desktop POS Monitor & Barcode Stand + Stacked Smartphone Display Boxes
    const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), darkIronMat);
    monStand.position.set(-1.2, floorY + 1.1, 0.72);
    shop.add(monStand);
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.05), darkIronMat);
    monitor.position.set(-1.2, floorY + 1.32, 0.72);
    shop.add(monitor);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
    );
    screen.position.set(-1.2, floorY + 1.32, 0.69);
    screen.rotation.y = Math.PI;
    shop.add(screen);

    // Tall Side Mobile Accessory Display Stand on right floor
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.85, 0.62), darkIronMat);
    rack.position.set(2.38, floorY + 0.93, -0.9);
    shop.add(rack);
  } else {
    // Tea Hotel: Sizzling Iron Paratha Tawa Stove + Shiny Brass/Steel Samovar Kettle + Glass Singara Box + Curb Bench!
    const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 0.72), steelMat);
    stoveBody.position.set(2.25, floorY + 0.44, 0.74);
    shop.add(stoveBody);

    const tawa = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.05, 12), darkIronMat);
    tawa.position.set(2.25, floorY + 0.91, 0.74);
    shop.add(tawa);

    const kettle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.25, 0.46, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 })
    );
    kettle.position.set(1.55, floorY + 1.2, 0.74);
    shop.add(kettle);

    // Glass Singara & Paratha Food Display Box on counter left
    const foodCase = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.48, 0.44), glassMat);
    foodCase.position.set(-1.55, floorY + 1.21, 0.78);
    shop.add(foodCase);
    for (let sg = 0; sg < 4; sg++) {
      const singara = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.14, 4),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
      );
      singara.position.set(-1.82 + sg * 0.18, floorY + 1.07, 0.78);
      shop.add(singara);
    }

    // Wooden Sidewalk Customer Bench outside right under the awning
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.46), woodMat);
    benchSeat.position.set(-0.9, 0.64, d / 2 + 1.48);
    shop.add(benchSeat);
    [-1.75, -0.05].forEach((bx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.4), woodMat);
      leg.position.set(bx, 0.45, d / 2 + 1.48);
      shop.add(leg);
    });
  }

  // 8. Detailed Seated Shopkeeper ("দোকানের গদিতে বসা দোকানদার") inside behind counter!
  const shopkeeper = createSeatedShopkeeperModel(kind, variant, textures, true);
  shopkeeper.position.set(-0.22, floorY + 0.04, 0.02);
  shop.add(shopkeeper);

  // Standing Dhaka Customer ("দোকানের সামনে দাঁড়ানো ক্রেতা") outside counter on alternating shops
  if (s % 2 === 0) {
    const cust = new THREE.Group();
    const custSkin = new THREE.MeshStandardMaterial({
      color: [0xc68642, 0xb5743c, 0xd99b78][s % 3],
      roughness: 0.72,
    });
    const custShirt = new THREE.MeshStandardMaterial({
      color: [0x1d4ed8, 0x0f766e, 0xbe123c, 0xf8fafc][s % 4],
      roughness: 0.74,
    });
    const custPant = new THREE.MeshStandardMaterial({
      map: s % 3 === 0 ? textures.lungis[s % textures.lungis.length] : undefined,
      color: s % 3 === 0 ? 0xffffff : 0x1e293b,
      roughness: 0.82,
    });

    [-0.09, 0.09].forEach((lx) => {
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.78, 6), custPant);
      cLeg.position.set(lx, 0.39, 0);
      cust.add(cLeg);
    });
    const cTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), custShirt);
    cTorso.position.set(0, 1.06, 0);
    cust.add(cTorso);
    const cArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 6), custSkin);
    cArm.rotation.x = Math.PI / 2 - 0.35;
    cArm.position.set(0.22, 1.12, -0.2);
    cust.add(cArm);
    const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.145, 9, 8), custSkin);
    cHead.position.set(0, 1.48, 0);
    cust.add(cHead);
    const cHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.54),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86 })
    );
    cHair.position.set(0, 1.49, 0.01);
    cust.add(cHair);

    cust.scale.setScalar(0.84);
    cust.position.set(0.75, floorY + 0.02, 1.56);
    cust.rotation.y = -0.22; // Facing shopkeeper across counter
    shop.add(cust);
  }

  // Hanging colorful snack/chips sachets ("দোকানে ঝোলানো চিপস ও শ্যাম্পুর প্যাকেট") in open doorway
  if (kind === 'mudi' || kind === 'recharge') {
    for (let p = 0; p < 6; p++) {
      const sachet = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.32, 0.04),
        new THREE.MeshStandardMaterial({ color: itemColors[p % itemColors.length], roughness: 0.42 })
      );
      sachet.position.set(
        -2.42 + (p < 3 ? (p % 2) * 0.26 : 4.35 + ((p - 3) % 2) * 0.26),
        floorY + 2.38 - Math.floor((p % 3)) * 0.36,
        d / 2 - 0.14
      );
      shop.add(sachet);
    }
  }

  // 9. Slanted Corrugated / Striped Awning + Triangular Steel Brackets + Hanging Shade Flap
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.44, 0.11, 1.72),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.65 })
  );
  awning.position.set(0, floorY + 3.22, d / 2 + 0.78);
  awning.rotation.x = 0.24;
  shop.add(awning);

  const awningFlap = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.44, 0.28, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.72 })
  );
  awningFlap.position.set(0, floorY + 2.89, d / 2 + 1.6);
  shop.add(awningFlap);

  [-w * 0.44, w * 0.44].forEach((bx) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.45), darkIronMat);
    bracket.position.set(bx, floorY + 2.94, d / 2 + 0.68);
    bracket.rotation.x = 0.24;
    shop.add(bracket);
  });

  // 10. Steel-Framed Main "খোলা দোকান" Fascia Signboard + Physical Lamp Arm Hoods + Projecting Side-Blade Sign
  const signBracketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.5 });
  [-w * 0.36, w * 0.36].forEach((bx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.56), signBracketMat);
    strut.position.set(bx, floorY + h + 0.32, d / 2 + 0.24);
    shop.add(strut);
  });

  const signBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, 1.36, 0.1), signBracketMat);
  signBack.position.set(0, floorY + h + 0.42, d / 2 + 0.52);
  shop.add(signBack);

  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.22, 1.24, 0.06),
    new THREE.MeshStandardMaterial({ map: textures.openShopSigns[idx], roughness: 0.56 })
  );
  signMesh.position.set(0, floorY + h + 0.42, d / 2 + 0.58);
  shop.add(signMesh);

  // Two compact physical signboard lamp goose-neck brackets (zero glow/bloom!)
  [-1.8, 1.8].forEach((lx) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.45), darkIronMat);
    arm.position.set(lx, floorY + h + 1.15, d / 2 + 0.72);
    shop.add(arm);
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.12, 8), darkIronMat);
    hood.position.set(lx, floorY + h + 1.09, d / 2 + 0.92);
    hood.rotation.x = 0.45;
    shop.add(hood);
  });

  // Double-sided projecting side blade sign ("খোলা ফার্মেসি / বিকাশ / চা") visible down the avenue!
  const bladeStrut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.75), darkIronMat);
  bladeStrut.position.set(-w / 2 - 0.12, floorY + 2.85, d / 2 + 0.48);
  shop.add(bladeStrut);

  const bladeSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.45, 0.78),
    new THREE.MeshStandardMaterial({ map: textures.openShopBladeSigns[idx], roughness: 0.54 })
  );
  bladeSign.position.set(-w / 2 - 0.12, floorY + 2.22, d / 2 + 0.62);
  shop.add(bladeSign);

  return { mesh: shop, kind };
}

/**
 * 15. NEW BUILDING VARIETY: DHAKA BOUTIQUE HOTEL & CONVENTION TOWER
 * ("হোটেল পূর্বাণী ও কনভেনশন সেন্টার / সোনারগাঁও গ্র্যান্ড স্যুইটস")
 * Sandstone limestone piers, bronze-tinted curtain glazing on all 4 walls, stepped rooftop sky-lounge,
 * grand porte-cochere driveway awning with red carpet & bollards, and glowing crown sign.
 */
export function createBoutiqueHotelConventionModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const hotel = new THREE.Group();
  hotel.add(createContactShadowMesh(textures.contactShadow, 21, 16));

  if (!cachedBoutiqueHotelSigns) {
    cachedBoutiqueHotelSigns = [
      makeSignTex(
        '#451a03',
        '#facc15',
        'হোটেল পূর্বাণী ও কনভেনশন হল',
        'আবাসিক স্যুইটস • ব্যাংকুয়েট ও কর্পোরেট সেমিনার',
        'HOTEL PURBANI & CONVENTION CENTER',
        false
      ),
      makeSignTex(
        '#1e1b4b',
        '#fbbf24',
        'হোটেল ইন্টারকন্টিনেন্টাল স্যুইটস',
        'রয়্যাল ডাইনিং • রুফটপ লাউঞ্জ • ভিআইপি কনভেনশন',
        'DHAKA GRAND HERITAGE HOTEL & SUITES',
        false
      ),
      makeSignTex(
        '#064e3b',
        '#fde047',
        'গুলশান গ্র্যান্ড পার্ক রেসিডেন্স',
        'এক্সিকিউটিভ অফিস • অডিটোরিয়াম • কার পার্কিং',
        'GRAND PARK CONVENTION & BUSINESS HOTEL',
        false
      ),
    ];
  }

  const v = Math.abs(variant);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0xe7dcc8 : 0xd6d3d1,
    roughness: 0.72,
  });
  const bronzeGlassMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0x78350f : 0x0f766e,
    roughness: 0.14,
    metalness: 0.78,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.65 });
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.88 });

  const width = 16.2;
  const depth = 11.2;
  const height = 19.2 + (v % 2) * 3.0;

  // Main tower core
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), stoneMat);
  body.position.set(0, height / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  hotel.add(body);

  // Full 4-sided bronze glazed facade strip + vertical sandstone piers
  const glassCore = new THREE.Mesh(new THREE.BoxGeometry(width - 2.2, height - 5.2, depth + 0.16), bronzeGlassMat);
  glassCore.position.set(0, 4.4 + (height - 5.2) / 2, 0);
  hotel.add(glassCore);

  const sideGlassCore = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, height - 5.2, depth - 2.6), bronzeGlassMat);
  sideGlassCore.position.set(0, 4.4 + (height - 5.2) / 2, 0);
  hotel.add(sideGlassCore);

  for (let px = -width / 2 + 1.0; px <= width / 2 - 1.0; px += 3.55) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.65, height, depth + 0.36), stoneMat);
    pier.position.set(px, height / 2, 0);
    hotel.add(pier);
  }

  for (let fy = 4.6; fy < height - 1.5; fy += 3.1) {
    const spandrel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.32, 0.32, depth + 0.32), stoneMat);
    spandrel.position.set(0, fy, 0);
    hotel.add(spandrel);
  }

  // Grand Ground Porte-Cochere Entrance Awning, Red Carpet & Brass Bollards
  const porteCochere = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.52, 4.2), darkBaseMat);
  porteCochere.position.set(0, 3.85, depth / 2 + 2.0);
  hotel.add(porteCochere);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.16, 4.35), goldMat);
  goldTrim.position.set(0, 4.12, depth / 2 + 2.0);
  hotel.add(goldTrim);

  [-4.2, 4.2].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.85, 10), stoneMat);
    col.position.set(cx, 1.925, depth / 2 + 3.75);
    hotel.add(col);
  });

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 4.4), carpetMat);
  carpet.position.set(0, 0.025, depth / 2 + 2.1);
  hotel.add(carpet);

  // Rooftop Sky-Lounge Pavilion & Glowing Hotel Crown Signboard
  const skyLounge = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.2, 7.4), bronzeGlassMat);
  skyLounge.position.set(0, height + 1.6, 0);
  hotel.add(skyLounge);

  const loungeRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 8.4), goldMat);
  loungeRoof.position.set(0, height + 3.35, 0);
  hotel.add(loungeRoof);

  const signTex = cachedBoutiqueHotelSigns[v % cachedBoutiqueHotelSigns.length];
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 2.35, 0.18),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.52 })
  );
  signMesh.position.set(0, height - 1.35, depth / 2 + 0.25);
  hotel.add(signMesh);

  return hotel;
}

let cachedConstructionSigns: THREE.CanvasTexture[] | null = null;
let cachedCinemaSign: THREE.CanvasTexture | null = null;
let cachedCoachingSigns: THREE.CanvasTexture[] | null = null;
let cachedMosqueSign: THREE.CanvasTexture | null = null;

/**
 * 16. MEGA HIGH-RISE CONSTRUCTION SITE WITH TOWER CRANE
 * ("নির্মাণাধীন বহুতল টাওয়ার ও ক্রেন প্রজেক্ট")
 */
export function createTowerCraneConstructionSiteModel(
  textures: ProceduralTexturePack,
  variant = 0,
  includeCrane = false
): THREE.Group {
  const site = new THREE.Group();
  const v = Math.abs(variant);
  site.add(createContactShadowMesh(textures.contactShadow, 21, 16));

  if (!cachedConstructionSigns) {
    cachedConstructionSigns = [
      makeSignTex(
        '#713f12',
        '#facc15',
        'সাবধান! বহুতল ভবনের নির্মাণ কাজ চলছে',
        'প্রজেক্ট: রূপায়ণ — নূরজাহান টাওয়ার (১২ তলা)',
        'UNDER CONSTRUCTION · WEAR SAFETY HELMET',
        false
      ),
      makeSignTex(
        '#1e3a8a',
        '#fbbf24',
        'নির্মাণাধীন বাণিজ্যিক প্লাজা ও কার পার্কিং',
        'আশিকুর ডেভেলপার্স লিঃ • প্রবেশ নিষেধ',
        'HIGH-RISE RCC PROJECT IN PROGRESS',
        false
      ),
    ];
  }

  const rccMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 });
  const rawBrickMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBrick,
    color: 0xb94a2b,
    roughness: 0.9,
  });
  const tinFenceMat = new THREE.MeshStandardMaterial({
    map: textures.corrugatedTin,
    color: v % 2 === 0 ? 0x1d4ed8 : 0xca8a04,
    roughness: 0.45,
    metalness: 0.55,
  });
  const craneYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.42,
    metalness: 0.45,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.5,
    metalness: 0.7,
  });
  const safetyNetMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.85,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0x9a6d38, roughness: 0.85 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xb8864d, roughness: 0.95 });

  const width = 14.4;
  const depth = 10.6;
  const floors = 6 + (v % 2);
  const floorH = 2.9;

  // Perimeter corrugated tin site hoarding around the front & sides
  const frontFence = new THREE.Mesh(new THREE.BoxGeometry(width + 1.4, 2.3, 0.14), tinFenceMat);
  frontFence.position.set(0, 1.15, depth / 2 + 1.15);
  site.add(frontFence);

  const siteSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, 1.85),
    new THREE.MeshStandardMaterial({ map: cachedConstructionSigns[v % cachedConstructionSigns.length], roughness: 0.65 })
  );
  siteSign.position.set(0, 1.25, depth / 2 + 1.24);
  site.add(siteSign);

  // Stacked red brick & coarse sand heap inside hoarding corner
  const sandHeap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.25, 8), sandMat);
  sandHeap.position.set(-4.6, 0.62, depth / 2 + 0.25);
  site.add(sandHeap);

  const brickStack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.4), rawBrickMat);
  brickStack.position.set(4.5, 0.58, depth / 2 + 0.3);
  site.add(brickStack);

  // Multi-level unfinished concrete tower slabs & column skeleton (only inner brick core casts main shadow for speed)
  for (let f = 0; f < floors; f++) {
    const slabY = f * floorH;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.26, depth), rccMat);
    slab.position.set(0, slabY + 0.13, 0);
    slab.receiveShadow = true;
    site.add(slab);

    [-width / 2 + 0.45, -2.2, 2.2, width / 2 - 0.45].forEach((cx) => {
      [-depth / 2 + 0.45, depth / 2 - 0.45].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, floorH, 0.5), rccMat);
        col.position.set(cx, slabY + floorH / 2, cz);
        site.add(col);
      });
    });

    if (f < floors - 2) {
      const brickCore = new THREE.Mesh(
        new THREE.BoxGeometry(width - 1.4, floorH - 0.3, depth - 1.5),
        rawBrickMat
      );
      brickCore.position.set(0, slabY + floorH / 2, -0.2);
      if (f === 0) brickCore.castShadow = true;
      site.add(brickCore);
    }
  }

  const topY = floors * floorH;
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.28, depth), rccMat);
  roofSlab.position.set(0, topY, 0);
  site.add(roofSlab);

  // Green construction safety netting + bamboo exterior poles
  const netFront = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.4, topY - 2.6),
    safetyNetMat
  );
  netFront.position.set(0, (topY + 2.6) / 2, depth / 2 + 0.55);
  site.add(netFront);

  for (let bx = -width / 2 + 0.4; bx <= width / 2 - 0.4; bx += 2.6) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, topY + 0.6, 5), bambooMat);
    pole.position.set(bx, (topY + 0.6) / 2, depth / 2 + 0.62);
    site.add(pole);
  }

  // Jutting rusty steel rebar rods on top deck
  [-width / 2 + 0.45, -2.2, 2.2, width / 2 - 0.45].forEach((cx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 5), darkSteelMat);
    rod.position.set(cx, topY + 0.85, depth / 2 - 0.45);
    site.add(rod);
  });

  // Suspended Hanging Construction Workers on exterior swing-stages & rope bosun seats!
  const cradleFront = createSuspendedWorkersRig(textures, v, 3.0, 7.6, topY, false);
  cradleFront.position.set(v % 2 === 0 ? -2.4 : 2.4, 0, depth / 2 + 1.15);
  site.add(cradleFront);

  const cradleUpper = createSuspendedWorkersRig(textures, v + 1, 2.6, topY - 5.2, topY, false);
  cradleUpper.position.set(v % 2 === 0 ? 2.6 : -2.6, 0, depth / 2 + 1.15);
  site.add(cradleUpper);

  const sideSeat = createSuspendedWorkersRig(textures, v + 2, 0.8, 9.2, topY, true);
  sideSeat.rotation.y = Math.PI / 2;
  sideSeat.position.set(width / 2 + 0.58, 0, 0.6);
  site.add(sideSeat);

  // Towering Yellow Steel Tower Crane ONLY when explicitly enabled (rare landmark skyline crane)
  if (includeCrane) {
    const craneX = v % 2 === 0 ? 3.2 : -3.2;
    const craneZ = -1.2;
    const mastH = topY + 9.2;
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.95, mastH, 0.95), craneYellowMat);
    mast.position.set(craneX, mastH / 2, craneZ);
    site.add(mast);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.55, 1.6), darkSteelMat);
    cab.position.set(craneX + 0.5, mastH - 0.4, craneZ);
    site.add(cab);

    const jibPivot = new THREE.Group();
    jibPivot.position.set(craneX, mastH + 0.55, craneZ);
    jibPivot.rotation.y = v % 2 === 0 ? 0.55 : -0.65;

    const boom = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.65, 0.72), craneYellowMat);
    boom.position.set(2.4, 0, 0);
    jibPivot.add(boom);

    const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.15), darkSteelMat);
    counterWeight.position.set(-4.2, -0.15, 0);
    jibPivot.add(counterWeight);

    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.5, 4), craneYellowMat);
    apex.position.set(0, 1.45, 0);
    jibPivot.add(apex);

    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.2, 5), darkSteelMat);
    cable.position.set(7.6, -2.6, 0);
    jibPivot.add(cable);

    const loadBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 0.35), darkSteelMat);
    loadBeam.position.set(7.6, -5.2, 0);
    jibPivot.add(loadBeam);

    site.add(jibPivot);
  } else {
    // Compact Dhaka rooftop material hoist davit arm ("মসলা তোলার পুলি ও কপিকল")
    const hoistMast = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.8, 0.26), darkSteelMat);
    hoistMast.position.set(2.8, topY + 1.4, depth / 2 - 0.8);
    site.add(hoistMast);
    const hoistArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 2.2), craneYellowMat);
    hoistArm.position.set(2.8, topY + 2.6, depth / 2 + 0.1);
    site.add(hoistArm);
  }

  return site;
}

/**
 * 17. ACTIVE RENOVATION & BAMBOO SCAFFOLDING COMMERCIAL BUILDING
 * ("মেরামত ও প্লাস্টার নির্মাণ ভবন")
 */
export function createRenovationScaffoldingBuildingModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const bldg = new THREE.Group();
  const v = Math.abs(variant);
  bldg.add(createContactShadowMesh(textures.contactShadow, 18, 14));

  const plasterMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0xcbd5e1 : 0xd6c7b4,
    roughness: 0.9,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBrick,
    color: 0xc25435,
    roughness: 0.88,
  });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 });
  const tarpBlueMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0x1d4ed8 : 0xea580c,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25 });

  const width = 13.4;
  const depth = 9.4;
  const height = 13.2 + (v % 2) * 3.0;

  const core = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), plasterMat);
  core.position.set(0, height / 2, 0);
  core.castShadow = true;
  core.receiveShadow = true;
  bldg.add(core);

  // Raw exposed brick patch awaiting fresh Dhaka wall plaster
  const rawPatch = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.56, height * 0.58, depth + 0.12),
    brickMat
  );
  rawPatch.position.set(-width * 0.16, height * 0.52, 0);
  bldg.add(rawPatch);

  // Ground operating hardware/cement shop
  const shopTex = textures.dhakaShopfrontGround[v % textures.dhakaShopfrontGround.length];
  const shop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.2, 2.7),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.75 })
  );
  shop.position.set(0, 1.45, depth / 2 + 0.08);
  bldg.add(shop);

  // Exterior wrap-around bamboo scaffolding poles & work planks
  for (let bx = -width / 2; bx <= width / 2; bx += 2.15) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, height + 0.8, 5), bambooMat);
    post.position.set(bx, (height + 0.8) / 2, depth / 2 + 0.92);
    bldg.add(post);
  }
  for (let by = 3.5; by < height; by += 3.1) {
    const ledger = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, width + 0.6, 5),
      bambooMat
    );
    ledger.rotation.z = Math.PI / 2;
    ledger.position.set(0, by, depth / 2 + 0.94);
    bldg.add(ledger);
  }

  // Draped waterproof blue/orange builder tarpaulin sheet across upper scaffold
  const tarp = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.62, 5.4), tarpBlueMat);
  tarp.position.set(width * 0.14, height - 3.6, depth / 2 + 0.88);
  bldg.add(tarp);

  // Hanging Exterior Wall Painters & Plasterers on suspended cradle + bosun seat!
  const frontPainters = createSuspendedWorkersRig(textures, v + 1, 2.8, 7.2, height, false);
  frontPainters.position.set(-width * 0.16, 0, depth / 2 + 1.42);
  bldg.add(frontPainters);

  const sidePainter = createSuspendedWorkersRig(textures, v + 4, 0.8, 9.4, height, true);
  sidePainter.rotation.y = Math.PI / 2;
  sidePainter.position.set(width / 2 + 0.56, 0, -0.5);
  bldg.add(sidePainter);

  // Cement mixer drum & side windows
  const mixer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.42, 1.1, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  );
  mixer.rotation.z = 0.65;
  mixer.position.set(3.8, 0.65, depth / 2 + 0.7);
  bldg.add(mixer);

  addBuildingSideWindows(bldg, width, depth, [5.0, 8.2, 11.4], [-2.2, 2.2], 1.7, 1.35, plasterMat, glassMat);
  return bldg;
}

/**
 * 18. RETRO DHAKA CINEMA HALL ("বলাকা / মধুমিতা সিনেমা হল")
 */
export function createDhakaCinemaHallModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const cinema = new THREE.Group();
  const v = Math.abs(variant);
  cinema.add(createContactShadowMesh(textures.contactShadow, 20, 15));

  if (!cachedCinemaSign) {
    cachedCinemaSign = makeSignTex(
      '#7f1d1d',
      '#fde047',
      'বলাকা ও মধুমিতা সিনেপ্লেক্স',
      'মেগা বাম্পার হিট বাংলা ছায়াছবি চলছে • ডিসি ও ব্যালকনি',
      'BALAKA CINEMA HALL · DAILY 4 SHOWS',
      false
    );
  }

  const wallMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0xf3e8d2 : 0xe2e8f0,
    roughness: 0.76,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.6 });
  const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.5 });

  const width = 15.6;
  const depth = 11.4;
  const height = 14.2;

  const hallBody = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  hallBody.position.set(0, height / 2, 0);
  hallBody.castShadow = true;
  hallBody.receiveShadow = true;
  cinema.add(hallBody);

  // Vertical Art-Deco fluted facade fins
  for (let fx = -6.4; fx <= 6.4; fx += 3.2) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, height + 0.6, 0.55), trimMat);
    fin.position.set(fx, height / 2 + 0.3, depth / 2 + 0.2);
    cinema.add(fin);
  }

  // Sweeping Cinema Marquee Canopy with glowing bulb studs
  const marquee = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.95, 3.2), trimMat);
  marquee.position.set(0, 4.1, depth / 2 + 1.4);
  cinema.add(marquee);

  const marqueeTrim = new THREE.Mesh(new THREE.BoxGeometry(width - 1.0, 0.18, 3.32), goldMat);
  marqueeTrim.position.set(0, 4.58, depth / 2 + 1.4);
  cinema.add(marqueeTrim);

  // Giant Upper Hand-Painted Movie Billboard Facade
  const posterTex = textures.billboards[v % textures.billboards.length];
  const movieBoard = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 5.2, 0.22),
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.68 })
  );
  movieBoard.position.set(0, 8.6, depth / 2 + 0.26);
  cinema.add(movieBoard);

  // Rooftop Cinema Crown Sign
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 2.3, 0.3),
    new THREE.MeshStandardMaterial({ map: cachedCinemaSign, roughness: 0.58 })
  );
  crown.position.set(0, height + 1.15, depth / 2 - 0.3);
  cinema.add(crown);

  // Ticket booth glass bays at ground entrance
  const entryGlass = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.2, 0.3), darkGlassMat);
  entryGlass.position.set(0, 1.6, depth / 2 + 0.08);
  cinema.add(entryGlass);

  return cinema;
}

/**
 * 19. DHAKA DIAGNOSTIC & UNIVERSITY COACHING HUB
 * ("পপুলার ডায়াগনস্টিক ও বিশ্ববিদ্যালয় ভর্তি কোচিং ভবন")
 */
export function createDhakaCoachingDiagnosticModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const hub = new THREE.Group();
  const v = Math.abs(variant);
  hub.add(createContactShadowMesh(textures.contactShadow, 18, 14));

  if (!cachedCoachingSigns) {
    cachedCoachingSigns = [
      makeSignTex(
        '#0c4a6e',
        '#38bdf8',
        'পপুলার ডায়াগনস্টিক ও মেডিকেল সেন্টার',
        '২৪ ঘণ্টা প্যাথলজি • ডিজিটাল এক্স-রে ও বিশেষজ্ঞ চেম্বার',
        'DIAGNOSTIC & SPECIALIST CONSULTATION',
        true
      ),
      makeSignTex(
        '#3b0764',
        '#facc15',
        'ইউনিভার্সিটি ভর্তি ও বিসিএস কোচিং',
        'মেডিকেল · ইঞ্জিনিয়ারিং · ঢাবি স্পেশাল ব্যাচ ভর্তি চলছে',
        'DHAKA ADMISSION & ACADEMIC COACHING HUB',
        false
      ),
    ];
  }

  const wallMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0xd9dfe6 : 0xcfdbe8,
    roughness: 0.78,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: v % 2 === 0 ? 0x0e6e9e : 0x413ba8,
    roughness: 0.62,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x131d2e,
    roughness: 0.2,
    metalness: 0.58,
  });
  const acMat = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.52 });

  const width = 13.6;
  const depth = 9.8;
  const height = 16.5;

  const core = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  core.position.set(0, height / 2, 0);
  core.castShadow = true;
  core.receiveShadow = true;
  hub.add(core);

  // Stone base plinth + structural corner RC pilasters
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.28, 0.45, depth + 0.28),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
  plinth.position.set(0, 0.225, 0);
  hub.add(plinth);

  [-width / 2 + 0.35, width / 2 - 0.35].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.68, height, depth + 0.16), trimMat);
    pil.position.set(px, height / 2, 0);
    hub.add(pil);
  });

  // Full-height glazed stairwell core on right side
  const stairGlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, height - 1.2, depth + 0.24), glassMat);
  stairGlass.position.set(width / 2 - 1.8, height / 2, 0);
  hub.add(stairGlass);

  // Stacked iconic Dhaka facade billboards across 2nd & 4th floor levels
  const boardA = new THREE.Mesh(
    new THREE.BoxGeometry(9.4, 2.25, 0.22),
    new THREE.MeshStandardMaterial({ map: cachedCoachingSigns[0], roughness: 0.58 })
  );
  boardA.position.set(-1.1, 6.2, depth / 2 + 0.18);
  hub.add(boardA);

  const boardB = new THREE.Mesh(
    new THREE.BoxGeometry(9.4, 2.25, 0.22),
    new THREE.MeshStandardMaterial({ map: cachedCoachingSigns[1], roughness: 0.58 })
  );
  boardB.position.set(-1.1, 11.4, depth / 2 + 0.18);
  hub.add(boardB);

  // Ground shutters + colorful corner accent band
  const shopTex = textures.dhakaShopfrontGround[(v + 1) % textures.dhakaShopfrontGround.length];
  const groundShop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 3.6, 2.7),
    new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.72 })
  );
  groundShop.position.set(-1.1, 1.45, depth / 2 + 0.1);
  hub.add(groundShop);

  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.45, depth + 0.4), trimMat);
  roofTrim.position.set(0, height + 0.22, 0);
  hub.add(roofTrim);

  addBuildingSideWindows(
    hub,
    width,
    depth,
    [4.6, 8.2, 11.8, 14.8],
    [-2.4, 1.6],
    1.85,
    1.45,
    trimMat,
    glassMat,
    acMat
  );
  return hub;
}

/**
 * 20. NEIGHBOURHOOD JAME MASJID OVER GROUND ARCADE
 * ("বায়তুল আমান জামে মসজিদ ও মার্কেট কমপ্লেক্স")
 */
export function createDhakaCommunityMosqueArcadeModel(
  textures: ProceduralTexturePack,
  variant = 0
): THREE.Group {
  const masjid = new THREE.Group();
  const v = Math.abs(variant);
  masjid.add(createContactShadowMesh(textures.contactShadow, 19, 15));

  if (!cachedMosqueSign) {
    cachedMosqueSign = makeSignTex(
      '#064e3b',
      '#fde047',
      'বায়তুল আমান জামে মসজিদ ও কমপ্লেক্স',
      'নিচতলা মসজিদ মার্কেট • ২য় ও ৩য় তলা নামাজের স্থান',
      'BAITUL AMAN JAME MASJID & MARKET',
      false
    );
  }

  const whiteMarbleMat = new THREE.MeshStandardMaterial({ color: 0xe6e2d8, roughness: 0.7 });
  const greenMosaicMat = new THREE.MeshStandardMaterial({
    map: textures.mosqueMosaic,
    color: v % 2 === 0 ? 0x059669 : 0x0284c7,
    roughness: 0.45,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.72 });
  const darkArchMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });

  const width = 14.2;
  const depth = 10.6;
  const height = 10.8;

  // Main mosque prayer hall & ground arcade block
  const hall = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), whiteMarbleMat);
  hall.position.set(0, height / 2, 0);
  hall.castShadow = true;
  hall.receiveShadow = true;
  masjid.add(hall);

  // Decorative Islamic mosaic band & arched openings on facade
  const band = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.9, depth + 0.2), greenMosaicMat);
  band.position.set(0, height - 1.1, 0);
  masjid.add(band);

  for (let ax = -4.6; ax <= 4.6; ax += 3.05) {
    const winArch = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.8, 0.2), darkArchMat);
    winArch.position.set(ax, 6.2, depth / 2 + 0.08);
    masjid.add(winArch);
  }

  const groundShop = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.6, 2.7),
    new THREE.MeshStandardMaterial({
      map: textures.dhakaShopfrontGround[(v + 2) % textures.dhakaShopfrontGround.length],
      roughness: 0.72,
    })
  );
  groundShop.position.set(0, 1.45, depth / 2 + 0.08);
  masjid.add(groundShop);

  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 1.55, 0.16),
    new THREE.MeshStandardMaterial({ map: cachedMosqueSign, roughness: 0.6 })
  );
  signMesh.position.set(0, 3.65, depth / 2 + 0.18);
  masjid.add(signMesh);

  // Central bulbous dome & gold crescent spire
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.25, 1.4, 16), whiteMarbleMat);
  drum.position.set(0, height + 0.7, 0);
  masjid.add(drum);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(3.0, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    greenMosaicMat
  );
  dome.position.set(0, height + 1.3, 0);
  masjid.add(dome);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.5, 8), goldMat);
  spire.position.set(0, height + 4.4, 0);
  masjid.add(spire);

  // Twin slender front corner minarets
  [-width / 2 + 0.9, width / 2 - 0.9].forEach((mx) => {
    const minaret = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.75, 16.4, 12), whiteMarbleMat);
    minaret.position.set(mx, 8.2, depth / 2 - 0.8);
    masjid.add(minaret);

    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.82, 0.35, 12), greenMosaicMat);
    balcony.position.set(mx, 13.6, depth / 2 - 0.8);
    masjid.add(balcony);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.9, 12), goldMat);
    cap.position.set(mx, 17.3, depth / 2 - 0.8);
    masjid.add(cap);
  });

  return masjid;
}


