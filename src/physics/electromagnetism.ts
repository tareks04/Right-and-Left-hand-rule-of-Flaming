import type {
  DirectionId,
  FieldSubMode,
  ModuleId,
  PlatePolarity,
  PoleConfig,
  SimulationState,
  Vec3,
  VectorSummary,
} from '../types/simulation';

export const VECTOR_COLORS = {
  I: '#F59E0B', // Amber Gold - Current (I)
  B: '#06B6D4', // Cyan - Magnetic Field (B)
  E: '#8B5CF6', // Violet - Electric Field (E)
  v: '#10B981', // Emerald - Velocity / Motion (v)
  F: '#EF4444', // Coral Red - Force (F)
} as const;

export const DEFAULT_SIMULATION_STATE: SimulationState = {
  module: 'corkscrew',
  playing: true,
  showHandGuide: true,
  wireCurrentDir: 1,
  wireCurrentMag: 5,
  poleConfig: 'N-left',
  genMotionDir: 'up',
  motorCurrentDir: '+z',
  conductorOffset: 0,
  conductorCurrentMag: 6,
  fieldSubMode: 'electric',
  platePolarity: 'pos-left',
  chargeSign: 1,
  fieldStrength: 6,
  velocityAzimuthDeg: 0,
  velocityElevationDeg: 0,
  particleSpeed: 6,
};

export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

