import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ProceduralTexturePack } from './textures';

export type ProtestStage = 'standoff' | 'clash';

export interface ProtestSlotSpec {
  faction: 0 | 1; // 0 = Awami League ("শেখ হাসিনা আসবে!"), 1 = BNP ("শেখ হাসিনা আসবে না!")
  localX: number;
  localZ: number;
  pocketX: number;
  pocketZ: number;
  pairRoleOffset: number; // -0.58 for faction 0, +0.58 for faction 1 in paired duels
  pairIndex: number; // 0..17 if paired 1v1 brawler, -1 otherwise
  dropPosterInClash: boolean;
  knockdownSeed: number; // >= 0 if fighter periodically gets knocked down onto street
  baseYaw: number;
  scale: number;
  phase: number;
  placardGroupIdx: number; // 0..3 for Faction A, 4..7 for Faction B, -1 if leader/flag
  placardSlotIdx: number;
  flagSlotIdx: number; // -1 if none, 0..2 Faction A, 3..5 Faction B
  posterTilt: number;
  isLeader: boolean;
}

export interface ProtestRallyRig {
  root: THREE.Group;
  protestorCount: number;
  bubbleAnchors: THREE.Object3D[];
  update: (elapsed: number, exciteBoost?: number, stage?: ProtestStage, clashBlend?: number) => void;
  dispose: () => void;
}

const FACTION_COUNT = 30;
const PROTESTOR_COUNT = FACTION_COUNT * 2; // 60 NPCs total (30 vs 30!)
const PAIRED_DUEL_COUNT = 18; // 18 simultaneous 1v1 duels = 36 front-line brawlers
const PLACARD_GROUPS_PER_FACTION = 4;
const TOTAL_PLACARD_GROUPS = PLACARD_GROUPS_PER_FACTION * 2; // 8 (0..3 Faction A, 4..7 Faction B)
const FLAGS_PER_FACTION = 3;
const THROW_DEBRIS_COUNT = 22;
const IMPACT_PUFF_COUNT = 8;

const SHIRT_COLORS_A = [
  0xf8fafc, // White Panjabi
  0xdc2626, // Red shirt
  0x15803d, // Emerald green
  0x18181b, // Black Mujib vest
  0xb91c1c, // Deep crimson
  0xe2e8f0, // Light grey
];

const SHIRT_COLORS_B = [
  0x1d4ed8, // Royal blue
  0x1e3a8a, // Navy blue
  0xf8fafc, // Crisp white
  0xca8a04, // Gold ochre
  0x0369a1, // Sky navy
  0x312e81, // Indigo
];

const PANT_COLORS = [0x111827, 0x1e293b, 0x27272a, 0x334155];
const SKIN_TONES = [0xc68642, 0xd99b78, 0x9c6234, 0x8d5524];

// Pre-allocated Zero-GC math helpers
const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _scale = new THREE.Vector3();
const _armTipOffset = new THREE.Vector3();
const _color = new THREE.Color();

