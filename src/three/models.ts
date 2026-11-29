import * as THREE from 'three';
import { VECTOR_COLORS } from '../physics/electromagnetism';
import {
  createBreadboardTexture,
  createContactShadowTexture,
  createPoleFaceTexture,
  createVectorBadgeTexture,
} from './proceduralTextures';

const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _basisMat = new THREE.Matrix4();
const _xAxis = new THREE.Vector3();
const _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3();

export interface VectorArrowRig {
  group: THREE.Group;
  shaft: THREE.Mesh;
  collar: THREE.Mesh;
  head: THREE.Mesh;
  badge: THREE.Sprite;
  baseColor: THREE.Color;
  badgeMatNormal: THREE.SpriteMaterial;
  badgeMatHidden: THREE.SpriteMaterial;
}

export function createVectorArrow(
  symbol: string,
  colorHex: string,
  maxAnisotropy: number,
  options?: { radius?: number; headRadius?: number; headLength?: number }
): VectorArrowRig {
  const radius = options?.radius ?? 0.048;
  const headRadius = options?.headRadius ?? 0.135;
  const headLength = options?.headLength ?? 0.34;

  const group = new THREE.Group();
  const baseColor = new THREE.Color(colorHex);
  const mat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness: 0.28,
    metalness: 0.25,
    emissive: baseColor,
    emissiveIntensity: 0.22,
  });

  // Unit-length shaft along +Y from 0 to 1 (scaled dynamically)
  const shaftGeo = new THREE.CylinderGeometry(radius, radius, 1, 16);
  shaftGeo.translate(0, 0.5, 0);
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.castShadow = true;

  const collarGeo = new THREE.CylinderGeometry(radius * 1.45, radius * 1.45, 0.05, 16);
  const collar = new THREE.Mesh(collarGeo, mat);

  const headGeo = new THREE.ConeGeometry(headRadius, headLength, 20);
  headGeo.translate(0, headLength * 0.5, 0);
  const head = new THREE.Mesh(headGeo, mat);
  head.castShadow = true;

  const badgeTex = createVectorBadgeTexture(symbol, colorHex, maxAnisotropy);
  const badgeMatNormal = new THREE.SpriteMaterial({
    map: badgeTex,
    depthTest: false,
    transparent: true,
  });
  const hiddenTex = createVectorBadgeTexture('?', '#F59E0B', maxAnisotropy);
  const badgeMatHidden = new THREE.SpriteMaterial({
    map: hiddenTex,
    depthTest: false,
    transparent: true,
  });

  const badge = new THREE.Sprite(badgeMatNormal);
  badge.scale.set(0.55, 0.55, 1);
  badge.renderOrder = 20;

  group.add(shaft, collar, head, badge);

  return {
    group,
    shaft,
    collar,
    head,
    badge,
    baseColor,
    badgeMatNormal,
    badgeMatHidden,
  };
}

export function updateVectorArrow(
  rig: VectorArrowRig,
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  length: number,
  options?: { hidden?: boolean; headLength?: number }
) {
  const len = direction.length();
  if (len < 1e-4 || length < 0.05) {
    rig.group.visible = false;
    return;
  }
  rig.group.visible = true;

  _dir.copy(direction).normalize();
  _quat.setFromUnitVectors(_up, _dir);

  rig.group.position.copy(origin);
  rig.group.quaternion.copy(_quat);

  const headLen = options?.headLength ?? 0.34;
  const shaftLen = Math.max(0.08, length - headLen);

  rig.shaft.scale.set(1, shaftLen, 1);
  rig.collar.position.set(0, shaftLen, 0);
  rig.head.position.set(0, shaftLen, 0);
  rig.badge.position.set(0, shaftLen + headLen + 0.34, 0);

  const mat = rig.shaft.material as THREE.MeshStandardMaterial;
  if (options?.hidden) {
    mat.color.set('#64748b');
    mat.emissive.set('#475569');
    mat.emissiveIntensity = 0.12;
    rig.badge.material = rig.badgeMatHidden;
  } else {
    mat.color.copy(rig.baseColor);
    mat.emissive.copy(rig.baseColor);
    mat.emissiveIntensity = 0.24;
    rig.badge.material = rig.badgeMatNormal;
  }
}