export function dotVec3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function crossVec3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function lengthVec3(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function normalizeVec3(v: Vec3): Vec3 {
  const len = lengthVec3(v);
  if (len < 1e-6) return { x: 0, y: 0, z: 0 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function scaleVec3(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

export function classifyAxisDirection(v: Vec3): DirectionId {
  const len = lengthVec3(v);
  if (len < 1e-4) return 'ZERO';
  const n = normalizeVec3(v);
  const ax = Math.abs(n.x);
  const ay = Math.abs(n.y);
  const az = Math.abs(n.z);

  if (ax >= ay && ax >= az) {
    return n.x >= 0 ? '+X' : '-X';
  }
  if (ay >= ax && ay >= az) {
    return n.y >= 0 ? '+Y' : '-Y';
  }
  return n.z >= 0 ? '+Z' : '-Z';
}

export function getDirectionLabel(dir: DirectionId, lang: 'bn' | 'en'): string {
  const labels: Record<DirectionId, { bn: string; en: string }> = {
    '+X': { bn: 'ডানদিকে (+X)', en: 'Right (+X)' },
    '-X': { bn: 'বামদিকে (-X)', en: 'Left (-X)' },
    '+Y': { bn: 'উপরের দিকে (+Y)', en: 'Upward (+Y)' },
    '-Y': { bn: 'নিচের দিকে (-Y)', en: 'Downward (-Y)' },
    '+Z': { bn: 'বাইরের দিকে (+Z)', en: 'Out of Screen (+Z)' },
    '-Z': { bn: 'ভেতরের দিকে (-Z)', en: 'Into Screen (-Z)' },
    CCW_TOP: {
      bn: 'উপর থেকে ঘড়ির কাঁটার বিপরীতে (CCW)',
      en: 'Counter-Clockwise from Top (CCW)',
    },
    CW_TOP: {
      bn: 'উপর থেকে ঘড়ির কাঁটার দিকে (CW)',
      en: 'Clockwise from Top (CW)',
    },
    ZERO: { bn: 'শূন্য (কোনো বল নেই)', en: 'Zero (No Force)' },
  };
  return labels[dir][lang];
}

export function getMagneticFieldVector(poleConfig: PoleConfig): Vec3 {
  // North to South: N-left means N at -X, S at +X => B points +X
  return poleConfig === 'N-left' ? vec3(1, 0, 0) : vec3(-1, 0, 0);
}

export function getElectricFieldVector(platePolarity: PlatePolarity): Vec3 {
  // Positive to Negative: pos-left means + at -X, - at +X => E points +X
  return platePolarity === 'pos-left' ? vec3(1, 0, 0) : vec3(-1, 0, 0);
}

export function getGenMotionVector(motionDir: SimulationState['genMotionDir']): Vec3 {
  switch (motionDir) {
    case 'up':
      return vec3(0, 1, 0);
    case 'down':
      return vec3(0, -1, 0);
    case 'out':
      return vec3(0, 0, 1);
    case 'in':
      return vec3(0, 0, -1);
  }
}

export function getMotorCurrentVector(currentDir: SimulationState['motorCurrentDir']): Vec3 {
  switch (currentDir) {
    case '+z':
      return vec3(0, 0, 1);
    case '-z':
      return vec3(0, 0, -1);
    case '+y':
      return vec3(0, 1, 0);
    case '-y':
      return vec3(0, -1, 0);
  }
}

export function getVelocityVectorFromAngles(azimuthDeg: number, elevationDeg: number): Vec3 {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  return normalizeVec3({
    x: cosEl * Math.sin(az),
    y: Math.sin(el),
    z: cosEl * Math.cos(az),
  });
}

/**
 * Module A: Maxwell's Corkscrew Rule
 * Wire along Y-axis. Right-hand rule: thumb along I (+Y or -Y).
 * For +Y, Biot-Savart B = I x r curls +Z -> +X -> -Z -> -X (CCW from top, CW looking along +Y).
 */
export function computeCorkscrewPhysics(currentDir: 1 | -1, currentMag: number) {
  const I = vec3(0, currentDir, 0);
  const angularSign = currentDir; // +1 => CCW from top (right-handed rotation around +Y)
  const bDirectionId: DirectionId = currentDir === 1 ? 'CCW_TOP' : 'CW_TOP';
  // Tangent sample at +X side: I x (+X) = (0, dir, 0) x (1, 0, 0) = (0, 0, -dir)
  const bAtPlusX = crossVec3(I, vec3(1, 0, 0));

  const vectors: VectorSummary[] = [
    {
      symbol: 'I',
      colorHex: VECTOR_COLORS.I,
      directionId: currentDir === 1 ? '+Y' : '-Y',
      vec: I,
      magnitudeLabel: `${currentMag.toFixed(1)} A`,
    },
    {
      symbol: 'B',
      colorHex: VECTOR_COLORS.B,
      directionId: bDirectionId,
      vec: bAtPlusX,
      magnitudeLabel: `${(currentMag * 0.2).toFixed(2)} mT`,
    },
  ];

  return {
    currentVec: I,
    angularSign,
    bDirectionId,
    bAtPlusX,
    vectors,
  };
}

/**
 * Module B: Fleming's Right-Hand Rule (Generator Rule / Second Right-Hand Rule)
 * Thumb = Motion (v), Forefinger = Field (B), Middle Finger = Induced Current (I)
 * Physics: I_induced ~ v x B
 */
export function computeFlemingRightPhysics(
  poleConfig: PoleConfig,
  motionDir: SimulationState['genMotionDir']
) {
  const B = getMagneticFieldVector(poleConfig);
  const v = getGenMotionVector(motionDir);
  const I = normalizeVec3(crossVec3(v, B));

  const vectors: VectorSummary[] = [
    {
      symbol: 'v',
      colorHex: VECTOR_COLORS.v,
      directionId: classifyAxisDirection(v),
      vec: v,
      magnitudeLabel: '2.0 m/s',
    },
    {
      symbol: 'B',
      colorHex: VECTOR_COLORS.B,
      directionId: classifyAxisDirection(B),
      vec: B,
      magnitudeLabel: '0.80 T',
    },
    {
      symbol: 'I',
      colorHex: VECTOR_COLORS.I,
      directionId: classifyAxisDirection(I),
      vec: I,
      magnitudeLabel: lengthVec3(I) > 0.1 ? 'Induced EMF' : '0 A',
    },
  ];

  return { B, v, I, inducedDirId: classifyAxisDirection(I), vectors };
}

/**
 * Module C: Fleming's Left-Hand Rule (Motor Rule)
 * Thumb = Force (F), Forefinger = Field (B), Middle Finger = Current (I)
 * Physics: F = I (L x B)
 */
export function computeFlemingLeftPhysics(
  poleConfig: PoleConfig,
  currentDir: SimulationState['motorCurrentDir'],
  currentMag: number
) {
  const B = getMagneticFieldVector(poleConfig);
  const I = getMotorCurrentVector(currentDir);
  const F = normalizeVec3(crossVec3(I, B));
  const forceN = lengthVec3(F) * currentMag * 0.4;

  const vectors: VectorSummary[] = [
    {
      symbol: 'B',
      colorHex: VECTOR_COLORS.B,
      directionId: classifyAxisDirection(B),
      vec: B,
      magnitudeLabel: '0.80 T',
    },
    {
      symbol: 'I',
      colorHex: VECTOR_COLORS.I,
      directionId: classifyAxisDirection(I),
      vec: I,
      magnitudeLabel: `${currentMag.toFixed(1)} A`,
    },
    {
      symbol: 'F',
      colorHex: VECTOR_COLORS.F,
      directionId: classifyAxisDirection(F),
      vec: F,
      magnitudeLabel: `${forceN.toFixed(2)} N`,
    },
  ];

  return { B, I, F, forceDirId: classifyAxisDirection(F), forceN, vectors };
}

/**
 * Module D: Electric Force F = qE and Magnetic Lorentz Force F = q(v x B)
 */
export function computeFieldsLorentzPhysics(params: {
  subMode: FieldSubMode;
  platePolarity: PlatePolarity;
  poleConfig: PoleConfig;
  chargeSign: 1 | -1;
  fieldStrength: number;
  velocityAzimuthDeg: number;
  velocityElevationDeg: number;
  particleSpeed: number;
}) {
  if (params.subMode === 'electric') {
    const E = getElectricFieldVector(params.platePolarity);
    const F = scaleVec3(E, params.chargeSign);
    const forceMag = params.fieldStrength * 0.5;

    const vectors: VectorSummary[] = [
      {
        symbol: 'E',
        colorHex: VECTOR_COLORS.E,
        directionId: classifyAxisDirection(E),
        vec: E,
        magnitudeLabel: `${(params.fieldStrength * 100).toFixed(0)} N/C`,
      },
      {
        symbol: 'F',
        colorHex: VECTOR_COLORS.F,
        directionId: classifyAxisDirection(F),
        vec: F,
        magnitudeLabel: `${forceMag.toFixed(2)} mN`,
      },
    ];

    return {
      subMode: 'electric' as const,
      E,
      B: vec3(0, 0, 0),
      v: vec3(0, 0, 0),
      vCrossB: vec3(0, 0, 0),
      F,
      forceDirId: classifyAxisDirection(F),
      vectors,
    };
  }

  // Magnetic Lorentz Force: F = q(v x B)
  const B = getMagneticFieldVector(params.poleConfig);
  const v = getVelocityVectorFromAngles(params.velocityAzimuthDeg, params.velocityElevationDeg);
  const vCrossB = crossVec3(v, B);
  const vCrossBLen = lengthVec3(vCrossB);
  const F =
    vCrossBLen > 1e-4 ? scaleVec3(normalizeVec3(vCrossB), params.chargeSign) : vec3(0, 0, 0);
  const forceMag = vCrossBLen * params.particleSpeed * params.fieldStrength * 0.15;

  const vectors: VectorSummary[] = [
    {
      symbol: 'v',
      colorHex: VECTOR_COLORS.v,
      directionId: classifyAxisDirection(v),
      vec: v,
      magnitudeLabel: `${params.particleSpeed.toFixed(1)}×10⁵ m/s`,
    },
    {
      symbol: 'B',
      colorHex: VECTOR_COLORS.B,
      directionId: classifyAxisDirection(B),
      vec: B,
      magnitudeLabel: `${(params.fieldStrength * 0.1).toFixed(2)} T`,
    },
    {
      symbol: 'F',
      colorHex: VECTOR_COLORS.F,
      directionId: classifyAxisDirection(F),
      vec: F,
      magnitudeLabel: `${forceMag.toFixed(2)} pN`,
    },
  ];

  return {
    subMode: 'magnetic' as const,
    E: vec3(0, 0, 0),
    B,
    v,
    vCrossB,
    F,
    forceDirId: classifyAxisDirection(F),
    vectors,
  };
}

export function getActiveVectors(state: SimulationState): VectorSummary[] {
  switch (state.module) {
    case 'corkscrew':
      return computeCorkscrewPhysics(state.wireCurrentDir, state.wireCurrentMag).vectors;
    case 'fleming-right':
      return computeFlemingRightPhysics(state.poleConfig, state.genMotionDir).vectors;
    case 'fleming-left':
      return computeFlemingLeftPhysics(
        state.poleConfig,
        state.motorCurrentDir,
        state.conductorCurrentMag
      ).vectors;
    case 'fields-lorentz':
      return computeFieldsLorentzPhysics({
        subMode: state.fieldSubMode,
        platePolarity: state.platePolarity,
        poleConfig: state.poleConfig,
        chargeSign: state.chargeSign,
        fieldStrength: state.fieldStrength,
        velocityAzimuthDeg: state.velocityAzimuthDeg,
        velocityElevationDeg: state.velocityElevationDeg,
        particleSpeed: state.particleSpeed,
      }).vectors;
  }
}

export function getModuleFormula(module: ModuleId, fieldSubMode: FieldSubMode): string {
  switch (module) {
    case 'corkscrew':
      return 'B = (μ₀ I) / (2π r)   ·   dB ∝ I dl × r̂';
    case 'fleming-right':
      return 'ε = (v × B) · L   (Induced Current: v × B)';
    case 'fleming-left':
      return 'F = I (L × B)';
    case 'fields-lorentz':
      return fieldSubMode === 'electric' ? 'F_E = q E' : 'F_B = q (v × B)';
  }
}
