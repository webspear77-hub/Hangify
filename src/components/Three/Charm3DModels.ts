import * as THREE from 'three';

export type CharmModelId =
  | 'evil-eye'
  | 'lemon-chilli'
  | 'hamsa'
  | 'gold-medallion'
  | 'star-shield'
  | 'tech-helmet'
  | 'thunder-hammer'
  | 'dark-bat'
  | 'solar-shield'
  | 'acrobat-hero'
  | 'custom-pendant';

// Shared PBR materials
const goldMat = new THREE.MeshStandardMaterial({
  color: 0xffd54f,
  metalness: 0.95,
  roughness: 0.18,
  envMapIntensity: 1.5,
});

const antiqueGoldMat = new THREE.MeshStandardMaterial({
  color: 0xe6a117,
  metalness: 0.9,
  roughness: 0.28,
  envMapIntensity: 1.2,
});

const silverMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  metalness: 0.95,
  roughness: 0.15,
});

const darkCharcoalMat = new THREE.MeshStandardMaterial({
  color: 0x1f1f22,
  roughness: 0.85,
  metalness: 0.1,
});

// 1. Blue Glass Evil Eye Charm (Multi-layer 3D Collectible)
export function createEvilEyeModel(): THREE.Group {
  const group = new THREE.Group();

  // Top golden attachment ring
  const topRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.025, 12, 24),
    goldMat
  );
  topRing.position.y = 0.85;
  group.add(topRing);

  // Twin golden suspension beads
  const bead1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), goldMat);
  bead1.position.y = 0.68;
  const bead2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), goldMat);
  bead2.position.y = 0.54;
  group.add(bead1);
  group.add(bead2);

  // Outer gold bezel rim
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.04, 16, 48),
    goldMat
  );
  group.add(bezel);

  // Main Deep Cobalt Blue Glass Body
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a8a,
    emissive: 0x0f172a,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    transmission: 0.35,
    ior: 1.52,
  });
  const glassDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.12, 48),
    glassMat
  );
  glassDisc.rotation.x = Math.PI / 2;
  group.add(glassDisc);

  // White layer disc
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.05,
  });
  const whiteDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.14, 40),
    whiteMat
  );
  whiteDisc.rotation.x = Math.PI / 2;
  group.add(whiteDisc);

  // Sky Blue / Turquoise Iris
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.2,
    metalness: 0.1,
  });
  const cyanDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 32),
    cyanMat
  );
  cyanDisc.rotation.x = Math.PI / 2;
  group.add(cyanDisc);

  // Deep Black Pupil
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.1,
    metalness: 0.2,
  });
  const pupilDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.18, 24),
    pupilMat
  );
  pupilDisc.rotation.x = Math.PI / 2;
  group.add(pupilDisc);

  // Front glossy clear convex cabochon dome for high-shine reflections
  const domeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.45,
    roughness: 0.02,
    transmission: 0.9,
    ior: 1.5,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 3),
    domeMat
  );
  dome.position.z = 0.04;
  group.add(dome);

  group.scale.setScalar(0.9);
  return group;
}

