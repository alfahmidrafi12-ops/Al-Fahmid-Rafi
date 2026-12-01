import * as THREE from 'three';

export type RoadHazardKind = 'pothole' | 'debris' | 'excavation';

/**
 * Procedural 3D Dhaka Road Hazards:
 * 1. 'pothole' — Deep broken-tarmac pothole with jagged asphalt rim, rainwater puddle sheen & brickbats
 * 2. 'debris' — Construction sand/brick rubble mound with protruding rebar, orange traffic cones & striped sawhorse
 * 3. 'excavation' — Open WASA road dig trench with muddy berm, manhole collar & yellow-black caution barrier
 *
 * Designed with crisp silhouette readability at speed and castShadow = false for lag-free FPS.
 */
export function createRoadHazardModel(kind: RoadHazardKind, variant = 0): THREE.Group {
  const group = new THREE.Group();

  if (kind === 'pothole') {
    const outerCrackMat = new THREE.MeshStandardMaterial({
      color: 0x161920,
      roughness: 0.94,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const innerPitMat = new THREE.MeshStandardMaterial({
      color: 0x090b10,
      roughness: 0.98,
      metalness: 0.02,
    });
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x3b4d5f,
      roughness: 0.07,
      metalness: 0.58,
    });
    const brickMat = new THREE.MeshStandardMaterial({
      color: 0xb43c28,
      roughness: 0.9,
      metalness: 0.04,
    });
    const warnPaintMat = new THREE.MeshStandardMaterial({
      color: 0xd4a017,
      roughness: 0.72,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });

    // Cracked outer asphalt lip
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.48, 12), outerCrackMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.014;
    group.add(outerRing);

    // Thin yellow hazard spray rim broken around pothole for high-speed visibility
    const warnArc = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.54, 14, 1, 0.2, 4.4), warnPaintMat);
    warnArc.rotation.x = -Math.PI / 2;
    warnArc.rotation.z = (variant % 4) * 0.9;
    warnArc.position.y = 0.016;
    group.add(warnArc);

    // Deep crater depression
    const pitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.86, 0.04, 12), innerPitMat);
    pitMesh.position.y = 0.008;
    group.add(pitMesh);

    // Shimmering muddy rainwater puddle inside crater
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.84, 12), puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.y = 0.03;
    puddle.scale.set(1.06, 0.88, 1);
    group.add(puddle);

    // Jagged broken tarmac chunks + half-submerged Dhaka red brickbats around perimeter
    const rimCount = 8;
    for (let i = 0; i < rimCount; i++) {
      const ang = (i / rimCount) * Math.PI * 2 + (variant % 3) * 0.25;
      const dist = 1.06 + (i % 2) * 0.16;
      const isBrick = i % 3 === 1;
      const chunk = new THREE.Mesh(
        new THREE.BoxGeometry(isBrick ? 0.26 : 0.34, isBrick ? 0.12 : 0.09, isBrick ? 0.15 : 0.24),
        isBrick ? brickMat : outerCrackMat
      );
      chunk.position.set(Math.cos(ang) * dist, isBrick ? 0.065 : 0.045, Math.sin(ang) * dist);
      chunk.rotation.set((i % 2) * 0.16, ang + 0.5, ((i + 1) % 2) * 0.14);
      group.add(chunk);
    }

    // Small warning brick/white stone stack on front edge so drivers catch silhouette at 60m
    const warnStone = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), brickMat);
    warnStone.position.set(1.18, 0.11, 0.12);
    warnStone.rotation.y = 0.4;
    group.add(warnStone);
    const whiteTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.09, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 })
    );
    whiteTop.position.set(1.18, 0.26, 0.12);
    whiteTop.rotation.y = 0.2;
    group.add(whiteTop);

    return group;
  }

  if (kind === 'excavation') {
    const asphaltCutMat = new THREE.MeshStandardMaterial({
      color: 0x11151c,
      roughness: 0.94,
      metalness: 0.04,
    });
    const pitMat = new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.99,
      metalness: 0.01,
    });
    const dirtBermMat = new THREE.MeshStandardMaterial({
      color: 0x6b4423,
      roughness: 0.95,
      metalness: 0.02,
    });
    const concreteCollarMat = new THREE.MeshStandardMaterial({
      color: 0x7c8594,
      roughness: 0.85,
      metalness: 0.08,
    });
    const bambooMat = new THREE.MeshStandardMaterial({
      color: 0xa16207,
      roughness: 0.82,
      metalness: 0.05,
    });
    const hazardYellowMat = new THREE.MeshStandardMaterial({
      color: 0xd4a017,
      roughness: 0.62,
      metalness: 0.08,
    });
    const hazardBlackMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.68,
      metalness: 0.08,
    });
    const coneOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xc25414,
      roughness: 0.58,
      metalness: 0.05,
    });

    // Cut tarmac rectangle patch
    const cutPatch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.025, 2.0), asphaltCutMat);
    cutPatch.position.y = 0.012;
    group.add(cutPatch);

    // Deep open manhole / WASA excavation pit
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.62, 0.04, 12), pitMat);
    pit.position.y = 0.022;
    group.add(pit);

    // Raised broken concrete manhole collar around pit
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.12, 12, 1, true), concreteCollarMat);
    collar.position.y = 0.07;
    group.add(collar);
    const collarCap = new THREE.Mesh(new THREE.RingGeometry(0.64, 0.78, 12), concreteCollarMat);
    collarCap.rotation.x = -Math.PI / 2;
    collarCap.position.y = 0.13;
    group.add(collarCap);

    // Muddy dug-up dirt berms flanking trench
    const bermL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.18, 0.34), dirtBermMat);
    bermL.position.set(0, 0.09, -0.84);
    group.add(bermL);
    const bermR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.32), dirtBermMat);
    bermR.position.set(0, 0.08, 0.84);
    group.add(bermR);

    // Two bamboo warning posts + yellow/black striped Dhaka roadwork bar
    for (const px of [-0.95, 0.95]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.98, 6), bambooMat);
      post.position.set(px, 0.49, 0.86);
      group.add(post);

      // Orange reflective cap on top of post
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8), coneOrangeMat);
      cap.position.set(px, 0.98, 0.86);
      group.add(cap);
    }

    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.13, 0.06), hazardYellowMat);
    rail.position.set(0, 0.74, 0.86);
    group.add(rail);

    for (let s = -2; s <= 2; s++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.135, 0.066), hazardBlackMat);
      stripe.position.set(s * 0.36, 0.74, 0.86);
      group.add(stripe);
    }

    // Back diagonal bamboo stake for 360-degree visibility
    const backPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.88, 6), bambooMat);
    backPost.position.set(0.88, 0.44, -0.82);
    backPost.rotation.z = 0.08;
    group.add(backPost);

    return group;
  }

  // 'debris' — Construction Sand/Brick-Chips Mound + Bricks + Rebar + Cones & Sawhorse
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xb47b48,
    roughness: 0.94,
    metalness: 0.02,
  });
  const gravelMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.92,
    metalness: 0.06,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    color: 0xb93822,
    roughness: 0.88,
    metalness: 0.04,
  });
  const rebarMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.52,
    metalness: 0.72,
  });
  const coneOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xc25414,
    roughness: 0.56,
    metalness: 0.06,
  });
  const coneWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce0,
    roughness: 0.58,
  });
  const barrierYellowMat = new THREE.MeshStandardMaterial({
    color: 0xd4a017,
    roughness: 0.62,
  });
  const barrierDarkMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.65,
  });

  // Main coarse sand & brick-chips pile
  const mainMound = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.72, 9), sandMat);
  mainMound.position.set(-0.14, 0.34, 0.04);
  mainMound.scale.set(1.15, 1.0, 0.86);
  group.add(mainMound);

  const gravelMound = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.48, 8), gravelMat);
  gravelMound.position.set(0.62, 0.22, -0.22);
  group.add(gravelMound);

  // Scattered red clay bricks
  const brickOffsets: Array<[number, number, number, number]> = [
    [0.52, 0.08, 0.44, 0.35],
    [0.74, 0.08, 0.36, -0.45],
    [0.62, 0.18, 0.4, 0.1],
    [-0.78, 0.08, 0.56, 0.8],
    [-0.56, 0.24, -0.34, -0.6],
    [0.12, 0.48, 0.18, 0.4],
  ];
  for (const [bx, by, bz, ry] of brickOffsets) {
    const brick = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.14), brickMat);
    brick.position.set(bx, by, bz);
    brick.rotation.set(0.12, ry, 0.08);
    group.add(brick);
  }

  // Protruding twisted rebar / PVC pipe pieces
  const rod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6), rebarMat);
  rod1.position.set(0.15, 0.46, -0.12);
  rod1.rotation.set(0.55, 0.3, -0.68);
  group.add(rod1);

  const rod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 6), rebarMat);
  rod2.position.set(-0.32, 0.42, 0.2);
  rod2.rotation.set(-0.45, 0.2, 0.72);
  group.add(rod2);

  // Two bright orange traffic cones flanking the debris pile
  const conePositions: Array<[number, number]> = [
    [-1.15, 0.52],
    [1.12, -0.48],
  ];
  for (const [cx, cz] of conePositions) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.36), barrierDarkMat);
    pad.position.set(cx, 0.02, cz);
    group.add(pad);

    const coneBody = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 10), coneOrangeMat);
    coneBody.position.set(cx, 0.33, cz);
    group.add(coneBody);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.102, 0.14, 10), coneWhiteMat);
    collar.position.set(cx, 0.36, cz);
    group.add(collar);
  }

  // Portable yellow/black striped roadwork sawhorse on one side (variant adds visual variety)
  const horseZ = variant % 2 === 0 ? 0.74 : -0.74;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.82, 0.07), barrierDarkMat);
  legL.position.set(-0.62, 0.4, horseZ);
  legL.rotation.x = variant % 2 === 0 ? -0.16 : 0.16;
  group.add(legL);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.82, 0.07), barrierDarkMat);
  legR.position.set(0.62, 0.4, horseZ);
  legR.rotation.x = variant % 2 === 0 ? -0.16 : 0.16;
  group.add(legR);

  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 0.07), barrierYellowMat);
  plank.position.set(0, 0.72, horseZ);
  group.add(plank);

  for (let s = -1; s <= 1; s++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.185, 0.076), barrierDarkMat);
    stripe.position.set(s * 0.44, 0.72, horseZ);
    group.add(stripe);
  }

  return group;
}
