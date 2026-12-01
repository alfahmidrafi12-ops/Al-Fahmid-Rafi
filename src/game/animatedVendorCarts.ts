import * as THREE from 'three';
import { AnimatedVendorKind } from '../types/game';
import { ProceduralTexturePack } from './textures';

export interface AnimatedVendorCartRig {
  root: THREE.Group;
  kind: AnimatedVendorKind;
  armR: THREE.Group;
  headGroup: THREE.Group;
  propAnim: THREE.Group;
  lanternMat: THREE.MeshStandardMaterial;
  reactionRing: THREE.Mesh;
}

const SHARED_GEO = {
  wheel: new THREE.TorusGeometry(0.28, 0.045, 6, 14),
  hub: new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8),
  cartDeck: new THREE.BoxGeometry(1.72, 0.14, 1.04),
  cartBody: new THREE.BoxGeometry(1.58, 0.68, 0.94),
  glassBox: new THREE.BoxGeometry(1.38, 0.56, 0.78),
  pole: new THREE.CylinderGeometry(0.03, 0.03, 1.55, 6),
  canopyCone: new THREE.ConeGeometry(1.22, 0.42, 8),
  bulb: new THREE.SphereGeometry(0.11, 8, 6),
  ring: new THREE.RingGeometry(0.75, 1.15, 18),
  leg: new THREE.BoxGeometry(0.14, 0.58, 0.14),
  torso: new THREE.BoxGeometry(0.42, 0.56, 0.24),
  arm: new THREE.BoxGeometry(0.11, 0.46, 0.11),
  head: new THREE.SphereGeometry(0.16, 10, 8),
  cap: new THREE.CylinderGeometry(0.17, 0.18, 0.09, 10),
};

const SHARED_MAT = {
  metal: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.85 }),
  tire: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.18,
    transparent: true,
    opacity: 0.34,
  }),
  steel: new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xd99b78, roughness: 0.7 }),
  lungiBlue: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 }),
  lungiGreen: new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.8 }),
  gamchaRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75 }),
  fuchkaGold: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 }),
  tamarindPot: new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 }),
  teaBrass: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.8 }),
};

const CART_PAINT: Record<AnimatedVendorKind, number> = {
  fuchka: 0x059669,
  chanachur: 0xea580c,
  singara: 0xb91c1c,
  kettle_cha: 0x0284c7,
};

const SHIRT_COLORS: Record<AnimatedVendorKind, number> = {
  fuchka: 0xf8fafc,
  chanachur: 0xfacc15,
  singara: 0x38bdf8,
  kettle_cha: 0xfb923c,
};