// 2. Realistic 3D Lemon & Green Chillies Charm (Nimbu Mirchi)
export function createLemonChilliModel(): THREE.Group {
  const group = new THREE.Group();

  // Top golden mounting loop
  const topRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 12, 24),
    goldMat
  );
  topRing.position.y = 1.05;
  group.add(topRing);

  // Top Charcoal Talisman Stone
  const charcoalGeom = new THREE.DodecahedronGeometry(0.12, 1);
  const charcoalTop = new THREE.Mesh(charcoalGeom, darkCharcoalMat);
  charcoalTop.position.y = 0.88;
  group.add(charcoalTop);

  // Tie thread collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 })
  );
  collar.position.y = 0.76;
  group.add(collar);

  // 6 Organic Curved Green Chillies radiating around the center
  const chilliMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.32,
    metalness: 0.08,
  });
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    roughness: 0.8,
  });

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const chilliGroup = new THREE.Group();

    // Curved spine path for the chilli
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(angle) * 0.28, -0.06, Math.sin(angle) * 0.28),
      new THREE.Vector3(Math.cos(angle) * 0.58, -0.16, Math.sin(angle) * 0.58),
      new THREE.Vector3(Math.cos(angle) * 0.75, -0.28, Math.sin(angle) * 0.75),
    ]);

    const chilliMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.045, 8, false),
      chilliMat
    );

    // Stem at base
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.03, 0.08, 8),
      stemMat
    );
    stem.position.set(0, 0.03, 0);

    chilliGroup.position.set(0, 0.72 - (i % 2) * 0.06, 0);
    chilliGroup.add(chilliMesh);
    chilliGroup.add(stem);
    group.add(chilliGroup);
  }

  // Realistic Textured 3D Lemon
  const lemonGeom = new THREE.SphereGeometry(0.38, 32, 24);
  lemonGeom.scale(1.0, 1.25, 0.95); // Prolate spheroid

  // Displace vertices to create lemon dimples and organic rind
  const posAttr = lemonGeom.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    // Taper into nipples at poles
    if (y > 0.38) {
      const t = (y - 0.38) / 0.1;
      posAttr.setX(i, posAttr.getX(i) * (1 - t * 0.5));
      posAttr.setZ(i, posAttr.getZ(i) * (1 - t * 0.5));
    }
  }
  lemonGeom.computeVertexNormals();

  const lemonMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.42,
    metalness: 0.04,
  });
  const lemon = new THREE.Mesh(lemonGeom, lemonMat);
  lemon.position.y = 0.12;
  group.add(lemon);

  // Bottom Charcoal Talisman Stone
  const bottomCharcoal = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.1, 1),
    darkCharcoalMat
  );
  bottomCharcoal.position.y = -0.45;
  group.add(bottomCharcoal);

  group.scale.setScalar(0.9);
  return group;
}

// 3. Ornate 3D Golden Hamsa Hand of Protection
export function createHamsaModel(): THREE.Group {
  const group = new THREE.Group();

  // Top ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.02, 12, 24),
    goldMat
  );
  ring.position.y = 0.92;
  group.add(ring);

  // Golden Hamsa Hand Base Shape
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.85);
  shape.quadraticCurveTo(0.2, 0.85, 0.22, 0.45); // Middle finger
  shape.quadraticCurveTo(0.38, 0.48, 0.4, 0.2); // Right finger
  shape.quadraticCurveTo(0.55, 0.15, 0.52, -0.15); // Right thumb
  shape.quadraticCurveTo(0.48, -0.55, 0, -0.6); // Base curve
  shape.quadraticCurveTo(-0.48, -0.55, -0.52, -0.15); // Left thumb
  shape.quadraticCurveTo(-0.55, 0.15, -0.4, 0.2); // Left finger
  shape.quadraticCurveTo(-0.38, 0.48, -0.22, 0.45);
  shape.quadraticCurveTo(-0.2, 0.85, 0, 0.85);

  const extrudeSettings = {
    steps: 1,
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 4,
  };

  const handGeom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  handGeom.center();
  const handMesh = new THREE.Mesh(handGeom, antiqueGoldMat);
  group.add(handMesh);

  // Turquoise Inlay Center
  const turquoiseMat = new THREE.MeshStandardMaterial({
    color: 0x0891b2,
    roughness: 0.25,
    metalness: 0.2,
  });
  const centerPlat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.12, 32),
    turquoiseMat
  );
  centerPlat.rotation.x = Math.PI / 2;
  centerPlat.position.z = 0.02;
  group.add(centerPlat);

  // Central Eye Bezel & Pupil
  const eyeBezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.02, 12, 24),
    goldMat
  );
  eyeBezel.position.z = 0.08;
  group.add(eyeBezel);

  const eyeCenter = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.1, metalness: 0.2 })
  );
  eyeCenter.scale.set(1.4, 0.9, 0.4);
  eyeCenter.position.z = 0.07;
  group.add(eyeCenter);

  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1 })
  );
  pupil.position.z = 0.1;
  group.add(pupil);

  group.scale.setScalar(0.85);
  return group;
}