function prepGeo(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const nonIdx = geo.index ? geo.toNonIndexed() : geo;
  if (!nonIdx.getAttribute('uv')) {
    const count = nonIdx.getAttribute('position').count;
    nonIdx.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return nonIdx;
}

/**
 * ULTRA-REAL TWO-FACTION DHAKA STREET STANDOFF & "THUS-THAS" BRAWL RIG (60 NPCs: 30 vs 30)
 * - Phase 1 ('standoff'): Tense megaphone slogan duel & placard waving across center street gap
 * - Phase 2 ('clash'): 18 paired 1v1 punch/lathi duels with realistic lunge/recoil, knockdowns,
 *   impact dust puffs, bamboo lathi swings, collapsed placards & flying bricks/sandals!
 */
export function createProtestRallyModel(textures: ProceduralTexturePack): ProtestRallyRig {
  const root = new THREE.Group();
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  // 1. Leg + Shoe Geometry (Pivoted at hip y = 0.56 so foot rests flush at y = 0)
  const legCyl = prepGeo(new THREE.CylinderGeometry(0.062, 0.05, 0.5, 7).translate(0, -0.25, 0));
  const shoeBox = prepGeo(new THREE.BoxGeometry(0.095, 0.07, 0.18).translate(0, -0.525, -0.032));
  const legGeo = mergeGeometries([legCyl, shoeBox], false)!;
  legCyl.dispose();
  shoeBox.dispose();
  geometriesToDispose.push(legGeo);

  // 2. Torso + Waist Hips + Collar
  const hipsGeo = prepGeo(new THREE.BoxGeometry(0.35, 0.2, 0.21).translate(0, 0.1, 0));
  const chestGeo = prepGeo(new THREE.BoxGeometry(0.42, 0.48, 0.25).translate(0, 0.42, 0));
  const collarGeo = prepGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 8).translate(0, 0.68, 0));
  const torsoGeo = mergeGeometries([hipsGeo, chestGeo, collarGeo], false)!;
  hipsGeo.dispose();
  chestGeo.dispose();
  collarGeo.dispose();
  geometriesToDispose.push(torsoGeo);

  // 3. Head + Hair/Headband
  const headGeo = new THREE.SphereGeometry(0.145, 9, 8);
  const hairDome = prepGeo(
    new THREE.SphereGeometry(0.152, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.54).translate(0, 0.014, 0.01)
  );
  const headband = prepGeo(new THREE.CylinderGeometry(0.158, 0.158, 0.055, 8).translate(0, 0.048, 0));
  const hairCapGeo = mergeGeometries([hairDome, headband], false)!;
  hairDome.dispose();
  headband.dispose();
  geometriesToDispose.push(headGeo, hairCapGeo);

  // 4. Shouting / Brawling Arms (Pivoted at shoulder, extending along +Y)
  const upperArmL = prepGeo(new THREE.CylinderGeometry(0.05, 0.044, 0.36, 7).translate(0, 0.18, 0));
  const fistL = prepGeo(new THREE.SphereGeometry(0.06, 6, 6).translate(0, 0.39, 0));
  const armLGeo = mergeGeometries([upperArmL, fistL], false)!;
  upperArmL.dispose();
  fistL.dispose();

  const upperArmR = prepGeo(new THREE.CylinderGeometry(0.05, 0.044, 0.4, 7).translate(0, 0.2, 0));
  const handR = prepGeo(new THREE.SphereGeometry(0.058, 6, 6).translate(0, 0.41, 0));
  const armRGeo = mergeGeometries([upperArmR, handR], false)!;
  upperArmR.dispose();
  handR.dispose();
  geometriesToDispose.push(armLGeo, armRGeo);

  // 5. Placard Stick / Bamboo Lathi & Billboard Poster
  const poleGeo = new THREE.CylinderGeometry(0.019, 0.023, 1.08, 5);
  poleGeo.translate(0, 0.48, 0);
  const posterGeo = new THREE.BoxGeometry(0.82, 0.54, 0.026);
  geometriesToDispose.push(poleGeo, posterGeo);

  // 6. Flag Pole & Waving Flag Cloth
  const flagPoleGeo = new THREE.CylinderGeometry(0.02, 0.024, 2.25, 5);
  flagPoleGeo.translate(0, 1.12, 0);
  const flagClothGeo = new THREE.BoxGeometry(0.95, 0.58, 0.022);
  flagClothGeo.translate(0.49, 0, 0);
  geometriesToDispose.push(flagPoleGeo, flagClothGeo);

  // 7. Tossed Clash Debris / Half-Bricks, Sandals & Torn Placards
  const throwGeo = new THREE.BoxGeometry(0.18, 0.09, 0.14);
  geometriesToDispose.push(throwGeo);

  // 8. Matte Impact Dust Puffs (popping on punch/lathi contact)
  const puffGeo = new THREE.IcosahedronGeometry(0.32, 0);
  geometriesToDispose.push(puffGeo);

  // Shared PBR Materials
  const pantMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.88 });
  const flagMatA = new THREE.MeshStandardMaterial({ map: textures.protestFlag, roughness: 0.62 });
  const flagMatB = new THREE.MeshStandardMaterial({ map: textures.protestFlagB, roughness: 0.62 });
  const throwMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  const puffMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd3,
    roughness: 0.96,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  materialsToDispose.push(
    pantMat,
    torsoMat,
    skinMat,
    hairMat,
    poleMat,
    flagMatA,
    flagMatB,
    throwMat,
    puffMat
  );

  const hash = (i: number, k: number) => {
    const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };

  // Precompute 18 authentic street-brawl pocket centers across the middle clash zone
  const duelPockets: Array<{ x: number; z: number; angle: number }> = [];
  for (let p = 0; p < PAIRED_DUEL_COUNT; p++) {
    const row = Math.floor(p / 6); // 0..2
    const col = p % 6; // 0..5
    const px = -2.65 + col * 1.06 + (hash(p, 21) - 0.5) * 0.45;
    const pz = -1.75 + row * 1.65 + (hash(p, 22) - 0.5) * 0.48;
    const angle = (hash(p, 23) - 0.5) * 1.35; // Slight diagonal melee angles
    duelPockets.push({ x: px, z: pz, angle });
  }

  // Build 60 Slots (30 Faction A on -Z facing +Z, 30 Faction B on +Z facing -Z)
  const slots: ProtestSlotSpec[] = [];
  const placardGroupSlots: number[][] = Array.from({ length: TOTAL_PLACARD_GROUPS }, () => []);
  const flagHoldersA: number[] = [];
  const flagHoldersB: number[] = [];

  for (let f = 0; f < 2; f++) {
    const faction = f as 0 | 1;
    const zSign = faction === 0 ? -1 : 1;
    const faceYaw = faction === 0 ? Math.PI : 0;

    // Leader right ahead of front banner (joins front duel #0 in clash!)
    const lPocket = duelPockets[0];
    slots.push({
      faction,
      localX: faction === 0 ? -0.85 : 0.85,
      localZ: zSign * 1.95,
      pocketX: lPocket.x,
      pocketZ: lPocket.z,
      pairRoleOffset: faction === 0 ? -0.58 : 0.58,
      pairIndex: 0,
      dropPosterInClash: false,
      knockdownSeed: -1,
      baseYaw: faceYaw + (faction === 0 ? -0.15 : 0.15),
      scale: 0.86,
      phase: f * 1.7,
      placardGroupIdx: -1,
      placardSlotIdx: -1,
      flagSlotIdx: -1,
      posterTilt: 0,
      isLeader: true,
    });

    // 29 Crowd Marchers in 5 staggered organic rows
    const cols = 6;
    for (let k = 0; k < FACTION_COUNT - 1; k++) {
      const idx = slots.length;
      const r = Math.floor(k / cols);
      const c = k % cols;
      const stagger = r % 2 === 0 ? -0.22 : 0.22;
      const jx = (hash(idx, 1) - 0.5) * 0.48;
      const jz = (hash(idx, 2) - 0.5) * 0.55;
      const localX = -2.3 + c * 0.9 + stagger + jx;
      const localZ = zSign * (2.85 + r * 1.28) + jz;

      const pairIndex = k + 1 < PAIRED_DUEL_COUNT ? k + 1 : -1;
      const pk =
        pairIndex >= 0
          ? duelPockets[pairIndex]
          : {
              x: localX * 0.95 + (hash(idx, 14) - 0.5) * 0.9,
              z: zSign * (2.25 + (k % 4) * 0.55),
              angle: 0,
            };

      const isFlag =
        (r === 1 && c === 0) || (r === 2 && c === 5) || (r === 3 && c === 2);

      let placardGroupIdx = -1;
      let placardSlotIdx = -1;
      let flagSlotIdx = -1;

      if (isFlag && (faction === 0 ? flagHoldersA.length : flagHoldersB.length) < FLAGS_PER_FACTION) {
        if (faction === 0) {
          flagSlotIdx = flagHoldersA.length;
          flagHoldersA.push(idx);
        } else {
          flagSlotIdx = flagHoldersB.length;
          flagHoldersB.push(idx);
        }
      } else {
        const gLocal = k % PLACARD_GROUPS_PER_FACTION;
        placardGroupIdx = faction * PLACARD_GROUPS_PER_FACTION + gLocal;
        placardSlotIdx = placardGroupSlots[placardGroupIdx].length;
        placardGroupSlots[placardGroupIdx].push(idx);
      }

      // 6 front/mid fighters periodically get knocked flat onto the road then scramble back up!
      const knockdownSeed =
        pairIndex >= 3 && pairIndex <= 14 && k % 4 === 1 ? (pairIndex * 1.37 + faction * 2.1) : -1;

      slots.push({
        faction,
        localX,
        localZ,
        pocketX: pk.x,
        pocketZ: pk.z,
        pairRoleOffset: faction === 0 ? -0.58 : 0.58,
        pairIndex,
        // Drop ~60% of poster boards so fighters swing bare bamboo sticks ("লাঠি") cleanly!
        dropPosterInClash: k % 5 !== 0,
        knockdownSeed,
        baseYaw: faceYaw + (hash(idx, 7) - 0.5) * 0.34,
        scale: 0.77 + hash(idx, 8) * 0.11,
        phase: hash(idx, 9) * Math.PI * 2,
        placardGroupIdx,
        placardSlotIdx,
        flagSlotIdx,
        posterTilt: (hash(idx, 10) - 0.5) * 0.24,
        isLeader: false,
      });
    }
  }

  const legLInst = new THREE.InstancedMesh(legGeo, pantMat, PROTESTOR_COUNT);
  const legRInst = new THREE.InstancedMesh(legGeo, pantMat, PROTESTOR_COUNT);
  const torsoInst = new THREE.InstancedMesh(torsoGeo, torsoMat, PROTESTOR_COUNT);
  const headInst = new THREE.InstancedMesh(headGeo, skinMat, PROTESTOR_COUNT);
  const hairInst = new THREE.InstancedMesh(hairCapGeo, hairMat, PROTESTOR_COUNT);
  const armLInst = new THREE.InstancedMesh(armLGeo, skinMat, PROTESTOR_COUNT);
  const armRInst = new THREE.InstancedMesh(armRGeo, torsoMat, PROTESTOR_COUNT);

  const placardHolderCount = slots.filter((s) => s.placardGroupIdx >= 0).length;
  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, placardHolderCount);

  const crowdInsts = [legLInst, legRInst, torsoInst, headInst, hairInst, armLInst, armRInst, poleInst];
  for (const inst of crowdInsts) {
    inst.frustumCulled = false;
    inst.castShadow = false;
    inst.receiveShadow = true;
    root.add(inst);
  }

  for (let idx = 0; idx < PROTESTOR_COUNT; idx++) {
    const s = slots[idx];
    const palette = s.faction === 0 ? SHIRT_COLORS_A : SHIRT_COLORS_B;
    _color.setHex(PANT_COLORS[Math.floor(hash(idx, 3) * PANT_COLORS.length)]);
    legLInst.setColorAt(idx, _color);
    legRInst.setColorAt(idx, _color);

    _color.setHex(
      s.isLeader ? (s.faction === 0 ? 0xf8fafc : 0x1d4ed8) : palette[Math.floor(hash(idx, 4) * palette.length)]
    );
    torsoInst.setColorAt(idx, _color);
    armRInst.setColorAt(idx, _color);

    _color.setHex(SKIN_TONES[Math.floor(hash(idx, 5) * SKIN_TONES.length)]);
    headInst.setColorAt(idx, _color);
    armLInst.setColorAt(idx, _color);

    const headbandColor =
      s.faction === 0
        ? [0x18181b, 0xdc2626, 0x15803d, 0x18181b][idx % 4]
        : [0x18181b, 0x1d4ed8, 0xfacc15, 0x18181b][idx % 4];
    _color.setHex(s.isLeader ? (s.faction === 0 ? 0xdc2626 : 0x1d4ed8) : headbandColor);
    hairInst.setColorAt(idx, _color);
  }
  for (const inst of crowdInsts) {
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }

  // 8 Placard Billboard InstancedMeshes (0..3 Awami League, 4..7 BNP)
  const posterInsts: THREE.InstancedMesh[] = [];
  for (let g = 0; g < TOTAL_PLACARD_GROUPS; g++) {
    const count = Math.max(1, placardGroupSlots[g].length);
    const texList = g < PLACARD_GROUPS_PER_FACTION ? textures.protestPlacards : textures.protestPlacardsB;
    const pMat = new THREE.MeshStandardMaterial({
      map: texList[g % texList.length],
      roughness: 0.56,
      metalness: 0.02,
    });
    materialsToDispose.push(pMat);
    const pInst = new THREE.InstancedMesh(posterGeo, pMat, count);
    pInst.frustumCulled = false;
    root.add(pInst);
    posterInsts.push(pInst);
  }

  // Waving Rally Flags for both factions
  const flagPoleInstA = new THREE.InstancedMesh(flagPoleGeo, poleMat, FLAGS_PER_FACTION);
  const flagClothInstA = new THREE.InstancedMesh(flagClothGeo, flagMatA, FLAGS_PER_FACTION);
  const flagPoleInstB = new THREE.InstancedMesh(flagPoleGeo, poleMat, FLAGS_PER_FACTION);
  const flagClothInstB = new THREE.InstancedMesh(flagClothGeo, flagMatB, FLAGS_PER_FACTION);
  [flagPoleInstA, flagClothInstA, flagPoleInstB, flagClothInstB].forEach((inst) => {
    inst.frustumCulled = false;
    root.add(inst);
  });

  // Flying Brawl Missiles: Half-bricks, bamboo splinters, torn placard scraps, sandals
  const throwInst = new THREE.InstancedMesh(throwGeo, throwMat, THROW_DEBRIS_COUNT);
  throwInst.frustumCulled = false;
  throwInst.visible = false;
  const missileColors = [0x9a3c23, 0xb91c1c, 0xf8fafc, 0x1d4ed8, 0xa16207, 0x334155];
  for (let t = 0; t < THROW_DEBRIS_COUNT; t++) {
    _color.setHex(missileColors[t % missileColors.length]);
    throwInst.setColorAt(t, _color);
  }
  if (throwInst.instanceColor) throwInst.instanceColor.needsUpdate = true;
  root.add(throwInst);

  // Matte Impact Dust Puffs popping at 1v1 strike moments
  const impactPuffInst = new THREE.InstancedMesh(puffGeo, puffMat, IMPACT_PUFF_COUNT);
  impactPuffInst.frustumCulled = false;
  impactPuffInst.visible = false;
  root.add(impactPuffInst);

  // 2 Handheld Bullhorn Megaphones (one per faction leader)
  const hornWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 });
  const hornRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const hornBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 });
  materialsToDispose.push(hornWhiteMat, hornRedMat, hornBlueMat, darkMetalMat);

  const bullhornMeshes: THREE.Group[] = [];
  const hornConeGeo = new THREE.CylinderGeometry(0.14, 0.045, 0.28, 10);
  const hornRimGeo = new THREE.CylinderGeometry(0.145, 0.14, 0.04, 10);
  const hornGripGeo = new THREE.BoxGeometry(0.04, 0.14, 0.05);
  geometriesToDispose.push(hornConeGeo, hornRimGeo, hornGripGeo);

  for (let f = 0; f < 2; f++) {
    const hg = new THREE.Group();
    const cone = new THREE.Mesh(hornConeGeo, hornWhiteMat);
    cone.rotation.x = Math.PI / 2;
    hg.add(cone);
    const rim = new THREE.Mesh(hornRimGeo, f === 0 ? hornRedMat : hornBlueMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0, -0.14);
    hg.add(rim);
    const grip = new THREE.Mesh(hornGripGeo, darkMetalMat);
    grip.position.set(0, -0.09, 0.05);
    hg.add(grip);
    root.add(hg);
    bullhornMeshes.push(hg);
  }

  // Two Opposing Front Cloth Banners ("শেখ হাসিনা আসবে!" vs "শেখ হাসিনা আসবে না!")
  const bannerGeo = new THREE.BoxGeometry(4.7, 1.04, 0.032);
  const bPoleGeo = new THREE.CylinderGeometry(0.026, 0.03, 2.04, 6);
  const bannerMatA = new THREE.MeshStandardMaterial({ map: textures.protestBanner, roughness: 0.62 });
  const bannerMatB = new THREE.MeshStandardMaterial({ map: textures.protestBannerB, roughness: 0.62 });
  geometriesToDispose.push(bannerGeo, bPoleGeo);
  materialsToDispose.push(bannerMatA, bannerMatB);

  const makeBannerGroup = (mat: THREE.Material, zPos: number, rotY: number) => {
    const bg = new THREE.Group();
    bg.position.set(0, 1.36, zPos);
    bg.rotation.y = rotY;
    const cloth = new THREE.Mesh(bannerGeo, mat);
    bg.add(cloth);
    [-2.4, 2.4].forEach((px) => {
      const bp = new THREE.Mesh(bPoleGeo, poleMat);
      bp.position.set(px, -0.35, 0);
      bg.add(bp);
    });
    root.add(bg);
    return bg;
  };
  const bannerGroupA = makeBannerGroup(bannerMatA, -2.35, Math.PI);
  const bannerGroupB = makeBannerGroup(bannerMatB, 2.35, 0);

  // Trailing Sound Mike-Van on Faction A end (-Z rear)
  const mikeVan = new THREE.Group();
  mikeVan.position.set(0.3, 0, -9.2);
  mikeVan.rotation.y = Math.PI;
  const vanWoodMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.72 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const speakerMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.65 });
  materialsToDispose.push(vanWoodMat, tireMat, speakerMat);

  const vanBedGeo = new THREE.BoxGeometry(1.52, 0.14, 2.25);
  const vanSkirtGeo = new THREE.BoxGeometry(1.56, 0.34, 2.28);
  const vanWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.09, 12);
  const ampBoxGeo = new THREE.BoxGeometry(0.54, 0.42, 0.46);
  const micMastGeo = new THREE.CylinderGeometry(0.032, 0.04, 2.35, 6);
  const hornBellGeo = new THREE.CylinderGeometry(0.22, 0.06, 0.38, 10);
  geometriesToDispose.push(vanBedGeo, vanSkirtGeo, vanWheelGeo, ampBoxGeo, micMastGeo, hornBellGeo);

  const vanBed = new THREE.Mesh(vanBedGeo, vanWoodMat);
  vanBed.position.set(0, 0.56, 0);
  mikeVan.add(vanBed);

  const vanSkirt = new THREE.Mesh(
    vanSkirtGeo,
    new THREE.MeshStandardMaterial({ map: textures.protestPlacards[2], roughness: 0.62 })
  );
  vanSkirt.position.set(0, 0.52, 0);
  mikeVan.add(vanSkirt);

  [
    [-0.78, 0.32, 0.65],
    [0.78, 0.32, 0.65],
    [0, 0.32, -1.25],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(vanWheelGeo, tireMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    mikeVan.add(w);
  });

  const ampBox = new THREE.Mesh(ampBoxGeo, darkMetalMat);
  ampBox.position.set(0, 0.84, 0.35);
  mikeVan.add(ampBox);
  const micMast = new THREE.Mesh(micMastGeo, poleMat);
  micMast.position.set(0, 1.75, -0.35);
  mikeVan.add(micMast);

  [-0.24, 0.24].forEach((hx, hi) => {
    const horn = new THREE.Mesh(hornBellGeo, speakerMat);
    horn.rotation.x = Math.PI / 2 + 0.12;
    horn.rotation.z = hi === 0 ? 0.28 : -0.28;
    horn.position.set(hx, 2.82, -0.48);
    mikeVan.add(horn);
  });
  root.add(mikeVan);

  // Subtle Ground Shadow Plate
  const crowdShadowGeo = new THREE.PlaneGeometry(7.8, 18.8);
  crowdShadowGeo.rotateX(-Math.PI / 2);
  const crowdShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  geometriesToDispose.push(crowdShadowGeo);
  materialsToDispose.push(crowdShadowMat);
  const crowdShadow = new THREE.Mesh(crowdShadowGeo, crowdShadowMat);
  crowdShadow.position.set(0, 0.024, 0);
  root.add(crowdShadow);

  // 6 Bubble Anchors: [0]=A Leader, [1]=A Mid, [2]=B Leader, [3]=B Mid, [4]=Clash Left, [5]=Clash Right
  const makeAnchor = (x: number, y: number, z: number) => {
    const a = new THREE.Object3D();
    a.position.set(x, y, z);
    root.add(a);
    return a;
  };
  const bubbleAnchors: THREE.Object3D[] = [
    makeAnchor(-0.85, 0.15, -2.0), // 0: Faction A leader
    makeAnchor(0.8, 0.1, -4.6),   // 1: Faction A mid
    makeAnchor(0.85, 0.15, 2.0),  // 2: Faction B leader
    makeAnchor(-0.8, 0.1, 4.6),   // 3: Faction B mid
    makeAnchor(-1.35, 0.25, 0.0), // 4: Clash center left
    makeAnchor(1.35, 0.25, 0.0),  // 5: Clash center right
  ];

  const update = (
    elapsed: number,
    exciteBoost = 0,
    stage: ProtestStage = 'standoff',
    clashBlend = 0
  ) => {
    const cBlend = Math.max(0, Math.min(1, stage === 'clash' ? Math.max(0.25, clashBlend) : clashBlend));
    const energy = 1.0 + exciteBoost * 0.6 + cBlend * 1.1;

    // Front banners drop/crumple onto the asphalt as the two factions collide!
    bannerGroupA.position.y = 1.36 + Math.sin(elapsed * 5.2) * 0.045 - cBlend * 1.02;
    bannerGroupA.position.z = -2.35 + cBlend * 0.9;
    bannerGroupA.rotation.x = cBlend * 1.18;
    bannerGroupA.rotation.z = Math.sin(elapsed * 3.8) * 0.025 + cBlend * 0.22;

    bannerGroupB.position.y = 1.36 + Math.cos(elapsed * 5.2) * 0.045 - cBlend * 1.02;
    bannerGroupB.position.z = 2.35 - cBlend * 0.9;
    bannerGroupB.rotation.x = -cBlend * 1.15;
    bannerGroupB.rotation.z = -Math.sin(elapsed * 3.8) * 0.025 - cBlend * 0.2;

    // Flying brick chips, sandals, bamboo sticks & torn poster scraps during maramari
    throwInst.visible = cBlend > 0.25;
    if (throwInst.visible) {
      for (let t = 0; t < THROW_DEBRIS_COUNT; t++) {
        const dir = t % 2 === 0 ? 1 : -1;
        const cyc = (elapsed * (1.35 + (t % 4) * 0.28) + t * 0.31) % 1;
        const arcZ = dir * (-2.9 + cyc * 5.8);
        const arcY = 1.05 + Math.sin(cyc * Math.PI) * (1.85 + (t % 3) * 0.45);
        const arcX = -2.6 + ((t * 1.27) % 5.2) + Math.sin(elapsed * 3.4 + t) * 0.25;
        _euler.set(elapsed * 9 + t, elapsed * 6.5, elapsed * 5);
        _quat.setFromEuler(_euler);
        _pos.set(arcX, arcY, arcZ);
        if (t % 6 === 4) {
          // Bamboo stick spinning in air
          _scale.set(0.32, 0.32, 3.8);
        } else if (t % 6 === 2) {
          // Torn flat poster scrap fluttering
          _scale.set(1.65, 0.25, 1.45);
        } else {
          // Half-brick / sandal chunk
          _scale.set(1.0, 0.9, 1.15);
        }
        _mat.compose(_pos, _quat, _scale);
        throwInst.setMatrixAt(t, _mat);
      }
      throwInst.instanceMatrix.needsUpdate = true;
    }

    // Impact dust puffs popping right at active punch/lathi contact pockets!
    impactPuffInst.visible = cBlend > 0.38;
    if (impactPuffInst.visible) {
      for (let p = 0; p < IMPACT_PUFF_COUNT; p++) {
        const pocket = duelPockets[p * 2];
        const beatSpeed = 3.1 + ((p * 2) % 4) * 0.38;
        const rawStrike = Math.abs(Math.sin(elapsed * beatSpeed + p * 2.13));
        const pop = Math.max(0, (rawStrike - 0.72) / 0.28); // pops cleanly on peak hits!
        _pos.set(
          pocket.x + Math.sin(elapsed * 6 + p) * 0.14,
          1.05 + pop * 0.28,
          pocket.z + Math.cos(elapsed * 5 + p) * 0.14
        );
        _euler.set(elapsed * 3 + p, elapsed * 2, p);
        _quat.setFromEuler(_euler);
        const puffSize = pop > 0.05 ? (0.45 + pop * 1.15) * cBlend : 0.001;
        _scale.setScalar(puffSize);
        _mat.compose(_pos, _quat, _scale);
        impactPuffInst.setMatrixAt(p, _mat);
      }
      impactPuffInst.instanceMatrix.needsUpdate = true;
    }

    let poleCounter = 0;
    const leaderSlots = [0, FACTION_COUNT];

    for (let i = 0; i < PROTESTOR_COUNT; i++) {
      const s = slots[i];
      const sc = s.scale;
      const ph = s.phase;

      let targetX = s.pocketX;
      let targetZ = s.pocketZ;
      let clashYaw = s.baseYaw;
      let attackAmt = 0; // +1 = lunging forward throwing punches/stick, -1 = recoiling from hit!
      let knockDownAmt = 0; // 0..1 = flat knocked onto asphalt

      if (s.pairIndex >= 0) {
        const pk = duelPockets[s.pairIndex];
        const pairAngle = pk.angle;
        const beatSpeed = 3.1 + (s.pairIndex % 4) * 0.38;
        const pairStrike = Math.sin(elapsed * beatSpeed + s.pairIndex * 1.41);
        // Alternating thus-thas exchange: faction 0 hits on +pairStrike, faction 1 hits on -pairStrike
        attackAmt = s.faction === 0 ? pairStrike : -pairStrike;

        // Lunge +0.34m forward when punching, snap -0.32m backward when getting hit!
        const lungeDist = attackAmt > 0 ? attackAmt * 0.34 : attackAmt * 0.30;
        const distFromMid = s.pairRoleOffset + (s.faction === 0 ? lungeDist : -lungeDist);
        targetX = pk.x + Math.sin(pairAngle) * distFromMid + Math.sin(elapsed * 2.4 + ph) * 0.12;
        targetZ = pk.z + Math.cos(pairAngle) * distFromMid + Math.cos(elapsed * 2.1 + ph) * 0.12;

        // Face opponent directly across the duel pocket (NPC front is -Z)
        clashYaw = s.faction === 0 ? pairAngle + Math.PI : pairAngle;
      } else {
        targetX = s.pocketX + Math.sin(elapsed * 3.8 + ph * 2.1) * 0.48;
        targetZ = s.pocketZ + Math.cos(elapsed * 4.4 + ph * 1.7) * 0.65;
        clashYaw = s.baseYaw + Math.sin(elapsed * 4.9 + ph) * 0.55;
        attackAmt = Math.sin(elapsed * 5.2 + ph);
      }

      // Periodic knockdowns on selected fighters ("ধাক্কায় মাটিতে পড়ে আবার উঠে লড়ে")
      if (s.knockdownSeed >= 0 && cBlend > 0.5) {
        const kdCyc = (elapsed * 0.24 + s.knockdownSeed) % 1;
        if (kdCyc < 0.32) {
          knockDownAmt = Math.sin((kdCyc / 0.32) * Math.PI);
        }
      }

      const curX = s.localX * (1 - cBlend) + targetX * cBlend;
      const curZ = s.localZ * (1 - cBlend) + targetZ * cBlend;

      // Shortest-angle yaw blend from standoff facing to duel opponent facing
      let yawDiff = clashYaw - s.baseYaw;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      const swayYaw =
        s.baseYaw +
        yawDiff * cBlend +
        Math.sin(elapsed * 2.1 + ph) * 0.08 * (1 - cBlend) +
        (attackAmt > 0.3 ? Math.sin(elapsed * 14 + ph) * 0.16 * cBlend : 0);

      const cosY = Math.cos(swayYaw);
      const sinY = Math.sin(swayYaw);

      const chantWave = elapsed * (6.2 + exciteBoost * 2.4 + cBlend * 4.2) + ph;
      const bounce =
        Math.abs(Math.sin(chantWave)) * 0.06 * energy * (1 - knockDownAmt * 0.9);
      const hipY = (0.56 * (1 - knockDownAmt * 0.7) + bounce) * sc;

      // 1. Torso: Leans aggressively forward when punching (+), snaps backward when hit (-), flat if knocked down
      const hitRecoil = attackAmt < -0.35 ? attackAmt * 0.42 : 0;
      const punchLean = attackAmt > 0.35 ? attackAmt * 0.36 : 0;
      const torsoPitch =
        (0.06 * Math.sin(chantWave)) * (1 - cBlend) +
        (punchLean + hitRecoil) * cBlend * (1 - knockDownAmt) -
        knockDownAmt * 1.25;
      const torsoTwist = attackAmt > 0.25 ? Math.sin(elapsed * 16 + ph) * 0.26 * cBlend : 0;

      _euler.set(torsoPitch, swayYaw + torsoTwist, knockDownAmt * 0.28);
      _quat.setFromEuler(_euler);
      _pos.set(curX, hipY, curZ);
      _scale.setScalar(sc);
      _mat.compose(_pos, _quat, _scale);
      torsoInst.setMatrixAt(i, _mat);

      // 2. Head & Hair/Headband: Jerks sharply back on hit recoil!
      const headPitch =
        Math.sin(chantWave * 2) * 0.07 * (1 - cBlend) +
        (hitRecoil * 1.25 + punchLean * 0.4) * cBlend * (1 - knockDownAmt) -
        knockDownAmt * 1.05;
      const headY =
        (1.38 * (1 - knockDownAmt * 0.62) + bounce) * sc;
      const headBackZ = knockDownAmt * 0.72 * sc;
      _euler.set(headPitch, swayYaw, knockDownAmt * 0.2);
      _quat.setFromEuler(_euler);
      _pos.set(curX + sinY * headBackZ, headY, curZ + cosY * headBackZ);
      _mat.compose(_pos, _quat, _scale);
      headInst.setMatrixAt(i, _mat);
      hairInst.setMatrixAt(i, _mat);

      // 3. Left & Right Legs (wide scuffle stance & stumbling steps)
      const stride =
        Math.sin(elapsed * (5.0 + cBlend * 5.2) + ph) * (0.28 + cBlend * 0.38) -
        knockDownAmt * 0.45;
      _euler.set(stride, swayYaw, knockDownAmt * 0.15);
      _quat.setFromEuler(_euler);
      _pos.set(curX - 0.1 * sc * cosY, hipY, curZ + 0.1 * sc * sinY);
      _mat.compose(_pos, _quat, _scale);
      legLInst.setMatrixAt(i, _mat);

      _euler.set(-stride * 0.85, swayYaw, -knockDownAmt * 0.15);
      _quat.setFromEuler(_euler);
      _pos.set(curX + 0.1 * sc * cosY, hipY, curZ - 0.1 * sc * sinY);
      _mat.compose(_pos, _quat, _scale);
      legRInst.setMatrixAt(i, _mat);

      // 4. Left Arm: Fist pump in standoff -> Snapping jab punch or defensive recoil flail in clash!
      const standPumpPitch = -0.25 + Math.sin(chantWave * 1.35) * (0.4 * energy);
      const jabPitch =
        attackAmt > 0.2
          ? -1.68 - Math.abs(Math.sin(elapsed * 15.5 + ph)) * 0.48
          : attackAmt < -0.3
            ? 0.42 + Math.sin(elapsed * 9 + ph) * 0.3
            : -0.95;
      const armLPitch =
        (standPumpPitch * (1 - cBlend) + jabPitch * cBlend) * (1 - knockDownAmt) -
        knockDownAmt * 0.8;
      const armLRoll = 0.14 + Math.cos(chantWave * 0.9) * (0.1 + cBlend * 0.32);
      const shY = (1.16 * (1 - knockDownAmt * 0.65) + bounce) * sc;
      const shBack = knockDownAmt * 0.55 * sc;
      _euler.set(armLPitch, swayYaw + torsoTwist, armLRoll);
      _quat.setFromEuler(_euler);
      _pos.set(
        curX - 0.23 * sc * cosY + sinY * shBack,
        shY,
        curZ + 0.23 * sc * sinY + cosY * shBack
      );
      _mat.compose(_pos, _quat, _scale);
      armLInst.setMatrixAt(i, _mat);

      // 5. Right Arm: Megaphone / Flag / Heavy Bamboo Lathi or Haymaker Hook!
      const shRx = curX + 0.23 * sc * cosY + sinY * shBack;
      const shRy = shY;
      const shRz = curZ - 0.23 * sc * sinY + cosY * shBack;

      if (s.isLeader) {
        const fIdx = i === leaderSlots[0] ? 0 : 1;
        const hornPitch =
          (-0.78 + Math.sin(chantWave * 0.8) * 0.08) * (1 - cBlend) +
          (attackAmt > 0.25 ? -1.85 : -0.75) * cBlend;
        _euler.set(hornPitch, swayYaw + torsoTwist, -0.22);
        _quat.setFromEuler(_euler);
        _pos.set(shRx, shRy, shRz);
        _mat.compose(_pos, _quat, _scale);
        armRInst.setMatrixAt(i, _mat);

        _armTipOffset.set(0, 0.36 * sc, 0).applyQuaternion(_quat);
        const bm = bullhornMeshes[fIdx];
        if (bm) {
          bm.position.set(shRx + _armTipOffset.x, shRy + _armTipOffset.y + 0.05, shRz + _armTipOffset.z);
          bm.rotation.set(-0.08 + Math.sin(chantWave * 0.7) * 0.08 + cBlend * 0.45, swayYaw, 0);
        }
        continue;
      }

      const lathiStrike =
        attackAmt > 0.15
          ? -1.85 + Math.sin(elapsed * 13.5 + ph) * 0.65
          : attackAmt < -0.35
            ? 0.38
            : -0.75;
      const holdPitch =
        ((-0.18 + Math.sin(elapsed * 3.4 + ph) * 0.14 * energy) * (1 - cBlend) +
          lathiStrike * cBlend) *
          (1 - knockDownAmt) -
        knockDownAmt * 0.7;
      const holdRoll = -0.1 + s.posterTilt * 0.4 - (attackAmt > 0.2 ? 0.28 * cBlend : 0);
      _euler.set(holdPitch, swayYaw + torsoTwist, holdRoll);
      _quat.setFromEuler(_euler);
      _pos.set(shRx, shRy, shRz);
      _mat.compose(_pos, _quat, _scale);
      armRInst.setMatrixAt(i, _mat);

      _armTipOffset.set(0, 0.4 * sc, 0).applyQuaternion(_quat);
      const handX = shRx + _armTipOffset.x;
      const handY = shRy + _armTipOffset.y;
      const handZ = shRz + _armTipOffset.z;

      if (s.flagSlotIdx >= 0) {
        const waveZ = s.posterTilt * 0.4 + Math.sin(elapsed * 4.2 + ph) * 0.09;
        _euler.set(holdPitch * 0.45, swayYaw, waveZ);
        _quat.setFromEuler(_euler);
        _pos.set(handX, handY, handZ);
        _mat.compose(_pos, _quat, _scale);
        if (s.faction === 0) flagPoleInstA.setMatrixAt(s.flagSlotIdx, _mat);
        else flagPoleInstB.setMatrixAt(s.flagSlotIdx, _mat);

        _armTipOffset.set(0, 1.92 * sc, 0).applyQuaternion(_quat);
        _euler.set(
          Math.sin(elapsed * 7.5 + ph) * 0.08,
          swayYaw + Math.sin(elapsed * 5.8 + ph) * 0.24,
          waveZ * 0.5
        );
        _quat.setFromEuler(_euler);
        _pos.set(handX + _armTipOffset.x, handY + _armTipOffset.y, handZ + _armTipOffset.z);
        _mat.compose(_pos, _quat, _scale);
        if (s.faction === 0) flagClothInstA.setMatrixAt(s.flagSlotIdx, _mat);
        else flagClothInstB.setMatrixAt(s.flagSlotIdx, _mat);
      } else if (s.placardGroupIdx >= 0) {
        // Pole turns into an aggressive swinging bamboo lathi in clash!
        const stickPitch =
          holdPitch * 0.55 * (1 - cBlend) +
          (holdPitch * 0.9 - 0.35 * cBlend) * cBlend;
        _euler.set(stickPitch, swayYaw + torsoTwist, s.posterTilt * 0.5);
        _quat.setFromEuler(_euler);
        _pos.set(handX, handY, handZ);
        _mat.compose(_pos, _quat, _scale);
        poleInst.setMatrixAt(poleCounter++, _mat);

        if (cBlend > 0.35 && s.dropPosterInClash) {
          // Poster snaps off onto the asphalt during fierce lathi blows!
          _euler.set(-Math.PI / 2, s.baseYaw + ph, 0);
          _quat.setFromEuler(_euler);
          _pos.set(curX + 0.35 * (s.faction === 0 ? -1 : 1), 0.035, curZ);
          _scale.setScalar(sc * 0.75);
          _mat.compose(_pos, _quat, _scale);
          posterInsts[s.placardGroupIdx].setMatrixAt(s.placardSlotIdx, _mat);
          _scale.setScalar(sc);
        } else {
          _armTipOffset.set(0, 0.98 * sc, 0).applyQuaternion(_quat);
          _pos.set(handX + _armTipOffset.x, handY + _armTipOffset.y, handZ + _armTipOffset.z);
          _mat.compose(_pos, _quat, _scale);
          posterInsts[s.placardGroupIdx].setMatrixAt(s.placardSlotIdx, _mat);
        }
      }
    }

    for (const inst of crowdInsts) {
      inst.instanceMatrix.needsUpdate = true;
    }
    [flagPoleInstA, flagClothInstA, flagPoleInstB, flagClothInstB].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
    });
    for (const pInst of posterInsts) {
      pInst.instanceMatrix.needsUpdate = true;
    }
  };

  update(0, 0, 'standoff', 0);

  return {
    root,
    protestorCount: PROTESTOR_COUNT,
    bubbleAnchors,
    update,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
