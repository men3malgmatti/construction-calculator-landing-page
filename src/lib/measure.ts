// Feet-inch-fraction parsing and formatting.
// Ported from the Xcal app (services/calculatorService.ts) so web results match the app.

export type FractionPrecision = 2 | 4 | 8 | 16 | 32 | 64;

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

/** Parses an inches value such as "6", "6.5", "1/2", "6 1/2". Empty string → 0. */
export const parseInches = (text: string): number | null => {
  const cleaned = text.replace(/"/g, '').trim();
  if (cleaned === '') return 0;
  let total = 0;
  for (const token of cleaned.split(/\s+/)) {
    if (token.includes('/')) {
      const [n, d] = token.split('/').map(Number);
      if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
      total += n / d;
    } else {
      const v = Number(token);
      if (!Number.isFinite(v)) return null;
      total += v;
    }
  }
  return total;
};

/** Feet field + inches field → total inches. Returns null if either field is invalid. */
export const toInches = (feetText: string, inchText: string): number | null => {
  const ft = feetText.trim() === '' ? 0 : Number(feetText);
  if (!Number.isFinite(ft)) return null;
  const inches = parseInches(inchText);
  if (inches === null) return null;
  return ft * 12 + inches;
};

/** Formats inches as "5 ft 3 1/2 in", rounded to the given fraction (default 1/16). */
export const formatFeetInchFraction = (totalInches: number, precision: FractionPrecision = 16): string => {
  const sign = totalInches < 0 ? '-' : '';
  const abs = Math.abs(totalInches);
  let feet = Math.floor(abs / 12);
  const remaining = abs - feet * 12;
  let wholeInches = Math.floor(remaining);
  let numerator = Math.round((remaining - wholeInches) * precision);
  let denominator: number = precision;

  if (numerator >= denominator) {
    const carry = Math.floor(numerator / denominator);
    numerator -= carry * denominator;
    wholeInches += carry;
    if (wholeInches >= 12) {
      const carryFeet = Math.floor(wholeInches / 12);
      wholeInches -= carryFeet * 12;
      feet += carryFeet;
    }
  }
  if (numerator > 0) {
    const d = gcd(numerator, denominator);
    numerator /= d;
    denominator /= d;
  }

  const parts: string[] = [];
  if (feet > 0) parts.push(`${feet} ft`);
  if (numerator > 0) {
    parts.push(`${wholeInches > 0 ? `${wholeInches} ` : ''}${numerator}/${denominator} in`);
  } else if (wholeInches > 0 || feet === 0) {
    parts.push(`${wholeInches} in`);
  }
  return sign + parts.join(' ');
};

/** Inches as a fraction only, e.g. 6.53 → "6 17/32 in" at 1/32. */
export const formatInchFraction = (inches: number, precision: FractionPrecision = 16): string => {
  const sign = inches < 0 ? '-' : '';
  const abs = Math.abs(inches);
  let whole = Math.floor(abs);
  let numerator = Math.round((abs - whole) * precision);
  let denominator: number = precision;
  if (numerator >= denominator) {
    whole += 1;
    numerator = 0;
  }
  if (numerator > 0) {
    const d = gcd(numerator, denominator);
    numerator /= d;
    denominator /= d;
    return `${sign}${whole > 0 ? `${whole} ` : ''}${numerator}/${denominator} in`;
  }
  return `${sign}${whole} in`;
};

export const round = (value: number, digits = 2): string =>
  Number.isFinite(value) ? (Math.round(value * 10 ** digits) / 10 ** digits).toLocaleString('en-US') : '—';