// 4. Heavy Embossed 3D Gold Sun Medallion
export function createGoldMedallionModel(): THREE.Group {
  const group = new THREE.Group();

  // Top ring
  const topRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.025, 12, 24),
    goldMat
  );
  topRing.position.y = 0.72;
  group.add(topRing);

  // Heavy beveled coin base
  const coinGeom = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 48);
  const coinMesh = new THREE.Mesh(coinGeom, antiqueGoldMat);
  coinMesh.rotation.x = Math.PI / 2;
  group.add(coinMesh);

  // Beaded perimeter rim: 24 golden spheres
  const beadGeom = new THREE.SphereGeometry(0.03, 12, 12);
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const bead = new THREE.Mesh(beadGeom, goldMat);
    bead.position.set(Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, 0.055);
    group.add(bead);
  }

  // Raised 3D Sunburst Center & Rays
  const centerSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 24, 16),
    goldMat
  );
  centerSun.scale.set(1, 1, 0.35);
  centerSun.position.z = 0.06;
  group.add(centerSun);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const rayGeom = new THREE.ConeGeometry(0.04, 0.22, 8);
    const ray = new THREE.Mesh(rayGeom, goldMat);
    ray.position.set(Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, 0.06);
    ray.rotation.z = angle - Math.PI / 2;
    group.add(ray);
  }

  group.scale.setScalar(0.9);
  return group;
}

// 5. Vibranium Star Shield (Hero Collection)
export function createStarShieldModel(): THREE.Group {
  const group = new THREE.Group();

  // Top mounting ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.02, 12, 24),
    goldMat
  );
  ring.position.y = 0.72;
  group.add(ring);

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.85,
    roughness: 0.25,
  });

  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.85,
    roughness: 0.25,
  });

  // Concentric Rings with convex curve
  // Outer red ring
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 16, 48), crimsonMat);
  // Silver ring
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 16, 48), silverMat);
  // Inner red ring
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 16, 48), crimsonMat);
  // Center blue disc
  const centerBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 32), blueMat);
  centerBlue.rotation.x = Math.PI / 2;

  group.add(r1);
  group.add(r2);
  group.add(r3);
  group.add(centerBlue);

  // 3D Extruded Silver 5-Point Star
  const starShape = new THREE.Shape();
  const outerR = 0.16;
  const innerR = 0.07;
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  const starGeom = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  starGeom.center();
  const star = new THREE.Mesh(starGeom, silverMat);
  star.position.z = 0.06;
  group.add(star);

  group.scale.setScalar(0.9);
  return group;
}

// 6. High-Tech Armor Helmet (Hero Collection)
export function createTechHelmetModel(): THREE.Group {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 12, 24),
    goldMat
  );
  ring.position.y = 0.72;
  group.add(ring);

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    metalness: 0.9,
    roughness: 0.2,
  });

  // Red Helmet Outer Shell
  const shellGeom = new THREE.SphereGeometry(0.48, 24, 24);
  shellGeom.scale(0.85, 1.1, 0.9);
  const shell = new THREE.Mesh(shellGeom, crimsonMat);
  group.add(shell);

  // Gold Faceplate (faceted beveled mask)
  const faceGeom = new THREE.CylinderGeometry(0.3, 0.22, 0.6, 6);
  const faceplate = new THREE.Mesh(faceGeom, goldMat);
  faceplate.position.set(0, -0.05, 0.22);
  faceplate.rotation.y = Math.PI / 6;
  group.add(faceplate);

  // Glowing Cyan Visor Eyes
  const eyeMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
  });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.05), eyeMat);
  eyeL.position.set(-0.11, 0.02, 0.38);
  eyeL.rotation.z = -0.15;
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.05), eyeMat);
  eyeR.position.set(0.11, 0.02, 0.38);
  eyeR.rotation.z = 0.15;
  group.add(eyeL);
  group.add(eyeR);

  group.scale.setScalar(0.85);
  return group;
}

