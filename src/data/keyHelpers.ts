import { type BaseMode, type KeyId } from '../engine/casioEngine';

export interface SimStep {
  key: KeyId;
  label: string;
  note?: string;
}

export const KEY_DISPLAY: Record<KeyId, string> = {
  SHIFT: 'SHIFT',
  ALPHA: 'ALPHA',
  UP: '▲',
  DOWN: '▼',
  LEFT: '◀',
  RIGHT: '▶',
  MODE: 'MODE',
  ON: 'ON',
  CALC: 'CALC',
  INTG: '∫dx',
  X_INV: 'x⁻¹',
  LOG2: 'log□■',
  FRAC: 'a/b',
  SQRT: '√',
  X2: 'x² (DEC)',
  POW: 'x^■ (HEX)',
  LOG: 'log (BIN)',
  LN: 'ln (OCT)',
  NEG: '(-) / A',
  DMS: '°\'" / B',
  HYP: 'hyp / C',
  SIN: 'sin / D',
  COS: 'cos / E',
  TAN: 'tan / F',
  RCL: 'RCL',
  ENG: 'ENG',
  LPAREN: '(',
  RPAREN: ')',
  SD: 'S⇔D',
  M_PLUS: 'M+',
  '0': '0',
  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  DOT: '.',
  EXP: '×10ˣ',
  ANS: 'Ans',
  EQ: '=',
  DEL: 'DEL',
  AC: 'AC',
  MUL: '×',
  DIV: '÷',
  ADD: '+',
  SUB: '-',
  COMMA: ',',
  VAR_X: 'X',
};

export function baseToKey(base: BaseMode): SimStep {
  switch (base) {
    case 'DEC':
      return { key: 'X2', label: 'DEC (x²)', note: 'ডিজিটাল/ডেসিমাল (Base-10) মোডে যাও' };
    case 'HEX':
      return { key: 'POW', label: 'HEX (x^■)', note: 'হেক্সাডেসিমাল (Base-16) মোডে যাও' };
    case 'BIN':
      return { key: 'LOG', label: 'BIN (log)', note: 'বাইনারি (Base-2) মোডে যাও' };
    case 'OCT':
      return { key: 'LN', label: 'OCT (ln)', note: 'অক্টাল (Base-8) মোডে যাও' };
  }
}

export function basePrefixSteps(base: BaseMode): SimStep[] {
  const map: Record<BaseMode, { k: KeyId; name: string }> = {
    DEC: { k: '1', name: '1: d (DEC)' },
    HEX: { k: '2', name: '2: h (HEX)' },
    BIN: { k: '3', name: '3: b (BIN)' },
    OCT: { k: '4', name: '4: o (OCT)' },
  };
  const target = map[base];
  return [
    { key: 'SHIFT', label: 'SHIFT', note: 'BASE মেনু খুলতে SHIFT চাপো' },
    { key: '3', label: '3 (BASE)', note: '3 (BASE) চাপো' },
    { key: 'DOWN', label: '▼', note: 'নিচের পেজে (d, h, b, o) যাও' },
    { key: target.k, label: target.name, note: `${base} প্রিফিক্স সিলেক্ট করো` },
  ];
}

export function logicOpSteps(op: 'and' | 'or' | 'xor' | 'xnor' | 'Not(' | 'Neg('): SimStep[] {
  const map: Record<typeof op, { k: KeyId; label: string }> = {
    and: { k: '1', label: '1: and' },
    or: { k: '2', label: '2: or' },
    xor: { k: '3', label: '3: xor' },
    xnor: { k: '4', label: '4: xnor' },
    'Not(': { k: '5', label: '5: Not(' },
    'Neg(': { k: '6', label: '6: Neg(' },
  };
  return [
    { key: 'SHIFT', label: 'SHIFT', note: 'SHIFT চাপো' },
    { key: '3', label: '3 (BASE)', note: 'BASE লজিক মেনু খোলো' },
    { key: map[op].k, label: map[op].label, note: `${op} অপারেটর সিলেক্ট করো` },
  ];
}

const CHAR_TO_KEY: Record<string, KeyId> = {
  '0': '0',
  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  A: 'NEG',
  B: 'DMS',
  C: 'HYP',
  D: 'SIN',
  E: 'COS',
  F: 'TAN',
  '.': 'DOT',
  '+': 'ADD',
  '-': 'SUB',
  '*': 'MUL',
  '/': 'DIV',
  '(': 'LPAREN',
  ')': 'RPAREN',
  ',': 'COMMA',
  X: 'VAR_X',
  '^': 'POW',
};

export function numberToSteps(value: string, notePrefix = ''): SimStep[] {
  const clean = value.trim().toUpperCase();
  const out: SimStep[] = [];
  for (const ch of clean) {
    const key = CHAR_TO_KEY[ch];
    if (!key) continue;
    out.push({
      key,
      label: /[A-F]/.test(ch) ? ch : KEY_DISPLAY[key],
      note: notePrefix ? `${notePrefix}: '${ch}' চাপো` : undefined,
    });
  }
  return out;
}

export function enterBaseNSteps(initialBase: BaseMode = 'DEC'): SimStep[] {
  const steps: SimStep[] = [
    { key: 'MODE', label: 'MODE', note: 'মোড মেনু খোলো' },
    { key: '4', label: '4 (BASE-N)', note: 'BASE-N মোডে প্রবেশ করো' },
  ];
  if (initialBase !== 'DEC') {
    steps.push(baseToKey(initialBase));
  }
  return steps;
}

export function enterCompSteps(): SimStep[] {
  return [
    { key: 'MODE', label: 'MODE', note: 'মোড মেনু খোলো' },
    { key: '1', label: '1 (COMP)', note: 'সাধারণ COMP মোডে আসো' },
  ];
}

export const BASE_NAME_BN: Record<BaseMode, string> = {
  DEC: 'ডেসিমাল (১০)',
  BIN: 'বাইনারি (২)',
  OCT: 'অক্টাল (৮)',
  HEX: 'হেক্সাডেসিমাল (১৬)',
};

export const BASE_RADIX: Record<BaseMode, number> = {
  DEC: 10,
  BIN: 2,
  OCT: 8,
  HEX: 16,
};
