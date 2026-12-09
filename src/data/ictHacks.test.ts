import { describe, expect, it } from 'vitest';
import { compactBaseDisplay, runSequence } from '../engine/casioEngine';
import {
  buildFracAddSubSteps,
  buildFracToDecSteps,
  buildIntConvertSteps,
  buildLogicGateSteps,
  buildMixedBaseSteps,
  buildOnesCompSteps,
  buildPrevNextSteps,
  buildSeriesNextSteps,
  buildTruthTable4RowSteps,
  buildTwosCompSteps,
  HACKS,
  MCQ_BANK,
} from './ictHacks';

describe('Zero-Error Verification: Every Hack Example & MCQ Simulated on Casio fx-991ES Plus', () => {
  for (const hack of HACKS) {
    for (const ex of hack.examples) {
      it(`[${hack.chapterId}] ${hack.id} -> ${ex.id}`, () => {
        const keys = ex.steps.map((s) => s.key);
        const state = runSequence(keys);
        expect(state.error, `Unexpected error in ${ex.id}: ${state.error} (expr="${state.expr}")`).toBeNull();

        if (ex.expectedDisplay.includes('.') && !isNaN(Number(ex.expectedDisplay))) {
          expect(Number(state.result)).toBeCloseTo(Number(ex.expectedDisplay), 4);
        } else {
          expect(state.result).toBe(ex.expectedDisplay);
        }

        if (ex.expectedMatch && state.mode === 'BASE-N') {
          if (state.base === 'BIN' && ex.expectedMatch.length === 8) {
            expect(state.result.slice(-8)).toBe(ex.expectedMatch);
          } else if (state.base === 'BIN' && ex.expectedMatch.length === 4) {
            expect(state.result.slice(-4)).toBe(ex.expectedMatch);
          } else if (state.base === 'BIN' && ex.expectedMatch.length === 1) {
            expect(state.result.slice(-1)).toBe(ex.expectedMatch);
          } else {
            expect(compactBaseDisplay(state.result, state.base)).toBe(ex.expectedMatch);
          }
        }
      });
    }
  }

  for (const mcq of MCQ_BANK) {
    it(`[MCQ] ${mcq.id}: ${mcq.source}`, () => {
      const state = runSequence(mcq.steps.map((s) => s.key));
      expect(state.error).toBeNull();
      expect(state.result).toBe(mcq.expectedDisplay);
    });
  }

  it('Dynamic custom generators produce exact verified results', () => {
    const conv = runSequence(buildIntConvertSteps('FFD', 'HEX', 'DEC').map((s) => s.key));
    expect(conv.result).toBe('4093');

    const frac = runSequence(buildFracToDecSteps('3FC', '2B', 'HEX').steps.map((s) => s.key));
    expect(Number(frac.result)).toBeCloseTo(1020 + 2 / 16 + 11 / 256, 6);

    const mixed = runSequence(buildMixedBaseSteps('A', 'HEX', '+', '101', 'BIN', 'DEC').map((s) => s.key));
    expect(mixed.result).toBe('15');

    const fracAdd = buildFracAddSubSteps('101.1', '1.11', '+', 'BIN');
    const fracAddRes = runSequence(fracAdd.steps.map((s) => s.key));
    expect(compactBaseDisplay(fracAddRes.result, 'BIN')).toBe('11101'); // 111.01

    const twos = runSequence(buildTwosCompSteps(13).map((s) => s.key));
    expect(twos.result.slice(-8)).toBe('11110011');

    const ones = runSequence(buildOnesCompSteps('0101', 'BIN').map((s) => s.key));
    expect(ones.result.slice(-4)).toBe('1010');

    const prev = runSequence(buildPrevNextSteps('77', 'OCT', 'prev').map((s) => s.key));
    expect(compactBaseDisplay(prev.result, 'OCT')).toBe('76');

    const ser = runSequence(buildSeriesNextSteps('5', 'D', '15', 'HEX').map((s) => s.key));
    expect(compactBaseDisplay(ser.result, 'HEX')).toBe('1D');

    const nand = runSequence(buildLogicGateSteps('1', '1', 'NAND').map((s) => s.key));
    expect(nand.result.slice(-1)).toBe('0');

    const ttNor = runSequence(buildTruthTable4RowSteps('NOR').map((s) => s.key));
    expect(ttNor.result.slice(-4)).toBe('1000');
  });
});