// 7. Nordic Thunder Hammer (Mjolnir Fantasy Collectible)
export function createThunderHammerModel(): THREE.Group {
  const group = new THREE.Group();

  // Top pommel ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 12, 24),
    silverMat
  );
  ring.position.y = 0.85;
  group.add(ring);

  // Leather wrapped handle
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.8,
  });
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.7, 16),
    handleMat
  );
  handle.position.y = 0.45;
  group.add(handle);

  // Handle gold wire wraps
  for (let i = 0; i < 5; i++) {
    const wrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.008, 8, 16),
      goldMat
    );
    wrap.position.y = 0.25 + i * 0.09;
    wrap.rotation.x = Math.PI / 2;
    group.add(wrap);
  }

  // Heavy beveled stone hammerhead
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.4,
    roughness: 0.6,
  });
  const hammerhead = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.42, 0.42),
    stoneMat
  );
  hammerhead.position.y = 0.0;
  group.add(hammerhead);

  // Glowing Electric Blue Rune Core
  const runeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const rune = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 16), runeMat);
  rune.position.set(0, 0, 0.22);
  group.add(rune);

  group.scale.setScalar(0.85);
  return group;
}

// 8. Dark Knight Winged Bat Emblem (Hero Collection)
export function createDarkBatModel(): THREE.Group {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 12, 24),
    silverMat
  );
  ring.position.y = 0.52;
  group.add(ring);

  const batShape = new THREE.Shape();
  batShape.moveTo(0, 0.35);
  batShape.lineTo(0.08, 0.38);
  batShape.lineTo(0.06, 0.15);
  batShape.quadraticCurveTo(0.35, 0.32, 0.65, 0.35);
  batShape.quadraticCurveTo(0.55, 0.02, 0.45, -0.05);
  batShape.quadraticCurveTo(0.32, -0.22, 0.22, -0.15);
  batShape.quadraticCurveTo(0.12, -0.32, 0, -0.42);
  batShape.quadraticCurveTo(-0.12, -0.32, -0.22, -0.15);
  batShape.quadraticCurveTo(-0.32, -0.22, -0.45, -0.05);
  batShape.quadraticCurveTo(-0.55, 0.02, -0.65, 0.35);
  batShape.quadraticCurveTo(-0.35, 0.32, -0.06, 0.15);
  batShape.lineTo(-0.08, 0.38);
  batShape.lineTo(0, 0.35);

  const batGeom = new THREE.ExtrudeGeometry(batShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  batGeom.center();

  const batMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.85,
    roughness: 0.25,
  });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  group.add(batMesh);

  group.scale.setScalar(0.9);
  return group;
}

// 9. Solar Diamond Shield (Krypton Hero Collection)
export function createSolarShieldModel(): THREE.Group {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 12, 24),
    goldMat
  );
  ring.position.y = 0.65;
  group.add(ring);

  // 3D Diamond Shield Shape
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 0.5);
  shieldShape.lineTo(0.48, 0.45);
  shieldShape.lineTo(0.55, 0.1);
  shieldShape.lineTo(0, -0.55);
  shieldShape.lineTo(-0.55, 0.1);
  shieldShape.lineTo(-0.48, 0.45);
  shieldShape.closePath();

  const shieldGeom = new THREE.ExtrudeGeometry(shieldShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  shieldGeom.center();

  // Outer gold bezel
  const shieldMesh = new THREE.Mesh(shieldGeom, goldMat);
  group.add(shieldMesh);

  // Inner Crimson Enamel Inlay
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.2,
    metalness: 0.4,
  });
  const innerPlat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.08), innerMat);
  innerPlat.position.z = 0.01;
  group.add(innerPlat);

  // Raised 3D Gold S Emblem
  const sGeom = new THREE.TorusGeometry(0.18, 0.04, 12, 24, Math.PI * 1.5);
  const sMesh = new THREE.Mesh(sGeom, goldMat);
  sMesh.position.z = 0.06;
  group.add(sMesh);

  group.scale.setScalar(0.9);
  return group;
}