export function createAnimatedVendorCartModel(
  kind: AnimatedVendorKind,
  textures: ProceduralTexturePack
): AnimatedVendorCartRig {
  const root = new THREE.Group();

  const cartPaintMat = new THREE.MeshStandardMaterial({
    color: CART_PAINT[kind],
    roughness: 0.52,
  });

  // 1. Spoked Van-Cart Chassis & Deck
  const deck = new THREE.Mesh(SHARED_GEO.cartDeck, SHARED_MAT.woodDark);
  deck.position.set(0, 0.38, 0);
  root.add(deck);

  [-0.68, 0.68].forEach((wx) => {
    const wheel = new THREE.Mesh(SHARED_GEO.wheel, SHARED_MAT.tire);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.28, 0.35);
    root.add(wheel);

    const hub = new THREE.Mesh(SHARED_GEO.hub, SHARED_MAT.steel);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.28, 0.35);
    root.add(hub);
  });

  const body = new THREE.Mesh(SHARED_GEO.cartBody, cartPaintMat);
  body.position.set(0, 0.79, 0);
  root.add(body);

  // Shop signage band on front facing road (lit naturally by street sunlight & shadows)
  const signMat = new THREE.MeshStandardMaterial({
    map:
      kind === 'fuchka' || kind === 'kettle_cha'
        ? textures.chaiBreakKioskSign
        : textures.jhalMuriKioskSign,
    roughness: 0.62,
  });
  const frontPlacard = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.44), signMat);
  frontPlacard.position.set(0, 0.78, 0.48);
  root.add(frontPlacard);

  // Corner poles + canopy + hanging tungsten canopy bulb (no additive bloom sprite)
  [-0.72, 0.72].forEach((px) => {
    const pole = new THREE.Mesh(SHARED_GEO.pole, SHARED_MAT.metal);
    pole.position.set(px, 1.56, -0.38);
    root.add(pole);
  });

  const umbrella = new THREE.Mesh(
    SHARED_GEO.canopyCone,
    kind === 'fuchka' || kind === 'chanachur' ? SHARED_MAT.gamchaRed : cartPaintMat
  );
  umbrella.position.set(0, 2.38, -0.05);
  root.add(umbrella);

  const lanternMat = new THREE.MeshStandardMaterial({
    color: kind === 'kettle_cha' ? 0xd9c27e : 0xbdb7a5,
    roughness: 0.4,
  });
  const lanternBulb = new THREE.Mesh(SHARED_GEO.bulb, lanternMat);
  lanternBulb.position.set(0, 2.1, 0.28);
  root.add(lanternBulb);

  // 2. Specialty Street Food Props & Animated Prop Rig (`propAnim`)
  const propAnim = new THREE.Group();
  propAnim.position.set(0, 1.24, 0);
  root.add(propAnim);

  if (kind === 'fuchka') {
    const showcase = new THREE.Mesh(SHARED_GEO.glassBox, SHARED_MAT.glass);
    showcase.position.set(-0.08, 0.18, 0);
    propAnim.add(showcase);
    // Pyramid of golden crispy fuchka shells
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4 - row; col++) {
        const shell = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 6, 5),
          SHARED_MAT.fuchkaGold
        );
        shell.position.set(-0.36 + col * 0.16 + row * 0.08, 0.02 + row * 0.11, 0.02);
        propAnim.add(shell);
      }
    }
    // Tamarind tok clay hari
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.24, 10),
      SHARED_MAT.tamarindPot
    );
    pot.position.set(0.45, 0.06, 0.08);
    propAnim.add(pot);
  } else if (kind === 'chanachur') {
    // Tall iconic Dhaka steel biscuit/chanachur tin box + chili-onion bowl
    const tinBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.52, 0.42),
      SHARED_MAT.steel
    );
    tinBox.position.set(-0.28, 0.18, 0);
    propAnim.add(tinBox);

    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.16, 0.16, 10),
      SHARED_MAT.fuchkaGold
    );
    bowl.position.set(0.32, 0.0, 0.04);
    propAnim.add(bowl);

    // Tall hanging peanut/muri cone rack
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 8), SHARED_MAT.gamchaRed);
    cone.position.set(0.05, 0.38, -0.15);
    cone.rotation.x = Math.PI;
    propAnim.add(cone);
  } else if (kind === 'singara') {
    // Deep frying karai wok + glowing embers + golden pyramid singaras
    const karai = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.2, 0.16, 12),
      SHARED_MAT.metal
    );
    karai.position.set(-0.22, -0.02, 0);
    propAnim.add(karai);

    const oilGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 10),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.28 })
    );
    oilGlow.rotation.x = -Math.PI / 2;
    oilGlow.position.set(-0.22, 0.065, 0);
    propAnim.add(oilGlow);

    for (let s = 0; s < 5; s++) {
      const singara = new THREE.Mesh(
        new THREE.ConeGeometry(0.075, 0.12, 4),
        SHARED_MAT.fuchkaGold
      );
      singara.position.set(0.25 + (s % 3) * 0.14, 0.0, (s > 2 ? -0.1 : 0.1));
      propAnim.add(singara);
    }
  } else {
    // Kettle Cha: Shining brass kettle + stacked glass tea cups
    const kettle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.38, 10),
      SHARED_MAT.teaBrass
    );
    kettle.position.set(-0.24, 0.12, 0);
    propAnim.add(kettle);

    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.04, 0.26, 6),
      SHARED_MAT.teaBrass
    );
    spout.position.set(-0.04, 0.18, 0);
    spout.rotation.z = -0.65;
    propAnim.add(spout);

    for (let c = 0; c < 4; c++) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.04, 0.11, 8),
        SHARED_MAT.steel
      );
      cup.position.set(0.22 + c * 0.13, -0.02, 0.08);
      propAnim.add(cup);
    }
  }

  // 3. Animated Roadside Vendor Standing Behind/Beside Cart
  const vendorRoot = new THREE.Group();
  vendorRoot.position.set(0.05, 0, -0.78);
  root.add(vendorRoot);

  const lowerMat = kind === 'fuchka' || kind === 'chanachur' ? SHARED_MAT.lungiBlue : SHARED_MAT.lungiGreen;
  const shirtMat = new THREE.MeshStandardMaterial({ color: SHIRT_COLORS[kind], roughness: 0.72 });

  const legL = new THREE.Mesh(SHARED_GEO.leg, lowerMat);
  legL.position.set(-0.11, 0.29, 0);
  vendorRoot.add(legL);

  const legR = new THREE.Mesh(SHARED_GEO.leg, lowerMat);
  legR.position.set(0.11, 0.29, 0);
  vendorRoot.add(legR);

  const torso = new THREE.Mesh(SHARED_GEO.torso, shirtMat);
  torso.position.set(0, 0.85, 0);
  vendorRoot.add(torso);

  const gamcha = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.14, 0.26),
    SHARED_MAT.gamchaRed
  );
  gamcha.position.set(0, 1.07, 0);
  vendorRoot.add(gamcha);

  const armL = new THREE.Mesh(SHARED_GEO.arm, SHARED_MAT.skin);
  armL.position.set(-0.28, 0.84, 0.12);
  armL.rotation.x = -0.55;
  vendorRoot.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.28, 1.04, 0);
  const armRMesh = new THREE.Mesh(SHARED_GEO.arm, SHARED_MAT.skin);
  armRMesh.position.set(0, -0.2, 0);
  armR.add(armRMesh);

  // Hand utensil (ladle / spoon / ringing bell)
  const utensil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6),
    SHARED_MAT.steel
  );
  utensil.position.set(0, -0.44, 0.12);
  utensil.rotation.x = Math.PI / 2;
  armR.add(utensil);
  vendorRoot.add(armR);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.24, 0);
  const head = new THREE.Mesh(SHARED_GEO.head, SHARED_MAT.skin);
  headGroup.add(head);
  const tupi = new THREE.Mesh(SHARED_GEO.cap, SHARED_MAT.wood);
  tupi.position.set(0, 0.12, 0);
  headGroup.add(tupi);
  vendorRoot.add(headGroup);

  // Subtle painted ground chalk zone near cart
  const reactionRing = new THREE.Mesh(
    SHARED_GEO.ring,
    new THREE.MeshStandardMaterial({
      color: 0xd4a418,
      roughness: 0.85,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  reactionRing.rotation.x = -Math.PI / 2;
  reactionRing.position.set(0, 0.04, 1.45);
  root.add(reactionRing);

  return {
    root,
    kind,
    armR,
    headGroup,
    propAnim,
    lanternMat,
    reactionRing,
  };
}