export function createWorkbench(maxAnisotropy: number): THREE.Group {
  const bench = new THREE.Group();
  const breadboardTex = createBreadboardTexture(maxAnisotropy);

  // Main optical breadboard surface (top at y = -2.1)
  const topMat = new THREE.MeshStandardMaterial({
    map: breadboardTex,
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.35,
  });
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.24, 7.6), topMat);
  topPlate.position.set(0, -2.22, 0);
  topPlate.receiveShadow = true;

  // Brushed anodized aluminum trim rails around the perimeter
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.28,
    metalness: 0.85,
  });
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.32, 0.14), trimMat);
  frontTrim.position.set(0, -2.24, 3.85);
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.32, 0.14), trimMat);
  backTrim.position.set(0, -2.24, -3.85);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 7.84), trimMat);
  leftTrim.position.set(-5.85, -2.24, 0);
  const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 7.84), trimMat);
  rightTrim.position.set(5.85, -2.24, 0);

  // 4 rubberized vibration-damping lab feet
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
    metalness: 0.1,
  });
  const footGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.35, 16);
  const footOffsets = [
    [-5.2, -2.52, -3.2],
    [5.2, -2.52, -3.2],
    [-5.2, -2.52, 3.2],
    [5.2, -2.52, 3.2],
  ];
  footOffsets.forEach(([fx, fy, fz]) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, fy, fz);
    bench.add(foot);
  });

  // Corner reference axis triad (+X, +Y, +Z) grounded on bench corner
  const triad = new THREE.Group();
  triad.position.set(-4.85, -2.06, 3.15);
  const axisX = createVectorArrow('+X', '#ef4444', maxAnisotropy, {
    radius: 0.02,
    headRadius: 0.055,
    headLength: 0.14,
  });
  updateVectorArrow(axisX, new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0), 0.65, {
    headLength: 0.14,
  });
  axisX.badge.scale.set(0.32, 0.32, 1);

  const axisY = createVectorArrow('+Y', '#22c55e', maxAnisotropy, {
    radius: 0.02,
    headRadius: 0.055,
    headLength: 0.14,
  });
  updateVectorArrow(axisY, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), 0.65, {
    headLength: 0.14,
  });
  axisY.badge.scale.set(0.32, 0.32, 1);

  const axisZ = createVectorArrow('+Z', '#3b82f6', maxAnisotropy, {
    radius: 0.02,
    headRadius: 0.055,
    headLength: 0.14,
  });
  updateVectorArrow(axisZ, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 1), 0.65, {
    headLength: 0.14,
  });
  axisZ.badge.scale.set(0.32, 0.32, 1);

  triad.add(axisX.group, axisY.group, axisZ.group);

  bench.add(topPlate, frontTrim, backTrim, leftTrim, rightTrim, triad);
  return bench;
}

export interface CorkscrewRig {
  group: THREE.Group;
  corkscrewGroup: THREE.Group;
  ringsGroup: THREE.Group;
  ringArrows: { holder: THREE.Group; radius: number; phase: number; arrow: THREE.Group }[];
  currentBeads: THREE.Mesh[];
  currentArrow: VectorArrowRig;
  bBadge: THREE.Sprite;
  bBadgeNormal: THREE.SpriteMaterial;
  bBadgeHidden: THREE.SpriteMaterial;
}