// 10. Articulated 3D Acrobat Hero Figurine (Hanging from rope)
export function createAcrobatHeroModel(upsideDown: boolean = false): THREE.Group {
  const group = new THREE.Group();

  const suitRed = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.4,
    roughness: 0.45,
  });
  const suitBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.4,
    roughness: 0.45,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.1,
    metalness: 0.2,
  });

  // Grip hands at top
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), suitRed);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), suitRed);
  handL.position.set(-0.06, 0.8, 0);
  handR.position.set(0.06, 0.8, 0);
  group.add(handL);
  group.add(handR);

  // Arms reaching up to rope
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.35, 12), suitRed);
  armL.position.set(-0.12, 0.62, 0);
  armL.rotation.z = 0.35;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.35, 12), suitRed);
  armR.position.set(0.12, 0.62, 0);
  armR.rotation.z = -0.35;
  group.add(armL);
  group.add(armR);

  // Masked Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), suitRed);
  head.scale.set(0.9, 1.1, 1.0);
  head.position.set(0, 0.45, 0.05);
  group.add(head);

  // High-contrast angled mask eyes
  const eyeMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.02), eyeMat);
  eyeMeshL.position.set(-0.05, 0.46, 0.15);
  eyeMeshL.rotation.z = -0.25;
  const eyeMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.02), eyeMat);
  eyeMeshR.position.set(0.05, 0.46, 0.15);
  eyeMeshR.rotation.z = 0.25;
  group.add(eyeMeshL);
  group.add(eyeMeshR);

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.32, 16), suitRed);
  torso.position.set(0, 0.22, 0);
  group.add(torso);

  // Flank blue panels
  const flankL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.12), suitBlue);
  flankL.position.set(-0.1, 0.22, 0);
  const flankR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.12), suitBlue);
  flankR.position.set(0.1, 0.22, 0);
  group.add(flankL);
  group.add(flankR);

  // Dynamic Bent Legs
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.35, 12), suitBlue);
  legL.position.set(-0.14, -0.05, 0.05);
  legL.rotation.z = 0.45;
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.35, 12), suitBlue);
  legR.position.set(0.14, -0.05, -0.05);
  legR.rotation.z = -0.45;
  group.add(legL);
  group.add(legR);

  // Boots
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.1), suitRed);
  bootL.position.set(-0.25, -0.22, 0.08);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.1), suitRed);
  bootR.position.set(0.25, -0.22, -0.08);
  group.add(bootL);
  group.add(bootR);

  if (upsideDown) {
    group.rotation.z = Math.PI;
    group.position.y = 0.4;
  }

  group.scale.setScalar(0.85);
  return group;
}

// 11. Custom 3D Photo Frame Pendant
export function createCustomPendantModel(imageTextureUrl?: string, title?: string): THREE.Group {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 12, 24),
    goldMat
  );
  ring.position.y = 0.72;
  group.add(ring);

  // Top metallic clip
  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.06),
    silverMat
  );
  clip.position.y = 0.6;
  group.add(clip);

  // Frame backplate
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.6,
    metalness: 0.2,
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.06), frameMat);
  group.add(frame);

  // Inner Photo Canvas
  let photoMat: THREE.Material;
  if (imageTextureUrl) {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(imageTextureUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    photoMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 });
  } else {
    photoMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.4,
    });
  }

  const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.75), photoMat);
  photoMesh.position.set(0, 0.06, 0.035);
  group.add(photoMesh);

  // Front protective glossy glass cover
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.9),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2,
      roughness: 0.05,
      transmission: 0.9,
    })
  );
  glass.position.set(0, 0, 0.04);
  group.add(glass);

  group.scale.setScalar(0.85);
  return group;
}

export function createCharmModelById(id: CharmModelId, upsideDown: boolean = false): THREE.Group {
  switch (id) {
    case 'evil-eye':
      return createEvilEyeModel();
    case 'lemon-chilli':
      return createLemonChilliModel();
    case 'hamsa':
      return createHamsaModel();
    case 'gold-medallion':
      return createGoldMedallionModel();
    case 'star-shield':
      return createStarShieldModel();
    case 'tech-helmet':
      return createTechHelmetModel();
    case 'thunder-hammer':
      return createThunderHammerModel();
    case 'dark-bat':
      return createDarkBatModel();
    case 'solar-shield':
      return createSolarShieldModel();
    case 'acrobat-hero':
      return createAcrobatHeroModel(upsideDown);
    case 'custom-pendant':
    default:
      return createCustomPendantModel();
  }
}
