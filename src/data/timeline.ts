import * as THREE from 'three';

export type CameraMode =
  | 'HERO_ANCHOR'
  | 'FACE_SNAP'
  | 'MACRO_LOCK'
  | 'XRAY_HOLD'
  | 'TRACK_OR_PULLOUT';

export type BeatId =
  | 'bare_pipe'
  | 'main_poppet'
  | 'secondary_poppet'
  | 'hold_open_latch'
  | 'venturi_port'
  | 'shutoff_diaphragm'
  | 'attitude_shutoff'
  | 'vapor_recovery'
  | 'static_bonding'
  | 'breakaway_coupling'
  | 'no_pressure_interlock'
  | 'pro_tip_outro';

export interface TranscriptWord {
  word: string;
  start: number;
  end: number;
  confidence: number;
  punctuated_word: string;
}

export interface CaptionCue {
  startSec: number;
  endSec: number;
  words: TranscriptWord[];
}

export interface ChapterBeat {
  id: BeatId;
  index: number;
  label: string;
  shortLabel: string;
  startSec: number;
  endSec: number;
  stampSec: number;
  stampEndSec: number;
  problemText: string;
  fixText: string;
  anchorWorld: [number, number, number];
}

export interface CameraKeyframe {
  timeSec: number;
  mode: CameraMode;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const TOTAL_DURATION_SEC = 140.455;
export const DEFAULT_FPS = 30;
export const AUDIO_STATIC_FILE = 'assets/aistudio/design_Dissected_fuel_pump_64e3438c.wav';
export const TRANSCRIPT_STATIC_FILE = 'assets/aistudio/design_Dissected_fuel_pump_json_12029208.json';
export const AUDIO_PATH = `/${AUDIO_STATIC_FILE}`;
export const TRANSCRIPT_PATH = `/${TRANSCRIPT_STATIC_FILE}`;

export const CHAPTER_BEATS: ChapterBeat[] = [
  {
    id: 'bare_pipe',
    index: 0,
    label: 'Bare Curved Pipe',
    shortLabel: '00 Pipe',
    startSec: 0.0,
    endSec: 6.16,
    stampSec: 2.8,
    stampEndSec: 5.9,
    problemText: 'Uncontrolled gravity flow',
    fixText: 'Just a curved metal pipe',
    anchorWorld: [2.25, 1.55, 0],
  },
  {
    id: 'main_poppet',
    index: 1,
    label: 'Main Poppet',
    shortLabel: '01 Poppet',
    startSec: 6.16,
    endSec: 12.16,
    stampSec: 10.2,
    stampEndSec: 12.1,
    problemText: 'Fuel floods continuously',
    fixText: 'Spring-loaded disc on rubber seal',
    anchorWorld: [-0.08, 1.98, 0],
  },
  {
    id: 'secondary_poppet',
    index: 2,
    label: 'Secondary Poppet',
    shortLabel: '02 Pilot',
    startSec: 12.16,
    endSec: 24.59,
    stampSec: 22.55,
    stampEndSec: 24.55,
    problemText: '40 PSI locks disc shut',
    fixText: 'Nested pilot valve bleeds pressure',
    anchorWorld: [-0.08, 2.08, 0],
  },
  {
    id: 'hold_open_latch',
    index: 3,
    label: 'Hold-Open Latch',
    shortLabel: '03 Latch',
    startSec: 24.59,
    endSec: 34.71,
    stampSec: 32.35,
    stampEndSec: 34.65,
    problemText: '10 GPM trigger cramps hand',
    fixText: 'Notched rack holds trigger speed',
    anchorWorld: [0.16, 1.0, 0],
  },
  {
    id: 'venturi_port',
    index: 4,
    label: 'Venturi Sensing Port',
    shortLabel: '04 Venturi',
    startSec: 34.71,
    endSec: 46.49,
    stampSec: 43.8,
    stampEndSec: 46.4,
    problemText: 'Latched nozzle overflows tank',
    fixText: 'Pinched throat draws sensing vacuum',
    anchorWorld: [1.52, 1.82, 0],
  },
  {
    id: 'shutoff_diaphragm',
    index: 5,
    label: 'Shutoff Diaphragm',
    shortLabel: '05 Diaphragm',
    startSec: 46.49,
    endSec: 61.83,
    stampSec: 59.45,
    stampEndSec: 61.75,
    problemText: 'Suction alone cannot release latch',
    fixText: 'Vacuum retracts pin & 3 steel balls',
    anchorWorld: [0.5, 2.52, 0],
  },
  {
    id: 'attitude_shutoff',
    index: 6,
    label: 'Attitude Shutoff',
    shortLabel: '06 Attitude',
    startSec: 61.83,
    endSec: 74.83,
    stampSec: 72.35,
    stampEndSec: 74.75,
    problemText: 'Tilted spout sprays fuel',
    fixText: 'Steel marble rolls to seal air tube',
    anchorWorld: [1.98, 1.66, 0],
  },
  {
    id: 'vapor_recovery',
    index: 7,
    label: 'Vapor Recovery',
    shortLabel: '07 Vapor',
    startSec: 74.83,
    endSec: 87.5,
    stampSec: 83.35,
    stampEndSec: 87.1,
    problemText: 'Toxic fumes vent toward user',
    fixText: 'Rubber boot & coaxial return hose',
    anchorWorld: [-2.05, 1.82, 0],
  },
  {
    id: 'static_bonding',
    index: 8,
    label: 'Static Bonding',
    shortLabel: '08 Ground',
    startSec: 87.5,
    endSec: 100.62,
    stampSec: 98.4,
    stampEndSec: 100.55,
    problemText: 'Fuel friction builds spark risk',
    fixText: 'Conductive wire drains static to pump',
    anchorWorld: [-1.1, 1.48, 0.28],
  },
  {
    id: 'breakaway_coupling',
    index: 9,
    label: 'Dry Breakaway Coupling',
    shortLabel: '09 Breakaway',
    startSec: 100.62,
    endSec: 113.33,
    stampSec: 111.2,
    stampEndSec: 113.25,
    problemText: 'Drive-off rips out dispenser',
    fixText: '300 lb snap coupling seals both ends',
    anchorWorld: [-3.15, 1.56, 0],
  },
  {
    id: 'no_pressure_interlock',
    index: 10,
    label: 'No-Pressure Interlock',
    shortLabel: '10 Interlock',
    startSec: 113.33,
    endSec: 133.41,
    stampSec: 131.0,
    stampEndSec: 133.35,
    problemText: 'Dead-pump latch sprays at start',
    fixText: 'Live pressure diaphragm unlocks valve',
    anchorWorld: [-0.94, 1.9, 0],
  },
  {
    id: 'pro_tip_outro',
    index: 11,
    label: 'Clear the Air Hole',
    shortLabel: '11 Tip',
    startSec: 133.41,
    endSec: TOTAL_DURATION_SEC,
    stampSec: 136.8,
    stampEndSec: 140.4,
    problemText: 'Splash plugs pinhole early',
    fixText: 'Pull back half an inch',
    anchorWorld: [3.22, 0.96, 0],
  },
];

// 5-Mode Dynamic Camera Choreography (80% codebruh / 20% Lockopia hybrid)
// Alternates sweeping gas-station establishing angles with tight cinematic dives straight onto each active part
export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 0. Bare Pipe — sweeping wide gas station + realistic coupe cross-section diving into the overflowing filler neck
  { timeSec: 0.0, mode: 'HERO_ANCHOR', position: [-2.8, 3.85, 13.4], target: [1.1, 1.48, -0.7], fov: 41 },
  { timeSec: 1.9, mode: 'TRACK_OR_PULLOUT', position: [3.2, 2.25, 6.8], target: [3.95, 1.0, -0.3], fov: 37 },
  { timeSec: 3.7, mode: 'MACRO_LOCK', position: [4.35, 1.42, 3.35], target: [3.95, 0.78, -0.15], fov: 33 },