export function createCorkscrewRig(maxAnisotropy: number): CorkscrewRig {
  const group = new THREE.Group();
  const shadowTex = createContactShadowTexture();

  // Grounding contact shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 32),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -2.085;
  group.add(shadowDisc);

  // Pedestal mount & brass terminal
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.7,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.05,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.22,
    metalness: 0.88,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd9734e,
    roughness: 0.2,
    metalness: 0.92,
  });

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.22, 32), baseMat);
  basePlinth.position.y = -1.99;
  basePlinth.castShadow = true;
  basePlinth.receiveShadow = true;

  const lowerInsulator = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.35, 24), ceramicMat);
  lowerInsulator.position.y = -1.72;

  const lowerCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), brassMat);
  lowerCollar.position.y = -1.48;

  // Support gantry posts holding the top terminal
  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 4.3, 16);
  const leftPost = new THREE.Mesh(postGeo, baseMat);
  leftPost.position.set(-2.6, 0.05, 0);
  const rightPost = new THREE.Mesh(postGeo, baseMat);
  rightPost.position.set(2.6, 0.05, 0);

  const topCrossbar = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.18, 0.26), baseMat);
  topCrossbar.position.set(0, 2.22, 0);

  const topInsulator = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.32, 24), ceramicMat);
  topInsulator.position.y = 1.98;

  // Main straight copper conductor wire along Y-axis
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 24), copperMat);
  wire.position.y = 0.2;
  wire.castShadow = true;

  group.add(
    basePlinth,
    lowerInsulator,
    lowerCollar,
    leftPost,
    rightPost,
    topCrossbar,
    topInsulator,
    wire
  );

  // Animated current charge beads along the wire
  const currentBeads: THREE.Mesh[] = [];
  const beadGeo = new THREE.SphereGeometry(0.115, 16, 16);
  const beadMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  for (let i = 0; i < 6; i++) {
    const bead = new THREE.Mesh(beadGeo, beadMat);
    group.add(bead);
    currentBeads.push(bead);
  }

  // Primary Current vector arrow (I) offset cleanly beside the wire
  const currentArrow = createVectorArrow('I', VECTOR_COLORS.I, maxAnisotropy);
  group.add(currentArrow.group);

  // Concentric circular magnetic field rings around the wire
  const ringsGroup = new THREE.Group();
  const ringMat = new THREE.MeshStandardMaterial({
    color: VECTOR_COLORS.B,
    emissive: VECTOR_COLORS.B,
    emissiveIntensity: 0.28,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: 0.86,
  });

  const ringRadii = [0.95, 1.55, 2.15];
  const ringY = [0.65, 0.05, -0.55];
  const ringArrows: CorkscrewRig['ringArrows'] = [];

  ringRadii.forEach((radius, idx) => {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.028, 12, 64), ringMat);
    torus.rotation.x = Math.PI / 2;
    torus.position.y = ringY[idx];
    ringsGroup.add(torus);

    const numArrows = 4;
    for (let a = 0; a < numArrows; a++) {
      const holder = new THREE.Group();
      holder.position.y = ringY[idx];

      // Arrow cone pointing along tangent (+Z at +X for CCW from top)
      const arrow = new THREE.Group();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.28, 16),
        new THREE.MeshStandardMaterial({
          color: VECTOR_COLORS.B,
          emissive: VECTOR_COLORS.B,
          emissiveIntensity: 0.45,
          roughness: 0.25,
        })
      );
      cone.rotation.x = -Math.PI / 2; // tip along -Z by default
      arrow.add(cone);
      arrow.position.set(radius, 0, 0);

      holder.add(arrow);
      ringsGroup.add(holder);

      ringArrows.push({
        holder,
        radius,
        phase: (a * Math.PI * 2) / numArrows + idx * 0.4,
        arrow,
      });
    }
  });

  const bBadgeNormal = new THREE.SpriteMaterial({
    map: createVectorBadgeTexture('B', VECTOR_COLORS.B, maxAnisotropy),
    depthTest: false,
    transparent: true,
  });
  const bBadgeHidden = new THREE.SpriteMaterial({
    map: createVectorBadgeTexture('?', '#F59E0B', maxAnisotropy),
    depthTest: false,
    transparent: true,
  });
  const bBadge = new THREE.Sprite(bBadgeNormal);
  bBadge.scale.set(0.55, 0.55, 1);
  bBadge.position.set(1.85, 0.45, 1.25);
  bBadge.renderOrder = 20;
  ringsGroup.add(bBadge);
  group.add(ringsGroup);

  // 3D Composite Right-Handed Corkscrew (around the wire axis, offset slightly in +X/+Z or coaxial)
  // Placing a sleek coaxial transparent-brass helix + handle around the wire makes the rotation & advance crystal clear!
  const corkscrewGroup = new THREE.Group();
  corkscrewGroup.position.set(-1.35, 0.1, 0.9); // Adjacent to wire so nothing clips or hides the wire!

  // Right-handed helix curve advancing along +Y: (R cos t, pitch * t, -R sin t)
  const helixPts: THREE.Vector3[] = [];
  const turns = 3.2;
  const totalPts = 96;
  const helixR = 0.2;
  const helixH = 1.15;
  for (let i = 0; i <= totalPts; i++) {
    const t = (i / totalPts) * turns * Math.PI * 2;
    const y = (i / totalPts) * helixH - helixH * 0.5;
    helixPts.push(new THREE.Vector3(helixR * Math.cos(t), y, -helixR * Math.sin(t)));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const screwCoil = new THREE.Mesh(new THREE.TubeGeometry(helixCurve, 80, 0.042, 10, false), brassMat);
  screwCoil.castShadow = true;

  // Tapered screw tip at +Y end and collar + T-handle at -Y end (or handle at top? Standard corkscrew has handle at tail and tip at advancing end; let's make it double-clear with a nose cone pointing in advance dir, or a classic T-handle on top and tip below—wait: if handle is at bottom/top, let's put an indicator sleeve + T-handle on top and pointed tip at bottom? Even better: central shaft + pointed tip at +Y (pointing up) or flip quaternion when current reverses!)
  const screwCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.45, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.25, metalness: 0.85 })
  );
  screwCore.position.y = -0.15;

  const tipCone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 16), brassMat);
  tipCone.position.y = 0.7;

  const handleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 18), brassMat);
  handleCollar.position.y = -0.82;

  const tHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.95, 16),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45, metalness: 0.2 })
  );
  tHandle.rotation.z = Math.PI / 2;
  tHandle.position.y = -0.9;

  // Rotation sense ring around the corkscrew handle
  const rotArcMat = new THREE.MeshStandardMaterial({
    color: VECTOR_COLORS.B,
    emissive: VECTOR_COLORS.B,
    emissiveIntensity: 0.35,
  });
  const rotArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.022, 10, 40, Math.PI * 1.4),
    rotArcMat
  );
  rotArc.rotation.x = Math.PI / 2;
  rotArc.position.y = 0.05;

  const rotArcTip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 14), rotArcMat);
  rotArcTip.rotation.x = -Math.PI / 2; // Leads along -Z at +X (CCW from top when +Y, CW from top when flipped to -Y)
  rotArcTip.position.set(0.58, 0.05, 0);

  corkscrewGroup.add(screwCoil, screwCore, tipCone, handleCollar, tHandle, rotArc, rotArcTip);
  group.add(corkscrewGroup);

  return {
    group,
    corkscrewGroup,
    ringsGroup,
    ringArrows,
    currentBeads,
    currentArrow,
    bBadge,
    bBadgeNormal,
    bBadgeHidden,
  };
}

