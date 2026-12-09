import { describe, expect, it } from 'vitest';
import { compactBaseDisplay, evalBaseN, evalComp, type KeyId, runSequence } from './casioEngine';

describe('Casio fx-991ES Plus Engine — ICT Hacks Verification', () => {
  it('1. Integer conversion DEC -> BIN / OCT / HEX (2662 & 25)', () => {
    // 2662_10 -> BIN 101001100110, OCT 5146, HEX A66
    const s1 = runSequence(['MODE', '4', '2', '6', '6', '2', 'EQ', 'LOG']);
    expect(s1.base).toBe('BIN');
    expect(s1.result).toBe('0000101001100110');
    expect(compactBaseDisplay(s1.result, 'BIN')).toBe('101001100110');

    const s2 = runSequence(['LN'], s1); // OCT
    expect(compactBaseDisplay(s2.result, 'OCT')).toBe('5146');

    const s3 = runSequence(['POW'], s2); // HEX
    expect(compactBaseDisplay(s3.result, 'HEX')).toBe('A66');

    // Book p.160: (25)_10 -> (11001)_2 and (19)_16
    const b1 = runSequence(['MODE', '4', '2', '5', 'EQ', 'LOG']);
    expect(compactBaseDisplay(b1.result, 'BIN')).toBe('11001');
    const b2 = runSequence(['POW'], b1);
    expect(compactBaseDisplay(b2.result, 'HEX')).toBe('19');
  });

  it('2. Fractional Any-Base to Decimal Hack (11010.101_2 = 26.625_10, 10.11_2 = 2.75_10)', () => {
    // Video hack: Enter 11010101 in BIN -> = -> DEC (213) -> MODE 1 -> Ans / 2^3 = 26.625
    const s1 = runSequence([
      'MODE', '4', 'LOG',
      '1', '1', '0', '1', '0', '1', '0', '1', 'EQ',
      'X2', // DEC -> 213
    ]);
    expect(s1.result).toBe('213');
    const s2 = runSequence(['MODE', '1', 'ANS', 'DIV', '2', 'POW', '3', 'EQ'], s1);
    expect(s2.result).toBe('26.625');

    // Book p.159 #47: (10.11)_2 = (2.75)_10
    const b1 = runSequence(['MODE', '4', 'LOG', '1', '0', '1', '1', 'EQ', 'X2', 'MODE', '1', 'ANS', 'DIV', '2', 'POW', '2', 'EQ']);
    expect(b1.result).toBe('2.75');

    // Video example: (3701.6030)_8 -> 37016030 in OCT -> DEC -> / 8^4 = 1985.755859...
    const o1 = runSequence(['MODE', '4', 'LN', '3', '7', '0', '1', '6', '0', '3', '0', 'EQ', 'X2', 'MODE', '1', 'ANS', 'DIV', '8', 'POW', '4', 'EQ']);
    expect(Number(o1.result)).toBeCloseTo(1985 + 6 * 8 ** -1 + 3 * 8 ** -3, 6);
  });

  it('3. Mixed-Base Arithmetic using SHIFT+3 base prefixes ((10)_10 + (10)_8 + (10)_2 + (10)_16)', () => {
    // d10 + o10 + b10 + h10 = 10 + 8 + 2 + 16 = 36
    const keys: KeyId[] = [
      'MODE', '4',
      'SHIFT', '3', 'DOWN', '1', '1', '0', 'ADD', // d10 +
      'SHIFT', '3', 'DOWN', '4', '1', '0', 'ADD', // o10 +
      'SHIFT', '3', 'DOWN', '3', '1', '0', 'ADD', // b10 +
      'SHIFT', '3', 'DOWN', '2', '1', '0', 'EQ',  // h10 =
    ];
    const s = runSequence(keys);
    expect(s.result).toBe('36');

    // Video example: (58)_10 - (1F)_16 in BIN -> 58 - 31 = 27 -> 11011
    const diff = runSequence([
      'MODE', '4', 'LOG',
      'SHIFT', '3', 'DOWN', '1', '5', '8', 'SUB',
      'SHIFT', '3', 'DOWN', '2', '1', 'TAN', 'EQ',
    ]);
    expect(compactBaseDisplay(diff.result, 'BIN')).toBe('11011');
  });

  it('4. 1s Complement (Not) and 2s Complement (Neg / -N) in 16-bit BIN', () => {
    // Book p.145: 26 -> 2's complement -> 1111111111100110 (8-bit: 11100110)
    const s1 = runSequence(['MODE', '4', 'SUB', '2', '6', 'EQ', 'LOG']);
    expect(s1.result).toBe('1111111111100110');
    expect(s1.result.slice(-8)).toBe('11100110');

    // Book p.163 #35: 8-bit register -9 -> 11110111
    const s2 = runSequence(['MODE', '4', 'SUB', '9', 'EQ', 'LOG']);
    expect(s2.result.slice(-8)).toBe('11110111');

    // Neg(26) in DEC then BIN
    const s3 = runSequence(['MODE', '4', 'SHIFT', '3', '6', '2', '6', 'RPAREN', 'EQ', 'LOG']);
    expect(s3.result.slice(-8)).toBe('11100110');

    // 1's complement of 0110 (=6) using Not(0110) -> ...11111001 (4-bit: 1001)
    const s4 = runSequence(['MODE', '4', 'LOG', 'SHIFT', '3', '5', '0', '1', '1', '0', 'RPAREN', 'EQ']);
    expect(s4.result.slice(-4)).toBe('1001');
  });

  it('5. Previous / Next numbers & Series in HEX/OCT', () => {
    // Book p.163 #15: Next of (177)_8 -> (200)_8
    const octNext = runSequence(['MODE', '4', 'LN', '1', '7', '7', 'ADD', '1', 'EQ']);
    expect(compactBaseDisplay(octNext.result, 'OCT')).toBe('200');

    // Book p.163 #23: Next of (F)_16 -> (10)_16
    const hexNext = runSequence(['MODE', '4', 'POW', 'TAN', 'ADD', '1', 'EQ']);
    expect(compactBaseDisplay(hexNext.result, 'HEX')).toBe('10');

    // Video: Series in HEX: 5, D, 15, ... -> D - 5 = 8, 15 + 8 = 1D
    const diff = runSequence(['MODE', '4', 'POW', 'SIN', 'SUB', '5', 'EQ']);
    expect(compactBaseDisplay(diff.result, 'HEX')).toBe('8');
    const nextTerm = runSequence(['MODE', '4', 'POW', '1', '5', 'ADD', '8', 'EQ']);
    expect(compactBaseDisplay(nextTerm.result, 'HEX')).toBe('1D');
  });

  it('6. Logic Gates (AND, OR, XOR, XNOR, NAND, NOR) in BASE-N', () => {
    // 1011 and 1100 -> 1000
    const andRes = runSequence(['MODE', '4', 'LOG', '1', '0', '1', '1', 'SHIFT', '3', '1', '1', '1', '0', '0', 'EQ']);
    expect(compactBaseDisplay(andRes.result, 'BIN')).toBe('1000');

    // 1010 xor 1100 -> 0110 -> 110
    const xorRes = runSequence(['MODE', '4', 'LOG', '1', '0', '1', '0', 'SHIFT', '3', '3', '1', '1', '0', '0', 'EQ']);
    expect(compactBaseDisplay(xorRes.result, 'BIN')).toBe('110');

    // 4-row parallel truth table vector hack! A = 0011, B = 0101 -> XNOR(A, B) last 4 bits = 1001
    const xnor4 = runSequence(['MODE', '4', 'LOG', '0', '0', '1', '1', 'SHIFT', '3', '4', '0', '1', '0', '1', 'EQ']);
    expect(xnor4.result.slice(-4)).toBe('1001');
  });

  it('7. Hardware accuracy: BIN 16-bit Math ERROR overflow & invalid digit Syntax ERROR', () => {
    // Switching DEC 40000 to BIN should produce Math ERROR (exceeds 32767)
    const overflow = runSequence(['MODE', '4', '4', '0', '0', '0', '0', 'EQ', 'LOG']);
    expect(overflow.error).toBe('Math ERROR');

    // Entering '8' in OCT mode without prefix should produce Syntax ERROR
    const badOct = runSequence(['MODE', '4', 'LN', '8', 'EQ']);
    expect(badOct.error).toBe('Syntax ERROR');
  });

  it('8. Chapter 2 & Chapter 5 COMP mode calculations (Efficiency, log2, Summation, Factorial)', () => {
    // Async efficiency: 8 / 11 * 100 = 72.72727273
    const eff = runSequence(['MODE', '1', '8', 'DIV', '1', '1', 'MUL', '1', '0', '0', 'EQ']);
    expect(Number(eff.result)).toBeCloseTo(72.72727273, 5);

    // 16-to-4 Encoder output bits: log_2(16) = 4
    const enc = runSequence(['MODE', '1', 'LOG2', '1', '6', 'RPAREN', 'EQ']);
    // Wait: LOG2 opens logbase(, requires comma! Let's test logbase(2, 16)
    expect(enc.error).toBe('Syntax ERROR');
    const encOk = runSequence(['MODE', '1', 'LOG2', '2', 'COMMA', '1', '6', 'RPAREN', 'EQ']);
    expect(encOk.result).toBe('4');

    // Chapter 5: Sum of squares 2^2 + 4^2 + 6^2 + 8^2 = 120 -> Σ((2X)^2, 1, 4)
    const sumSq = runSequence(['MODE', '1', 'SHIFT', 'LOG2', 'LPAREN', '2', 'VAR_X', 'RPAREN', 'X2', 'COMMA', '1', 'COMMA', '4', 'RPAREN', 'EQ']);
    expect(sumSq.result).toBe('120');

    // Chapter 5: Factorial 5! = 120
    const fact = runSequence(['MODE', '1', '5', 'SHIFT', 'X_INV', 'EQ']);
    expect(fact.result).toBe('120');

    // Low-level parser sanity
    expect(evalBaseN('d10 + o10 + b10 + h10', 'DEC', 0)).toBe(36);
    expect(evalComp('213/2^3', 0)).toBe(26.625);
  });
});