  // 1. Main Poppet — pull back showing pump + car, X-ray hold, then razor-close dead-flat cutaway snap!
  { timeSec: 6.16, mode: 'HERO_ANCHOR', position: [1.3, 2.85, 8.6], target: [0.45, 1.55, -0.3], fov: 37 },
  { timeSec: 7.2, mode: 'XRAY_HOLD', position: [1.3, 2.85, 8.6], target: [0.45, 1.55, -0.3], fov: 37 },
  { timeSec: 8.5, mode: 'FACE_SNAP', position: [-0.08, 1.9, 2.85], target: [-0.08, 1.84, 0], fov: 31 },
  { timeSec: 10.3, mode: 'MACRO_LOCK', position: [-0.08, 1.92, 2.35], target: [-0.08, 1.88, 0], fov: 30 },

  // 2. Secondary Poppet — tight 40 PSI back-pressure close-up → nested pilot valve → jar lid analogy
  { timeSec: 12.16, mode: 'FACE_SNAP', position: [-0.14, 2.12, 2.6], target: [-0.1, 1.95, 0], fov: 31 },
  { timeSec: 14.5, mode: 'MACRO_LOCK', position: [0.32, 2.32, 2.3], target: [-0.08, 1.98, 0], fov: 30 },
  { timeSec: 17.2, mode: 'FACE_SNAP', position: [-0.08, 2.02, 2.2], target: [-0.08, 1.99, 0], fov: 30 },
  { timeSec: 20.6, mode: 'MACRO_LOCK', position: [0.85, 2.48, 3.05], target: [0.22, 2.26, 0], fov: 33 },
  { timeSec: 22.9, mode: 'HERO_ANCHOR', position: [1.4, 2.75, 8.2], target: [0.65, 1.58, -0.4], fov: 36 },

  // 3. Hold-Open Latch — worm's-eye close-up under trigger guard!
  { timeSec: 24.59, mode: 'HERO_ANCHOR', position: [-2.2, 2.05, 7.6], target: [0.25, 1.38, -0.2], fov: 37 },
  { timeSec: 27.9, mode: 'FACE_SNAP', position: [0.05, 0.9, 2.35], target: [0.02, 1.06, 0], fov: 31 },
  { timeSec: 30.8, mode: 'MACRO_LOCK', position: [0.42, 0.88, 2.1], target: [0.02, 1.06, 0], fov: 30 },
  { timeSec: 32.8, mode: 'HERO_ANCHOR', position: [2.2, 2.55, 8.8], target: [1.15, 1.48, -0.4], fov: 37 },