export interface MagnetRailsRig {
  group: THREE.Group;
  railsGroup: THREE.Group;
  leftPoleMesh: THREE.Mesh;
  rightPoleMesh: THREE.Mesh;
  leftFace: THREE.Mesh;
  rightFace: THREE.Mesh;
  nTex: THREE.CanvasTexture;
  sTex: THREE.CanvasTexture;
  nMat: THREE.MeshStandardMaterial;
  sMat: THREE.MeshStandardMaterial;
  bFieldArrows: VectorArrowRig[];
  rodGroup: THREE.Group;
  rodDragProxy: THREE.Mesh;
  rodBeads: THREE.Mesh[];
  arrowV: VectorArrowRig;
  arrowB: VectorArrowRig;
  arrowI: VectorArrowRig;
  arrowF: VectorArrowRig;
}

export function createMagnetRailsRig(maxAnisotropy: number): MagnetRailsRig {
  const group = new THREE.Group();
  const shadowTex = createContactShadowTexture();

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 32),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -2.085;
  group.add(shadowDisc);

  const yokeMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.8,
  });

  // Heavy steel U-yoke base holding the N and S pole blocks
  const yokeBase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.28, 2.4), yokeMat);
  yokeBase.position.y = -1.96;
  yokeBase.receiveShadow = true;
  yokeBase.castShadow = true;

  const leftStand = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.85, 2.1), yokeMat);
  leftStand.position.set(-3.35, -0.95, 0);
  const rightStand = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.85, 2.1), yokeMat);
  rightStand.position.set(3.35, -0.95, 0);
  group.add(yokeBase, leftStand, rightStand);

  const nMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.35,
    metalness: 0.25,
  });
  const sMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.35,
    metalness: 0.25,
  });

  const nTex = createPoleFaceTexture('N', '#dc2626', '#fca5a5', maxAnisotropy);
  const sTex = createPoleFaceTexture('S', '#2563eb', '#93c5fd', maxAnisotropy);

  const poleGeo = new THREE.BoxGeometry(1.35, 1.5, 2.2);
  const leftPoleMesh = new THREE.Mesh(poleGeo, nMat);
  leftPoleMesh.position.set(-2.65, 0.25, 0);
  leftPoleMesh.castShadow = true;

  const rightPoleMesh = new THREE.Mesh(poleGeo, sMat);
  rightPoleMesh.position.set(2.65, 0.25, 0);
  rightPoleMesh.castShadow = true;

  const faceGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const leftFace = new THREE.Mesh(
    faceGeo,
    new THREE.MeshStandardMaterial({ map: nTex, roughness: 0.3, metalness: 0.1 })
  );
  leftFace.position.set(-1.96, 0.25, 0);
  leftFace.rotation.y = Math.PI / 2;

  const rightFace = new THREE.Mesh(
    faceGeo,
    new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.3, metalness: 0.1 })
  );
  rightFace.position.set(1.96, 0.25, 0);
  rightFace.rotation.y = -Math.PI / 2;

  // Front-facing N/S badges on the pole faces so they're always readable from the front camera
  const frontLeftBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    leftFace.material
  );
  frontLeftBadge.position.set(0, 0, 1.11);
  leftPoleMesh.add(frontLeftBadge);

  const frontRightBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    rightFace.material
  );
  frontRightBadge.position.set(0, 0, 1.11);
  rightPoleMesh.add(frontRightBadge);

  group.add(leftPoleMesh, rightPoleMesh, leftFace, rightFace);

  // Uniform B-field arrows spanning between pole faces
  const bFieldArrows: VectorArrowRig[] = [];
  const offsets = [
    [-0.65, -0.65],
    [0.65, -0.65],
    [-0.65, 0.65],
    [0.65, 0.65],
  ];
  offsets.forEach(([oy, oz]) => {
    const arr = createVectorArrow('B', VECTOR_COLORS.B, maxAnisotropy, {
      radius: 0.025,
      headRadius: 0.075,
      headLength: 0.22,
    });
    arr.badge.visible = false; // Keep central B arrow badged, background lines clean
    arr.group.userData.offset = new THREE.Vector3(0, oy + 0.25, oz);
    group.add(arr.group);
    bFieldArrows.push(arr);
  });

  // Parallel copper guide rails along Z-axis for the movable rod (hidden in free-charge Lorentz mode)
  const railsGroup = new THREE.Group();
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd9734e,
    roughness: 0.22,
    metalness: 0.9,
  });
  const railGeo = new THREE.CylinderGeometry(0.05, 0.05, 4.2, 16);
  railGeo.rotateX(Math.PI / 2);
  const railLeft = new THREE.Mesh(railGeo, copperMat);
  railLeft.position.set(-1.1, -1.35, 0);
  const railRight = new THREE.Mesh(railGeo, copperMat);
  railRight.position.set(1.1, -1.35, 0);

  const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.55, 16);
  const postMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
  [
    [-1.1, -1.62, -1.8],
    [1.1, -1.62, -1.8],
    [-1.1, -1.62, 1.8],
    [1.1, -1.62, 1.8],
  ].forEach(([px, py, pz]) => {
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(px, py, pz);
    railsGroup.add(p);
  });
  railsGroup.add(railLeft, railRight);
  group.add(railsGroup);

  // Movable Conducting Rod assembly
  const rodGroup = new THREE.Group();
  rodGroup.position.set(0, 0.25, 0);

  const rodBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 3.0, 24),
    copperMat
  );
  rodBody.rotation.x = Math.PI / 2; // Lies along Z-axis by default
  rodBody.castShadow = true;

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.25,
    metalness: 0.88,
  });
  const endCap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 20), brassMat);
  endCap1.rotation.x = Math.PI / 2;
  endCap1.position.z = 1.45;
  const endCap2 = endCap1.clone();
  endCap2.position.z = -1.45;

  const gripSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.55, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.15 })
  );
  gripSleeve.rotation.x = Math.PI / 2;

  // Invisible slightly wider drag proxy for effortless mouse/touch raycasting
  const rodDragProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 3.2, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  rodDragProxy.rotation.x = Math.PI / 2;
  rodDragProxy.userData.draggable = 'conductor';

  rodGroup.add(rodBody, endCap1, endCap2, gripSleeve, rodDragProxy);

  // Animated charge beads moving along the conducting rod
  const rodBeads: THREE.Mesh[] = [];
  const beadGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const beadMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.75,
  });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(beadGeo, beadMat);
    rodGroup.add(b);
    rodBeads.push(b);
  }

  group.add(rodGroup);

  const arrowV = createVectorArrow('v', VECTOR_COLORS.v, maxAnisotropy);
  const arrowB = createVectorArrow('B', VECTOR_COLORS.B, maxAnisotropy);
  const arrowI = createVectorArrow('I', VECTOR_COLORS.I, maxAnisotropy);
  const arrowF = createVectorArrow('F', VECTOR_COLORS.F, maxAnisotropy);

  group.add(arrowV.group, arrowB.group, arrowI.group, arrowF.group);

  return {
    group,
    railsGroup,
    leftPoleMesh,
    rightPoleMesh,
    leftFace,
    rightFace,
    nTex,
    sTex,
    nMat,
    sMat,
    bFieldArrows,
    rodGroup,
    rodDragProxy,
    rodBeads,
    arrowV,
    arrowB,
    arrowI,
    arrowF,
  };
}

