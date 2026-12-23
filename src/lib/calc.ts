// Construction formulas. Same formulas and defaults as the Xcal app
// (services/calculatorService.ts, types/calculator.ts). All lengths in inches.

export const TARGET_RISER_INCHES = 7;
export const DEFAULT_TREAD_INCHES = 11;
export const CONCRETE_BAG_YIELD_FT3 = { 60: 0.45, 80: 0.6 } as const;

const deg = (rad: number): number => (rad * 180) / Math.PI;
const rad = (d: number): number => (d * Math.PI) / 180;

export interface StairsResult {
  risers: number;
  riserHeight: number;
  treads: number;
  treadDepth: number;
  totalRun: number;
  stringer: number;
  angle: number;
}

/** Stairs: risers = round(rise ÷ target riser); run optional (defaults to 11" treads). */
export const computeStairs = (
  riseInches: number,
  runInches?: number,
  targetRiserInches: number = TARGET_RISER_INCHES,
): StairsResult | null => {
  if (!(riseInches > 0) || !(targetRiserInches > 0)) return null;
  const risers = Math.max(1, Math.round(riseInches / targetRiserInches));
  const riserHeight = riseInches / risers;
  const treads = Math.max(0, risers - 1);
  const hasRun = runInches !== undefined && runInches > 0;
  const treadDepth = hasRun ? (treads > 0 ? runInches! / treads : 0) : DEFAULT_TREAD_INCHES;
  const totalRun = hasRun ? runInches! : treads * treadDepth;
  const stringer = Math.sqrt(riseInches ** 2 + totalRun ** 2);
  const angle = totalRun > 0 ? deg(Math.atan2(riseInches, totalRun)) : 90;
  return { risers, riserHeight, treads, treadDepth, totalRun, stringer, angle };
};

export interface ConcreteResult {
  cubicFeet: number;
  cubicYards: number;
  bags60: number;
  bags80: number;
}

/** Concrete: volume → cubic yards and bag counts (60 lb = 0.45 ft³, 80 lb = 0.6 ft³, rounded up). */
export const computeConcrete = (volumeCubicInches: number): ConcreteResult | null => {
  if (!(volumeCubicInches > 0)) return null;
  const cubicFeet = volumeCubicInches / 1728;
  return {
    cubicFeet,
    cubicYards: cubicFeet / 27,
    bags60: Math.ceil(cubicFeet / CONCRETE_BAG_YIELD_FT3[60]),
    bags80: Math.ceil(cubicFeet / CONCRETE_BAG_YIELD_FT3[80]),
  };
};

export interface PitchResult {
  pitch: number; // rise per 12 of run
  angle: number;
  slopePercent: number;
  rise: number;
  run: number;
  rafter: number; // diagonal along the slope for this rise/run
}

export const pitchFromRiseRun = (riseInches: number, runInches: number): PitchResult | null => {
  if (!(runInches > 0) || !(riseInches >= 0)) return null;
  return {
    pitch: (riseInches / runInches) * 12,
    angle: deg(Math.atan2(riseInches, runInches)),
    slopePercent: (riseInches / runInches) * 100,
    rise: riseInches,
    run: runInches,
    rafter: Math.sqrt(riseInches ** 2 + runInches ** 2),
  };
};

export const pitchFromRunAndPitch = (runInches: number, pitchPer12: number): PitchResult | null => {
  if (!(runInches > 0) || !(pitchPer12 >= 0)) return null;
  return pitchFromRiseRun(runInches * (pitchPer12 / 12), runInches);
};

export interface RafterResult {
  rise: number;
  common: number;
  hip: number;
  jack16: number;
  jack24: number;
}

/** Rafters: common = √(run² + rise²), hip = √(2·run² + rise²), jack difference = spacing × √(1 + (pitch/12)²). */
export const computeRafter = (runInches: number, pitchPer12: number): RafterResult | null => {
  if (!(runInches > 0) || !(pitchPer12 >= 0)) return null;
  const ratio = pitchPer12 / 12;
  const rise = runInches * ratio;
  const slopeFactor = Math.sqrt(1 + ratio * ratio);
  return {
    rise,
    common: Math.sqrt(runInches ** 2 + rise ** 2),
    hip: Math.sqrt(2 * runInches ** 2 + rise ** 2),
    jack16: 16 * slopeFactor,
    jack24: 24 * slopeFactor,
  };
};

export interface TriangleResult {
  rise: number;
  run: number;
  diagonal: number;
  angle: number; // at the run/diagonal corner
  pitch: number | null;
}