  // 4. Venturi Sensing Port — underbody tank & filler neck backup close-up → tracking chase down air tube!
  { timeSec: 34.71, mode: 'MACRO_LOCK', position: [4.65, 1.72, 4.35], target: [4.25, 0.82, -0.2], fov: 35 },
  { timeSec: 38.0, mode: 'FACE_SNAP', position: [1.38, 1.88, 2.65], target: [1.45, 1.74, 0], fov: 31 },
  { timeSec: 40.3, mode: 'TRACK_OR_PULLOUT', position: [2.2, 1.7, 2.75], target: [2.32, 1.5, 0], fov: 31 },
  { timeSec: 42.5, mode: 'MACRO_LOCK', position: [3.55, 1.28, 2.65], target: [3.35, 0.96, 0], fov: 31 },

  // 5. Shutoff Diaphragm — hold X-ray steady, punch ultra-tight onto 3 chrome steel balls & rubber sheet
  { timeSec: 46.49, mode: 'XRAY_HOLD', position: [0.55, 2.3, 4.2], target: [0.35, 1.98, 0], fov: 34 },
  { timeSec: 48.8, mode: 'MACRO_LOCK', position: [0.48, 2.46, 2.25], target: [0.48, 2.18, 0], fov: 30 },
  { timeSec: 52.8, mode: 'FACE_SNAP', position: [0.48, 2.02, 2.75], target: [0.46, 1.94, 0], fov: 31 },
  { timeSec: 55.5, mode: 'MACRO_LOCK', position: [0.95, 1.98, 2.18], target: [0.48, 1.62, 0], fov: 30 },
  { timeSec: 58.6, mode: 'HERO_ANCHOR', position: [1.5, 2.75, 8.6], target: [0.85, 1.62, -0.35], fov: 37 },

  // 6. Attitude Shutoff — dramatic car-side tilt fail → perpendicular close-up on rolling chrome marble!
  { timeSec: 61.83, mode: 'HERO_ANCHOR', position: [3.2, 2.9, 9.2], target: [1.75, 1.6, -0.4], fov: 38 },
  { timeSec: 64.1, mode: 'MACRO_LOCK', position: [4.15, 2.12, 3.6], target: [3.15, 1.55, 0], fov: 34 },
  { timeSec: 66.2, mode: 'FACE_SNAP', position: [1.9, 1.84, 2.55], target: [1.85, 1.72, 0], fov: 31 },
  { timeSec: 69.8, mode: 'MACRO_LOCK', position: [1.84, 2.22, 2.15], target: [1.78, 1.9, 0], fov: 29 },

  // 7. Vapor Recovery — fume blast over detailed car door → wide pullout along coaxial hose-in-hose!
  { timeSec: 74.83, mode: 'MACRO_LOCK', position: [4.2, 2.2, 4.35], target: [3.35, 1.52, -0.1], fov: 35 },
  { timeSec: 78.2, mode: 'TRACK_OR_PULLOUT', position: [0.05, 2.75, 9.8], target: [0.25, 1.48, -0.4], fov: 39 },
  { timeSec: 81.5, mode: 'FACE_SNAP', position: [-1.58, 1.82, 3.5], target: [-1.68, 1.68, 0], fov: 33 },
  { timeSec: 84.5, mode: 'HERO_ANCHOR', position: [-0.8, 3.1, 10.6], target: [0.1, 1.52, -0.6], fov: 39 },

  // 8. Static Bonding — tight electric spark flash → tracking copper drain wire straight into grounded pump!
  { timeSec: 87.5, mode: 'MACRO_LOCK', position: [3.85, 1.52, 2.85], target: [3.4, 1.15, 0.1], fov: 31 },
  { timeSec: 91.2, mode: 'MACRO_LOCK', position: [3.62, 1.38, 2.38], target: [3.42, 1.2, 0.1], fov: 30 },
  { timeSec: 93.4, mode: 'TRACK_OR_PULLOUT', position: [0.15, 1.6, 3.65], target: [-0.4, 1.36, 0.25], fov: 33 },
  { timeSec: 96.2, mode: 'TRACK_OR_PULLOUT', position: [-2.85, 1.18, 3.65], target: [-3.35, 0.78, 0.3], fov: 33 },

  // 9. Dry Breakaway Coupling — gas station pump island view → razor-tight snap-apart macro!
  { timeSec: 100.62, mode: 'HERO_ANCHOR', position: [-3.2, 2.85, 9.2], target: [-1.6, 1.52, -0.3], fov: 38 },
  { timeSec: 104.0, mode: 'FACE_SNAP', position: [-3.12, 1.64, 2.75], target: [-3.12, 1.56, 0], fov: 31 },
  { timeSec: 106.8, mode: 'MACRO_LOCK', position: [-3.18, 1.58, 2.25], target: [-3.18, 1.56, 0], fov: 30 },
  { timeSec: 109.6, mode: 'FACE_SNAP', position: [-3.18, 1.7, 3.5], target: [-3.2, 1.54, 0], fov: 33 },