export interface ArticulatedHandRig {
  group: THREE.Group;
  handType: 'right' | 'left';
  thumbGroup: THREE.Group;
  foreGroup: THREE.Group;
  middleGroup: THREE.Group;
  thumbMat: THREE.MeshStandardMaterial;
  foreMat: THREE.MeshStandardMaterial;
  middleMat: THREE.MeshStandardMaterial;
}

/**
 * Builds an anatomical 3D hand where:
 * - Local +Y = Thumb
 * - Local +Z = Forefinger
 * - Local +X = Right Middle Finger (or Local -X = Left Middle Finger)
 */
export function createArticulatedHand(handType: 'right' | 'left'): ArticulatedHandRig {
  const group = new THREE.Group();
  const sideSign = handType === 'right' ? 1 : -1;

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe2c7b3,
    roughness: 0.62,
    metalness: 0.04,
  });
  const cuffMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.4,
  });

  const thumbMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.32,
    metalness: 0.15,
    emissive: 0x10b981,
    emissiveIntensity: 0.18,
  });
  const foreMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.32,
    metalness: 0.15,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.18,
  });
  const middleMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.18,
  });

  // Palm block oriented so wrist is at -Z, knuckles at +Z, thumb side at +Y, palm facing sideSign * +X
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.62), skinMat);
  palm.castShadow = true;

  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.34, 18), cuffMat);
  wrist.rotation.x = Math.PI / 2;
  wrist.position.set(0, -0.02, -0.45);

  // Curled ring and pinky fingers tucked cleanly into the palm
  [-0.14, -0.24].forEach((yOff) => {
    const curled = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 6, 10), skinMat);
    curled.position.set(sideSign * 0.14, yOff, 0.28);
    curled.rotation.z = sideSign * (Math.PI * 0.42);
    group.add(curled);
  });

  // Forefinger extending along local +Z
  const foreGroup = new THREE.Group();
  foreGroup.position.set(0, 0.19, 0.31);
  const foreProx = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.38, 8, 12), foreMat);
  foreProx.rotation.x = Math.PI / 2;
  foreProx.position.z = 0.22;
  const foreTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 14), foreMat);
  foreTip.rotation.x = Math.PI / 2;
  foreTip.position.z = 0.48;
  foreGroup.add(foreProx, foreTip);

  // Thumb extending along local +Y
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(sideSign * 0.04, 0.26, 0.05);
  const thumbProx = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 8, 12), thumbMat);
  thumbProx.position.y = 0.2;
  const thumbTip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.15, 14), thumbMat);
  thumbTip.position.y = 0.45;
  thumbGroup.add(thumbProx, thumbTip);

  // Middle finger extending along local (sideSign * +X)
  const middleGroup = new THREE.Group();
  middleGroup.position.set(sideSign * 0.1, 0.04, 0.3);
  const midProx = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.42, 8, 12), middleMat);
  midProx.rotation.z = -sideSign * (Math.PI / 2);
  midProx.position.x = sideSign * 0.24;
  const midTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 14), middleMat);
  midTip.rotation.z = -sideSign * (Math.PI / 2);
  midTip.position.x = sideSign * 0.52;
  middleGroup.add(midProx, midTip);

  group.add(palm, wrist, foreGroup, thumbGroup, middleGroup);
  group.scale.setScalar(0.95);

  return {
    group,
    handType,
    thumbGroup,
    foreGroup,
    middleGroup,
    thumbMat,
    foreMat,
    middleMat,
  };
}

