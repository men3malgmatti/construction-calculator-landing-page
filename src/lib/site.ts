export const SITE_URL = 'https://xcalculator.app';
export const APP_NAME = 'Xcal';
export const APP_STORE_ID = '6768104883';
export const APP_STORE_URL = 'https://apps.apple.com/us/app/id6768104883';
export const CONTACT_EMAIL = 'monem.dakheel@gmail.com';

/** Calculator pages, ordered by US monthly Google searches (DataForSEO / Google Ads, 2026-11-30). */
export const CALCULATORS = [
  { slug: 'concrete-calculator', name: 'Concrete Calculator', short: 'Cubic yards and 60 or 80 lb bags for a slab' },
  { slug: 'right-triangle-calculator', name: 'Right Triangle Calculator', short: 'Rise, run, diagonal and angle from any two values' },
  { slug: 'stair-calculator', name: 'Stair Calculator', short: 'Risers, treads, riser height and tread depth' },
  { slug: 'feet-and-inches-calculator', name: 'Feet and Inches Calculator', short: 'Add, subtract, multiply and divide feet, inches and fractions' },
  { slug: 'board-foot-calculator', name: 'Board Foot Calculator', short: 'Board feet and lumber cost from thickness, width and length' },
  { slug: 'roof-pitch-calculator', name: 'Roof Pitch Calculator', short: 'Pitch, angle and slope from rise and run' },
  { slug: 'stair-stringer-calculator', name: 'Stair Stringer Calculator', short: 'Stringer length, rise and run per step, and angle' },
  { slug: 'concrete-block-calculator', name: 'Concrete Block Calculator', short: 'Blocks, courses and mortar bags for a wall' },
  { slug: 'rafter-calculator', name: 'Rafter Calculator', short: 'Common, hip and jack rafter lengths from run and pitch' },
  { slug: 'inch-fraction-calculator', name: 'Inch Fraction Calculator', short: 'Decimal inches to the nearest fraction, and back' },
  { slug: 'stud-calculator', name: 'Stud Calculator', short: 'Stud count for a wall at 12, 16 or 24 inches on center' },
  { slug: 'squaring-a-foundation-calculator', name: 'Squaring a Foundation Calculator', short: 'The diagonal for a square foundation, slab or deck' },
  { slug: 'crown-molding-calculator', name: 'Crown Molding Calculator', short: 'Miter and bevel angles for crown cut flat' },
] as const;