  // 10. No-Pressure Interlock — unattended blast → tight dial gauge & piston lock → X-ray overview
  { timeSec: 113.33, mode: 'HERO_ANCHOR', position: [-1.5, 3.0, 9.6], target: [0.15, 1.58, -0.4], fov: 38 },
  { timeSec: 118.8, mode: 'MACRO_LOCK', position: [4.05, 1.54, 3.35], target: [3.28, 0.94, 0], fov: 33 },
  { timeSec: 122.7, mode: 'FACE_SNAP', position: [-0.94, 2.02, 2.35], target: [-0.94, 1.9, 0], fov: 30 },
  { timeSec: 126.0, mode: 'MACRO_LOCK', position: [-0.94, 2.46, 2.08], target: [-0.94, 2.28, 0], fov: 29 },
  { timeSec: 129.0, mode: 'XRAY_HOLD', position: [-0.32, 2.05, 4.1], target: [-0.45, 1.84, 0], fov: 33 },

  // 11. Pro Tip Outro — tight pinhole pullback → sweeping wide cinematic gas-station & coupe hero reveal!
  { timeSec: 133.41, mode: 'MACRO_LOCK', position: [3.9, 1.4, 2.85], target: [3.45, 0.92, -0.05], fov: 31 },
  { timeSec: 137.0, mode: 'TRACK_OR_PULLOUT', position: [3.2, 3.05, 10.6], target: [1.35, 1.48, -0.6], fov: 39 },
  { timeSec: 140.46, mode: 'HERO_ANCHOR', position: [-2.2, 3.55, 13.8], target: [1.2, 1.48, -0.8], fov: 41 },
];