export function orientArticulatedHand(
  hand: ArticulatedHandRig,
  position: THREE.Vector3,
  thumbDir: THREE.Vector3,
  foreDir: THREE.Vector3,
  middleDir: THREE.Vector3,
  colors: { thumb: string; fore: string; middle: string }
) {
  if (thumbDir.lengthSq() < 1e-4 || foreDir.lengthSq() < 1e-4 || middleDir.lengthSq() < 1e-4) {
    hand.group.visible = false;
    return;
  }
  hand.group.visible = true;
  hand.group.position.copy(position);

  _yAxis.copy(thumbDir).normalize();
  _zAxis.copy(foreDir).normalize();
  _xAxis.copy(middleDir).normalize();
  if (hand.handType === 'left') {
    _xAxis.negate();
  }

  _basisMat.makeBasis(_xAxis, _yAxis, _zAxis);
  hand.group.quaternion.setFromRotationMatrix(_basisMat);

  hand.thumbMat.color.set(colors.thumb);
  hand.thumbMat.emissive.set(colors.thumb);
  hand.foreMat.color.set(colors.fore);
  hand.foreMat.emissive.set(colors.fore);
  hand.middleMat.color.set(colors.middle);
  hand.middleMat.emissive.set(colors.middle);
}

export interface ElectricLorentzRig {
  group: THREE.Group;
  platesGroup: THREE.Group;
  leftPlate: THREE.Mesh;
  rightPlate: THREE.Mesh;
  posPlateMat: THREE.MeshStandardMaterial;
  negPlateMat: THREE.MeshStandardMaterial;
  posTex: THREE.CanvasTexture;
  negTex: THREE.CanvasTexture;
  leftPlateBadge: THREE.Mesh;
  rightPlateBadge: THREE.Mesh;
  eFieldArrows: VectorArrowRig[];
  particleGroup: THREE.Group;
  particleSphere: THREE.Mesh;
  particleBadge: THREE.Sprite;
  posParticleTex: THREE.CanvasTexture;
  negParticleTex: THREE.CanvasTexture;
  velocityHandle: THREE.Mesh;
  arrowE: VectorArrowRig;
  arrowV: VectorArrowRig;
  arrowB: VectorArrowRig;
  arrowF: VectorArrowRig;
  trailLine: THREE.Line;
}

