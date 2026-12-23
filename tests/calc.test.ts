import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBlocks, computeBoardFeet, computeConcrete, computeCrown, computeStairs, computeRafter, computeStuds, computeTriangle, pitchFromRiseRun } from '../src/lib/calc.ts';
import { formatFeetInchFraction, formatInchFraction, parseInches, toInches } from '../src/lib/measure.ts';

const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('parse feet and inches', () => {
  assert.equal(toInches('5', '7 3/8'), 67.375);
  assert.equal(parseInches('1/2'), 0.5);
  assert.equal(parseInches('6.5'), 6.5);
  assert.equal(parseInches('abc'), null);
});

test('format feet-inch-fraction', () => {
  assert.equal(formatFeetInchFraction(101.125), '8 ft 5 1/8 in');
  assert.equal(formatFeetInchFraction(11.99), '1 ft');
  assert.equal(formatFeetInchFraction(0.4, 8), '3/8 in');
  assert.equal(formatInchFraction(6.53, 16), '6 1/2 in');
});

test('page examples: concrete 10x10x4', () => {
  const r = computeConcrete(120 * 120 * 4)!;
  close(r.cubicYards, 1.2345679, 1e-6);
  assert.equal(r.bags60, 75);
  assert.equal(r.bags80, 56);
});

test('page examples: stairs 109.5 in rise', () => {
  const r = computeStairs(109.5)!;
  assert.equal(r.risers, 16);
  assert.equal(formatFeetInchFraction(r.riserHeight, 32), '6 27/32 in');
  assert.equal(r.treads, 15);
  assert.equal(formatFeetInchFraction(r.totalRun), '13 ft 9 in');
});

test('page examples: rafter 12 ft run 6/12', () => {
  const r = computeRafter(144, 6)!;
  assert.equal(formatFeetInchFraction(r.common), '13 ft 5 in');
  close(r.rise, 72);
});

test('page examples: studs and triangle and pitch', () => {
  assert.equal(computeStuds(144, 16, 1, 0)!.total, 11);
  close(computeTriangle({ rise: 36, run: 48 })!.diagonal, 60);
  close(computeTriangle({ run: 48, diagonal: 60 })!.rise, 36);
  close(computeTriangle({ run: 12, angle: 45 })!.rise, 12);
  assert.equal(computeTriangle({ rise: 50, diagonal: 40 }), null);
  close(pitchFromRiseRun(6, 12)!.angle, 26.565051177, 1e-6);
});

test('page examples: board feet', () => {
  assert.equal(computeBoardFeet(2, 6, 120)!.perPiece, 10);
  assert.equal(computeBoardFeet(2, 6, 120, 12)!.total, 120);
  close(computeBoardFeet(2, 4, 96)!.perPiece, 5.3333333, 1e-6);
  assert.equal(computeBoardFeet(1, 12, 12)!.perPiece, 1);
  assert.equal(computeBoardFeet(0, 6, 120), null);
});

test('page examples: concrete block wall 20 x 8 ft', () => {
  assert.deepEqual(computeBlocks(240, 96, 0, 10), { area: 160, blocks: 180, blocksWithWaste: 198, courses: 12, mortarBags: 14 });
  assert.equal(computeBlocks(240, 96, 20)!.blocks, 158); // 140 sq ft x 1.125 = 157.5
  assert.equal(computeBlocks(120, 96, 80), null);
  assert.equal(computeBlocks(240, 96, -1), null);
});

test('page examples: squaring a 30 x 40 ft foundation', () => {
  assert.equal(formatFeetInchFraction(computeTriangle({ rise: 480, run: 360 })!.diagonal), '50 ft');
  assert.equal(formatFeetInchFraction(computeTriangle({ rise: 144, run: 144 })!.diagonal), '16 ft 11 5/8 in');
});

test('page examples: crown molding', () => {
  const square = computeCrown(38, 90)!;
  close(square.miter, 31.62, 0.005);
  close(square.bevel, 33.86, 0.005);
  const sharp = computeCrown(38, 60)!; // same case as the app's test
  close(sharp.miter, 46.84, 0.005);
  close(sharp.bevel, 43.03, 0.005);
  close(computeCrown(45, 90)!.miter, 35.26, 0.005);
  close(computeCrown(45, 90)!.bevel, 30, 0.005);
  assert.equal(computeCrown(0, 90), null);
  assert.equal(computeCrown(38, 180), null);
});