export interface NozzleSimulationState {
  timeSec: number;
  beat: ChapterBeat;
  phase: 'problem' | 'reset' | 'fix' | 'stamp';
  // Upgrade visibility / snap progress (0 = absent, 1 = seated)
  poppetInstall: number;
  secondaryInstall: number;
  latchInstall: number;
  venturiInstall: number;
  diaphragmInstall: number;
  attitudeInstall: number;
  vaporBootInstall: number;
  staticBondInstall: number;
  breakawayInstall: number;
  interlockInstall: number;
  // Active mechanical states
  housingOpacity: number;
  triggerPull: number; // 0 = released, 1 = fully squeezed
  mainPoppetLift: number; // 0..1
  secondaryPoppetLift: number; // 0..1
  latchEngaged: number; // 0..1
  diaphragmPull: number; // 0..1 upward vacuum yank
  detentBallsCollapse: number; // 0..1 inward drop
  nozzleTiltRad: number; // nose-up tilt in radians
  attitudeBallPos: number; // 0 = open at tip end, 1 = sealed at seat
  breakawaySeparation: number; // 0..1 pull-apart distance
  interlockPressure: number; // 0 = dead pump, 1 = live 40 PSI pressure
  spoutPullback: number; // 0 = crammed deep, 1 = pulled back half inch
  // Visual overlays & flow rates
  fuelFlow: number; // 0..1
  overflowSpray: number; // 0..1
  backPressureArrows: number; // 0..1
  jarAnalogyVisible: number; // 0..1
  crampShake: number; // 0..1
  vacuumSuction: number; // 0..1
  tankLevel: number; // 0..1.18
  vaporPlumes: number; // 0..1
  vaporReturnFlow: number; // 0..1
  staticSpark: number; // 0..1
  groundDrainPulse: number; // 0..1
  hoseTensionShake: number; // 0..1
  resetFlash: number; // 0..1 brief white/cyan rewind pop
  // Camera state
  cameraMode: CameraMode;
  camPos: [number, number, number];
  camTarget: [number, number, number];
  camFov: number;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function ramp(t: number, start: number, end: number): number {
  if (end <= start) return t >= start ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

export function pulseWindow(t: number, a: number, b: number, fade = 0.25): number {
  if (t < a || t > b) return 0;
  const fadeIn = ramp(t, a, a + fade);
  const fadeOut = 1 - ramp(t, b - fade, b);
  return Math.min(fadeIn, fadeOut);
}

export function getBeatAtTime(timeSec: number): ChapterBeat {
  for (let i = CHAPTER_BEATS.length - 1; i >= 0; i--) {
    if (timeSec >= CHAPTER_BEATS[i].startSec) return CHAPTER_BEATS[i];
  }
  return CHAPTER_BEATS[0];
}

export function evaluateCamera(timeSec: number): {
  mode: CameraMode;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
} {
  const t = Math.max(0, Math.min(TOTAL_DURATION_SEC, timeSec));
  let idx = 0;
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    if (t >= CAMERA_KEYFRAMES[i].timeSec) idx = i;
  }
  const a = CAMERA_KEYFRAMES[idx];
  const b = CAMERA_KEYFRAMES[Math.min(idx + 1, CAMERA_KEYFRAMES.length - 1)];
  if (a === b || b.timeSec <= a.timeSec) {
    return { mode: a.mode, position: [...a.position], target: [...a.target], fov: a.fov };
  }
  // Snappy on-beat glide (first ~45% of segment, capped at 1.1s) then crisp micro-hold
  const segLen = b.timeSec - a.timeSec;
  const glideDur = Math.min(1.15, segLen * 0.65);
  const rawU = clamp01((t - a.timeSec) / Math.max(0.25, glideDur));
  const glideU = easeInOutCubic(rawU);
  // Subtle alive push-in on MACRO_LOCK holds (3% dolly)
  const microPush =
    a.mode === 'MACRO_LOCK' ? clamp01((t - a.timeSec) / segLen) * 0.045 : 0;
  const px = a.position[0] + (b.position[0] - a.position[0]) * glideU;
  const py = a.position[1] + (b.position[1] - a.position[1]) * glideU;
  const pz = (a.position[2] + (b.position[2] - a.position[2]) * glideU) * (1 - microPush);
  const tx = a.target[0] + (b.target[0] - a.target[0]) * glideU;
  const ty = a.target[1] + (b.target[1] - a.target[1]) * glideU;
  const tz = a.target[2] + (b.target[2] - a.target[2]) * glideU;
  const fov = a.fov + (b.fov - a.fov) * glideU;
  return { mode: a.mode, position: [px, py, pz], target: [tx, ty, tz], fov };
}

export function evaluateNozzleState(timeSec: number): NozzleSimulationState {
  const t = Math.max(0, Math.min(TOTAL_DURATION_SEC, timeSec));
  const beat = getBeatAtTime(t);
  const cam = evaluateCamera(t);

  // Upgrade snap-ins with snappy easeOutBack overshoot
  const poppetInstall = t < 6.5 ? 0 : easeOutBack(ramp(t, 6.5, 7.6));
  const secondaryInstall = t < 17.3 ? 0 : easeOutBack(ramp(t, 17.3, 18.4));
  const latchInstall = t < 28.2 ? 0 : easeOutBack(ramp(t, 28.2, 29.2));
  const venturiInstall = t < 38.5 ? 0 : easeOutBack(ramp(t, 38.5, 39.8));
  const diaphragmInstall = t < 48.9 ? 0 : easeOutBack(ramp(t, 48.9, 50.2));
  const attitudeInstall = t < 66.5 ? 0 : easeOutBack(ramp(t, 66.5, 67.6));
  const vaporBootInstall = t < 78.1 ? 0 : easeOutBack(ramp(t, 78.1, 79.4));
  const staticBondInstall = t < 93.4 ? 0 : easeOutBack(ramp(t, 93.4, 94.6));
  const breakawayInstall = t < 105.0 ? 0 : easeOutBack(ramp(t, 105.0, 106.2));
  const interlockInstall = t < 122.9 ? 0 : easeOutBack(ramp(t, 122.9, 124.2));

  // Snappy 0.35s rewind/reset cues between failures and upgrades
  const resetFlash = Math.max(
    pulseWindow(t, 6.12, 6.48, 0.14),
    pulseWindow(t, 17.0, 17.36, 0.14),
    pulseWindow(t, 27.9, 28.26, 0.14),
    pulseWindow(t, 37.8, 38.16, 0.14),
    pulseWindow(t, 48.5, 48.86, 0.14),
    pulseWindow(t, 65.5, 65.86, 0.14),
    pulseWindow(t, 77.7, 78.06, 0.14),
    pulseWindow(t, 93.1, 93.46, 0.14),
    pulseWindow(t, 103.7, 104.06, 0.14),
    pulseWindow(t, 122.5, 122.86, 0.14),
  );

  // Housing opacity (smoothly fades translucent for X-ray chapters)
  let housingOpacity = 1.0;
  if (t >= 6.8 && t < 34.7) {
    housingOpacity = 0.24;
  } else if (t >= 34.7 && t < 38.0) {
    housingOpacity = 0.88 - 0.64 * ramp(t, 37.2, 38.0);
  } else if (t >= 38.0 && t < 74.8) {
    housingOpacity = 0.22;
  } else if (t >= 74.8 && t < 87.5) {
    housingOpacity = 0.72;
  } else if (t >= 87.5 && t < 100.6) {
    housingOpacity = 0.86;
  } else if (t >= 100.6 && t < 113.3) {
    housingOpacity = 0.94;
  } else if (t >= 113.3 && t < 133.4) {
    housingOpacity = 0.22;
  } else if (t >= 133.4) {
    housingOpacity = 0.26 + 0.66 * ramp(t, 137.0, 139.2);
  }

  // Trigger, poppet & flow choreography
  let triggerPull = 0;
  let mainPoppetLift = 0;
  let secondaryPoppetLift = 0;
  let latchEngaged = 0;
  let diaphragmPull = 0;
  let detentBallsCollapse = 0;
  let nozzleTiltRad = 0;
  let attitudeBallPos = 0;
  let breakawaySeparation = 0;
  let interlockPressure = 1;
  let spoutPullback = 0;

  let fuelFlow = 0;
  let overflowSpray = 0;
  let backPressureArrows = 0;
  let jarAnalogyVisible = 0;
  let crampShake = 0;
  let vacuumSuction = 0;
  let tankLevel = 0.35;
  let vaporPlumes = 0;
  let vaporReturnFlow = 0;
  let staticSpark = 0;
  let groundDrainPulse = 0;
  let hoseTensionShake = 0;

  // Beat 0: Bare pipe flooding shoes nonstop
  if (t < 6.16) {
    fuelFlow = t > 1.2 ? 1 : ramp(t, 0.4, 1.2);
    overflowSpray = ramp(t, 3.2, 4.4);
    tankLevel = 0.25 + 0.85 * ramp(t, 1.0, 5.8);
  }
  // Beat 1: Main Poppet
  else if (t < 12.16) {
    const cycle = Math.sin((t - 8.4) * 2.2) * 0.5 + 0.5;
    triggerPull = t > 8.6 ? cycle * 0.85 : 0;
    mainPoppetLift = triggerPull;
    fuelFlow = mainPoppetLift * 0.85;
    tankLevel = 0.32 + 0.14 * mainPoppetLift;
  }
  // Beat 2: Secondary Poppet (40 PSI back-pressure vs nested pilot valve)
  else if (t < 24.59) {
    if (t < 17.07) {
      backPressureArrows = ramp(t, 12.5, 13.8);
      triggerPull = 0.18 + 0.08 * Math.sin(t * 28) * ramp(t, 14.5, 15.5);
      mainPoppetLift = 0.04;
      fuelFlow = 0;
      crampShake = 0.45 * ramp(t, 14.8, 16.4);
    } else {
      backPressureArrows = 1 - ramp(t, 18.8, 20.6);
      // Secondary valve lifts FIRST (18.4..19.8), then main disc follows smoothly!
      secondaryPoppetLift = ramp(t, 18.4, 19.6);
      mainPoppetLift = ramp(t, 19.7, 20.9);
      triggerPull = 0.25 * secondaryPoppetLift + 0.65 * mainPoppetLift;
      fuelFlow = 0.2 * secondaryPoppetLift + 0.75 * mainPoppetLift;
      jarAnalogyVisible = pulseWindow(t, 20.7, 22.85, 0.3);
    }
    tankLevel = 0.38;
  }
  // Beat 3: Hold-Open Latch
  else if (t < 34.71) {
    if (t < 28.0) {
      triggerPull = 0.82;
      secondaryPoppetLift = 1;
      mainPoppetLift = 0.9;
      fuelFlow = 0.95;
      crampShake = ramp(t, 25.5, 27.6);
    } else {
      const notch = t < 30.8 ? 0.55 : t < 32.0 ? 0.78 : 0.96;
      triggerPull = notch;
      secondaryPoppetLift = 1;
      mainPoppetLift = notch;
      latchEngaged = ramp(t, 29.8, 30.6);
      fuelFlow = notch * 0.9;
    }
    tankLevel = 0.42;
  }
  // Beat 4: Venturi Sensing Port
  else if (t < 46.49) {
    latchEngaged = 1;
    triggerPull = 0.92;
    secondaryPoppetLift = 1;
    mainPoppetLift = 0.92;
    fuelFlow = 0.92;
    if (t < 37.85) {
      tankLevel = 0.55 + 0.62 * ramp(t, 34.9, 37.1);
      overflowSpray = ramp(t, 36.2, 37.0);
    } else {
      tankLevel = 0.45 + 0.38 * ramp(t, 38.5, 45.8);
      vacuumSuction = ramp(t, 39.2, 40.8);
    }
  }
  // Beat 5: Shutoff Diaphragm (full mechanical ballet!)
  else if (t < 61.83) {
    vacuumSuction = 1;
    if (t < 53.3) {
      // Latched open, tank fills toward pinhole
      latchEngaged = 1;
      triggerPull = 0.92;
      secondaryPoppetLift = 1;
      mainPoppetLift = 0.92;
      fuelFlow = 0.9;
      tankLevel = 0.58 + 0.38 * ramp(t, 46.8, 53.1);
    } else if (t < 56.2) {
      // Pinhole plugged -> vacuum yanks diaphragm -> 3 balls collapse!
      tankLevel = 0.96;
      diaphragmPull = easeInOutCubic(ramp(t, 53.4, 54.6));
      detentBallsCollapse = easeInOutCubic(ramp(t, 54.8, 55.9));
      latchEngaged = 1 - detentBallsCollapse;
      triggerPull = 0.92 * (1 - ramp(t, 55.7, 56.3));
      mainPoppetLift = 0.92 * (1 - ramp(t, 55.7, 56.25));
      secondaryPoppetLift = mainPoppetLift;
      fuelFlow = mainPoppetLift * 0.9;
    } else {
      // Slammed shut! Zero overspills.
      tankLevel = 0.94;
      diaphragmPull = 1 - 0.55 * ramp(t, 57.5, 59.5);
      detentBallsCollapse = 1 - 0.4 * ramp(t, 58.2, 60.0);
      latchEngaged = 0;
      triggerPull = 0;
      mainPoppetLift = 0;
      secondaryPoppetLift = 0;
      fuelFlow = 0;
    }
  }
  // Beat 6: Attitude Shutoff
  else if (t < 74.83) {
    if (t < 65.7) {
      nozzleTiltRad = 0.34 * easeInOutCubic(ramp(t, 62.6, 63.9));
      triggerPull = 0.85;
      mainPoppetLift = 0.85;
      secondaryPoppetLift = 1;
      fuelFlow = 0.85;
      overflowSpray = ramp(t, 63.5, 64.5);
      tankLevel = 0.25;
    } else {
      // Reset level, tilt up again with ball sealing seat!
      const tiltCycle = easeInOutCubic(ramp(t, 69.2, 70.6));
      nozzleTiltRad = 0.36 * tiltCycle;
      attitudeBallPos = easeInOutCubic(ramp(t, 69.6, 70.9));
      const shutoff = ramp(t, 70.7, 71.15);
      triggerPull = 0.8 * (1 - shutoff);
      mainPoppetLift = triggerPull;
      secondaryPoppetLift = triggerPull;
      fuelFlow = mainPoppetLift * 0.8;
      tankLevel = 0.3;
    }
  }
  // Beat 7: Vapor Recovery
  else if (t < 87.5) {
    triggerPull = 0.85;
    mainPoppetLift = 0.85;
    secondaryPoppetLift = 1;
    fuelFlow = 0.85;
    tankLevel = 0.48 + 0.16 * Math.sin(t * 1.1) * 0.5;
    if (t < 78.2) {
      vaporPlumes = ramp(t, 75.0, 76.2);
    } else {
      vaporPlumes = 1 - ramp(t, 79.4, 81.2);
      vaporReturnFlow = ramp(t, 79.2, 81.0);
    }
  }
  // Beat 8: Static Bonding
  else if (t < 100.62) {
    triggerPull = 0.85;
    mainPoppetLift = 0.85;
    secondaryPoppetLift = 1;
    fuelFlow = 0.85;
    vaporReturnFlow = 0.7;
    tankLevel = 0.52;
    if (t < 93.2) {
      staticSpark = pulseWindow(t, 90.0, 92.8, 0.2);
      vaporPlumes = 0.35 * ramp(t, 91.5, 92.5);
    } else {
      staticSpark = 0;
      groundDrainPulse = ramp(t, 94.0, 95.5);
    }
  }
  // Beat 9: Dry Breakaway Coupling
  else if (t < 113.33) {
    tankLevel = 0.5;
    if (t < 104.2) {
      triggerPull = 0.85;
      mainPoppetLift = 0.85;
      secondaryPoppetLift = 1;
      fuelFlow = 0.85;
      hoseTensionShake = ramp(t, 101.6, 103.5);
    } else {
      const snapT = ramp(t, 106.5, 107.9);
      breakawaySeparation = easeOutBack(snapT);
      const closed = ramp(t, 106.7, 107.2);
      hoseTensionShake = (1 - closed) * 0.55;
      triggerPull = 0.85 * (1 - closed);
      mainPoppetLift = triggerPull;
      secondaryPoppetLift = triggerPull;
      fuelFlow = 0.85 * (1 - closed);
    }
  }
  // Beat 10: No-Pressure Interlock
  else if (t < 133.41) {
    tankLevel = 0.32;
    if (t < 122.6) {
      // Dead pump latched, then suddenly blasts unattended!
      latchEngaged = 1;
      triggerPull = 0.95;
      const blast = ramp(t, 119.2, 119.9);
      interlockPressure = blast;
      mainPoppetLift = blast;
      secondaryPoppetLift = blast;
      fuelFlow = blast;
      overflowSpray = blast * 0.92;
    } else {
      // Pressure-fed diaphragm cycles: dead (blocked) -> live (open) -> dead (snaps shut!)
      const liveUp = ramp(t, 125.4, 126.4);
      const powerDies = ramp(t, 128.4, 129.0);
      interlockPressure = clamp01(liveUp * (1 - powerDies));
      latchEngaged = 1 - powerDies;
      triggerPull = 0.88 * (1 - powerDies);
      mainPoppetLift = interlockPressure * 0.88;
      secondaryPoppetLift = interlockPressure;
      fuelFlow = interlockPressure * 0.88;
    }
  }
  // Beat 11: Pro Tip Outro (pull back 0.5 in to keep venturi air hole dry!)
  else {
    vacuumSuction = 1;
    vaporReturnFlow = 0.7;
    if (t < 137.0) {
      spoutPullback = 0;
      tankLevel = 0.62;
      overflowSpray = 0.35 * (Math.sin(t * 9) * 0.5 + 0.5);
      // False early click-off flicker
      const flicker = Math.sin(t * 5.2) > 0.3 ? 1 : 0.25;
      mainPoppetLift = 0.65 * flicker;
      secondaryPoppetLift = mainPoppetLift;
      triggerPull = mainPoppetLift;
      fuelFlow = 0.55 * flicker;
    } else {
      spoutPullback = easeInOutCubic(ramp(t, 137.1, 138.2));
      tankLevel = 0.45 + 0.25 * ramp(t, 137.5, 140.4);
      mainPoppetLift = 0.9;
      secondaryPoppetLift = 1;
      triggerPull = 0.9;
      latchEngaged = 1;
      fuelFlow = 0.92;
    }
  }

  let phase: NozzleSimulationState['phase'] = 'fix';
  if (t >= beat.stampSec && t <= beat.stampEndSec) {
    phase = 'stamp';
  } else if (resetFlash > 0.15) {
    phase = 'reset';
  } else if (
    (t >= 0 && t < 6.16) ||
    (t >= 12.16 && t < 17.07) ||
    (t >= 24.59 && t < 27.99) ||
    (t >= 34.71 && t < 37.83) ||
    (t >= 46.49 && t < 48.57) ||
    (t >= 61.83 && t < 65.59) ||
    (t >= 74.83 && t < 77.72) ||
    (t >= 87.5 && t < 93.18) ||
    (t >= 100.62 && t < 103.74) ||
    (t >= 113.33 && t < 122.61) ||
    (t >= 133.41 && t < 137.0)
  ) {
    phase = 'problem';
  }

  return {
    timeSec: t,
    beat,
    phase,
    poppetInstall,
    secondaryInstall,
    latchInstall,
    venturiInstall,
    diaphragmInstall,
    attitudeInstall,
    vaporBootInstall,
    staticBondInstall,
    breakawayInstall,
    interlockInstall,
    housingOpacity,
    triggerPull,
    mainPoppetLift,
    secondaryPoppetLift,
    latchEngaged,
    diaphragmPull,
    detentBallsCollapse,
    nozzleTiltRad,
    attitudeBallPos,
    breakawaySeparation,
    interlockPressure,
    spoutPullback,
    fuelFlow,
    overflowSpray,
    backPressureArrows,
    jarAnalogyVisible,
    crampShake,
    vacuumSuction,
    tankLevel,
    vaporPlumes,
    vaporReturnFlow,
    staticSpark,
    groundDrainPulse,
    hoseTensionShake,
    resetFlash,
    cameraMode: cam.mode,
    camPos: cam.position,
    camTarget: cam.target,
    camFov: cam.fov,
  };
}

export function buildCaptionCues(words: TranscriptWord[], maxWordsPerCue = 7): CaptionCue[] {
  const cues: CaptionCue[] = [];
  let bucket: TranscriptWord[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    bucket.push(w);
    const text = w.punctuated_word || w.word;
    const endsSentence = /[.?!]$/.test(text);
    const endsClause = /[,;:]$/.test(text) && bucket.length >= 4;
    const isLong = bucket.length >= maxWordsPerCue;
    const nextGap = i < words.length - 1 ? words[i + 1].start - w.end > 0.35 : true;

    if (endsSentence || endsClause || isLong || nextGap) {
      cues.push({
        startSec: bucket[0].start,
        endSec: bucket[bucket.length - 1].end + 0.12,
        words: bucket,
      });
      bucket = [];
    }
  }
  if (bucket.length > 0) {
    cues.push({
      startSec: bucket[0].start,
      endSec: bucket[bucket.length - 1].end + 0.12,
      words: bucket,
    });
  }
  return cues;
}

export interface DeterministicCameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/**
 * Pure deterministic camera pose for any video time and viewport aspect ratio.
 * Zero frame-to-frame lerping and zero wall-clock time so partial frameRange
 * rendering (e.g. URC Draft Preview) is bit-for-bit reproducible.
 */
export function computeCameraPose(
  state: NozzleSimulationState,
  aspect: number,
): DeterministicCameraPose {
  const t = state.timeSec;
  // Deterministic subtle handheld breathing drift (strictly from timeSec)
  const swayAmp = state.cameraMode === 'MACRO_LOCK' ? 0.14 : 0.34;
  const idleSwayX = Math.sin(t * 0.65) * swayAmp;
  const idleSwayY = Math.cos(t * 0.48) * (swayAmp * 0.28);

  const shakeAmt =
    state.hoseTensionShake * 0.09 +
    state.crampShake * 0.045 +
    state.staticSpark * 0.055;
  const shakeX = shakeAmt * Math.sin(t * 54);
  const shakeY = shakeAmt * Math.cos(t * 62);

  // Smooth vertical FOV adaptation so 9:16 portrait frames keep both the
  // gas station pump/canopy and the coupe cutaway readable without heavy clipping.
  const refAspect = 16 / 9;
  let fov = state.camFov;
  let pullback = 1.0;
  if (aspect < refAspect) {
    const narrowFactor = Math.min(1.0, Math.max(0, (refAspect - aspect) / (refAspect - 9 / 16)));
    fov = Math.min(60, state.camFov + narrowFactor * 16.5);
    // Slightly pull wide establishing shots back on tall portrait aspect ratios
    const isWide =
      state.cameraMode === 'HERO_ANCHOR' || state.cameraMode === 'TRACK_OR_PULLOUT';
    pullback = isWide ? 1.0 + narrowFactor * 0.18 : 1.0 + narrowFactor * 0.08;
  }

  const tx = state.camTarget[0] + shakeX * 0.4;
  const ty = state.camTarget[1] + shakeY * 0.4;
  const tz = state.camTarget[2];

  const dx = state.camPos[0] - state.camTarget[0];
  const dy = state.camPos[1] - state.camTarget[1];
  const dz = state.camPos[2] - state.camTarget[2];

  const px = tx + dx * pullback + idleSwayX + shakeX;
  const py = Math.max(0.45, ty + dy * pullback + idleSwayY + shakeY);
  const pz = tz + dz * pullback;

  return {
    position: [px, py, pz],
    target: [tx, ty, tz],
    fov,
  };
}

const _projCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
const _projVec = new THREE.Vector3();

/**
 * Synchronous 3D-to-2D projection computed directly during React render so
 * HUD SVG leader lines never lag a frame behind <ThreeCanvas>.
 */
export function projectWorldToScreen(
  worldPos: [number, number, number],
  pose: DeterministicCameraPose,
  width: number,
  height: number,
): { x: number; y: number; visible: boolean } {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  _projCam.fov = pose.fov;
  _projCam.aspect = safeW / safeH;
  _projCam.near = 0.1;
  _projCam.far = 100;
  _projCam.position.set(pose.position[0], pose.position[1], pose.position[2]);
  _projCam.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  _projCam.updateProjectionMatrix();
  _projCam.updateMatrixWorld(true);

  _projVec.set(worldPos[0], worldPos[1], worldPos[2]).project(_projCam);
  const visible = _projVec.z >= -1 && _projVec.z <= 1;
  return {
    x: (_projVec.x * 0.5 + 0.5) * safeW,
    y: (-_projVec.y * 0.5 + 0.5) * safeH,
    visible,
  };
}