export function createElectricLorentzRig(maxAnisotropy: number): ElectricLorentzRig {
  const group = new THREE.Group();
  const platesGroup = new THREE.Group();

  const posPlateMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.35,
    metalness: 0.4,
  });
  const negPlateMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.35,
    metalness: 0.4,
  });
  const posTex = createPoleFaceTexture('+', '#e11d48', '#fda4af', maxAnisotropy);
  const negTex = createPoleFaceTexture('−', '#2563eb', '#93c5fd', maxAnisotropy);

  const standMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.35,
    metalness: 0.8,
  });

  const leftStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.3, 18), standMat);
  leftStand.position.set(-2.7, -1.45, 0);
  const rightStand = leftStand.clone();
  rightStand.position.set(2.7, -1.45, 0);

  const plateGeo = new THREE.BoxGeometry(0.24, 2.3, 2.6);
  const leftPlate = new THREE.Mesh(plateGeo, posPlateMat);
  leftPlate.position.set(-2.7, 0.25, 0);
  leftPlate.castShadow = true;

  const rightPlate = new THREE.Mesh(plateGeo, negPlateMat);
  rightPlate.position.set(2.7, 0.25, 0);
  rightPlate.castShadow = true;

  const leftPlateBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshStandardMaterial({ map: posTex, roughness: 0.3 })
  );
  leftPlateBadge.position.set(-2.57, 0.25, 0);
  leftPlateBadge.rotation.y = Math.PI / 2;

  const rightPlateBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshStandardMaterial({ map: negTex, roughness: 0.3 })
  );
  rightPlateBadge.position.set(2.57, 0.25, 0);
  rightPlateBadge.rotation.y = -Math.PI / 2;

  // Outer plate badges on the 2.6-wide side faces so polarity is readable from any orbit angle
  const outerLeftBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    leftPlateBadge.material
  );
  outerLeftBadge.position.set(-0.13, 0, 0);
  outerLeftBadge.rotation.y = -Math.PI / 2;
  leftPlate.add(outerLeftBadge);

  const outerRightBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    rightPlateBadge.material
  );
  outerRightBadge.position.set(0.13, 0, 0);
  outerRightBadge.rotation.y = Math.PI / 2;
  rightPlate.add(outerRightBadge);

  platesGroup.add(leftStand, rightStand, leftPlate, rightPlate, leftPlateBadge, rightPlateBadge);

  // Uniform Electric Field arrows between plates (+ to -)
  const eFieldArrows: VectorArrowRig[] = [];
  const offsets = [
    [-0.7, -0.7],
    [0.7, -0.7],
    [0, 0],
    [-0.7, 0.7],
    [0.7, 0.7],
  ];
  offsets.forEach(([oy, oz], idx) => {
    const arr = createVectorArrow('E', VECTOR_COLORS.E, maxAnisotropy, {
      radius: 0.025,
      headRadius: 0.075,
      headLength: 0.22,
    });
    if (idx !== 2) arr.badge.visible = false;
    arr.group.userData.offset = new THREE.Vector3(0, oy + 0.25, oz);
    platesGroup.add(arr.group);
    eFieldArrows.push(arr);
  });

  group.add(platesGroup);

  // Charged test particle (+q / -q)
  const particleGroup = new THREE.Group();
  particleGroup.position.set(0, 0.25, 0);

  const particleSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 28, 28),
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.38,
      roughness: 0.2,
      metalness: 0.25,
    })
  );
  particleSphere.castShadow = true;

  const posParticleTex = createVectorBadgeTexture('+q', '#f43f5e', maxAnisotropy);
  const negParticleTex = createVectorBadgeTexture('-q', '#3b82f6', maxAnisotropy);
  const particleBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: posParticleTex, depthTest: false, transparent: true })
  );
  particleBadge.scale.set(0.58, 0.58, 1);
  particleBadge.position.set(0, 0.5, 0);
  particleBadge.renderOrder = 25;

  particleGroup.add(particleSphere, particleBadge);
  group.add(particleGroup);

  // Draggable velocity handle sphere at the tip of velocity vector v
  const velocityHandle = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    })
  );
  velocityHandle.userData.draggable = 'velocity';
  group.add(velocityHandle);

  const arrowE = createVectorArrow('E', VECTOR_COLORS.E, maxAnisotropy);
  const arrowV = createVectorArrow('v', VECTOR_COLORS.v, maxAnisotropy);
  const arrowB = createVectorArrow('B', VECTOR_COLORS.B, maxAnisotropy);
  const arrowF = createVectorArrow('F', VECTOR_COLORS.F, maxAnisotropy);
  group.add(arrowE.group, arrowV.group, arrowB.group, arrowF.group);

  // Trajectory curve line for Lorentz force motion
  const trailPts: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    trailPts.push(new THREE.Vector3(0, 0.25, 0));
  }
  const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
  const trailLine = new THREE.Line(
    trailGeo,
    new THREE.LineBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.75 })
  );
  group.add(trailLine);

  return {
    group,
    platesGroup,
    leftPlate,
    rightPlate,
    posPlateMat,
    negPlateMat,
    posTex,
    negTex,
    leftPlateBadge,
    rightPlateBadge,
    eFieldArrows,
    particleGroup,
    particleSphere,
    particleBadge,
    posParticleTex,
    negParticleTex,
    velocityHandle,
    arrowE,
    arrowV,
    arrowB,
    arrowF,
    trailLine,
  };
}