/** Right triangle from any two of rise, run, diagonal, angle (angle with one length). */
export const computeTriangle = (k: {
  rise?: number;
  run?: number;
  diagonal?: number;
  angle?: number;
}): TriangleResult | null => {
  const has = (v?: number) => v !== undefined && Number.isFinite(v) && v > 0;
  const hasA = k.angle !== undefined && Number.isFinite(k.angle) && k.angle > 0 && k.angle < 90;
  let { rise, run, diagonal, angle } = k;
  const nLen = [rise, run, diagonal].filter(has).length;

  if (nLen >= 2) {
    if (has(rise) && has(run)) {
      diagonal = Math.sqrt(rise! ** 2 + run! ** 2);
    } else if (has(rise) && has(diagonal)) {
      if (diagonal! <= rise!) return null;
      run = Math.sqrt(diagonal! ** 2 - rise! ** 2);
    } else if (has(run) && has(diagonal)) {
      if (diagonal! <= run!) return null;
      rise = Math.sqrt(diagonal! ** 2 - run! ** 2);
    }
    angle = deg(Math.atan2(rise!, run!));
  } else if (nLen === 1 && hasA) {
    const th = rad(angle!);
    if (has(rise)) {
      run = rise! / Math.tan(th);
      diagonal = rise! / Math.sin(th);
    } else if (has(run)) {
      rise = run! * Math.tan(th);
      diagonal = run! / Math.cos(th);
    } else {
      rise = diagonal! * Math.sin(th);
      run = diagonal! * Math.cos(th);
    }
  } else {
    return null;
  }
  return {
    rise: rise!,
    run: run!,
    diagonal: diagonal!,
    angle: angle!,
    pitch: run! > 0 ? (rise! / run!) * 12 : null,
  };
};

export interface StudsResult {
  wallStuds: number;
  extras: number;
  total: number;
}

/** Studs: ceil(length ÷ spacing) + 1, plus one per corner and per T-intersection. */
export const computeStuds = (
  lengthInches: number,
  spacingInches: number,
  corners = 0,
  tees = 0,
): StudsResult | null => {
  if (!(lengthInches > 0) || !(spacingInches > 0)) return null;
  const wallStuds = Math.ceil(lengthInches / spacingInches) + 1;
  const extras = Math.max(0, Math.floor(corners)) + Math.max(0, Math.floor(tees));
  return { wallStuds, extras, total: wallStuds + extras };
};

export interface BoardFeetResult {
  perPiece: number;
  total: number;
}

/** Board feet: thickness × width × length in cubic inches ÷ 144, times the number of boards. */
export const computeBoardFeet = (
  thicknessInches: number,
  widthInches: number,
  lengthInches: number,
  quantity = 1,
): BoardFeetResult | null => {
  if (!(thicknessInches > 0) || !(widthInches > 0) || !(lengthInches > 0) || !(quantity > 0)) return null;
  const perPiece = (thicknessInches * widthInches * lengthInches) / 144;
  return { perPiece, total: perPiece * quantity };
};

/** Face of a standard block with its 3/8 in mortar joints: 8 in high × 16 in long. */
export const BLOCK_FACE_FT2 = (8 * 16) / 144;
export const BLOCK_COURSE_INCHES = 8;
/** 8x8x16 blocks laid per 80 lb bag of mortar mix (Quikrete Mortar Mix 1102 data sheet: "up to 13"). */
export const BLOCKS_PER_MORTAR_BAG = 13;

export interface BlockResult {
  area: number; // sq ft, openings taken out
  blocks: number;
  blocksWithWaste: number;
  courses: number;
  mortarBags: number;
}

/** Rounds up, ignoring floating point noise such as 198.00000000000003. */
const ceil = (v: number): number => Math.ceil(v - 1e-9);

/** Concrete block wall: wall area less openings ÷ block face, rounded up. */
export const computeBlocks = (
  lengthInches: number,
  heightInches: number,
  openingsFt2 = 0,
  wastePercent = 0,
): BlockResult | null => {
  if (!(lengthInches > 0) || !(heightInches > 0) || !(openingsFt2 >= 0) || !(wastePercent >= 0)) return null;
  const area = (lengthInches * heightInches) / 144 - openingsFt2;
  if (!(area > 0)) return null;
  const exact = area / BLOCK_FACE_FT2;
  const blocks = ceil(exact);
  return {
    area,
    blocks,
    blocksWithWaste: ceil(exact * (1 + wastePercent / 100)),
    courses: ceil(heightInches / BLOCK_COURSE_INCHES),
    mortarBags: ceil(blocks / BLOCKS_PER_MORTAR_BAG),
  };
};

export interface CrownResult {
  miter: number;
  bevel: number;
}

/**
 * Crown molding cut flat on a compound miter saw. Spring angle s is measured from the wall, corner angle c is
 * 90 for a square corner: miter = atan(sin s ÷ tan(c/2)), bevel = asin(cos s × cos(c/2)).
 */
export const computeCrown = (springDegrees: number, cornerDegrees: number): CrownResult | null => {
  if (!(springDegrees > 0 && springDegrees < 90) || !(cornerDegrees > 0 && cornerDegrees < 180)) return null;
  const s = rad(springDegrees);
  const half = rad(cornerDegrees / 2);
  return {
    miter: deg(Math.atan(Math.sin(s) / Math.tan(half))),
    bevel: deg(Math.asin(Math.cos(s) * Math.cos(half))),
  };
};
