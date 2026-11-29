export type Language = 'bn' | 'en';

export type ModuleId = 'corkscrew' | 'fleming-right' | 'fleming-left' | 'fields-lorentz';

export type FieldSubMode = 'electric' | 'magnetic';

export type PoleConfig = 'N-left' | 'N-right';

export type PlatePolarity = 'pos-left' | 'pos-right';

export type DirectionId =
  | '+X'
  | '-X'
  | '+Y'
  | '-Y'
  | '+Z'
  | '-Z'
  | 'CCW_TOP'
  | 'CW_TOP'
  | 'ZERO';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SimulationState {
  module: ModuleId;
  playing: boolean;
  showHandGuide: boolean;

  // A: Maxwell Corkscrew
  wireCurrentDir: 1 | -1; // +1 = +Y (up), -1 = -Y (down)
  wireCurrentMag: number; // 1 to 10 A

  // B & C: Magnet Poles & Conductor
  poleConfig: PoleConfig;
  genMotionDir: 'up' | 'down' | 'out' | 'in'; // Fleming Right-Hand
  motorCurrentDir: '+z' | '-z' | '+y' | '-y'; // Fleming Left-Hand
  conductorOffset: number; // -1.2 to +1.2 position along active motion axis
  conductorCurrentMag: number; // 1 to 10 A

  // D: Electric Field & Magnetic Lorentz Force
  fieldSubMode: FieldSubMode;
  platePolarity: PlatePolarity;
  chargeSign: 1 | -1;
  fieldStrength: number; // 1 to 10
  velocityAzimuthDeg: number; // -180 to 180
  velocityElevationDeg: number; // -85 to 85
  particleSpeed: number; // 1 to 10
}

export interface VectorSummary {
  symbol: 'I' | 'B' | 'E' | 'v' | 'F';
  colorHex: string;
  directionId: DirectionId;
  vec: Vec3;
  magnitudeLabel: string;
}

export interface ChallengeScenario {
  id: string;
  module: ModuleId;
  targetSymbol: 'B' | 'I' | 'F';
  questionBn: string;
  questionEn: string;
  options: DirectionId[];
  correctDirection: DirectionId;
  explanationBn: string;
  explanationEn: string;
  patchState: Partial<SimulationState>;
}

export type CameraPreset = 'isometric' | 'top' | 'front' | 'side';
