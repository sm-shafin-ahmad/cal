export type CalcMode = 'COMP' | 'BASE-N';
export type BaseMode = 'DEC' | 'HEX' | 'BIN' | 'OCT';
export type MenuState = 'NONE' | 'MODE' | 'BASE_OPS' | 'BASE_PREFIX';

export type KeyId =
  | 'SHIFT'
  | 'ALPHA'
  | 'UP'
  | 'DOWN'
  | 'LEFT'
  | 'RIGHT'
  | 'MODE'
  | 'ON'
  | 'CALC'
  | 'INTG'
  | 'X_INV'
  | 'LOG2'
  | 'FRAC'
  | 'SQRT'
  | 'X2'
  | 'POW'
  | 'LOG'
  | 'LN'
  | 'NEG'
  | 'DMS'
  | 'HYP'
  | 'SIN'
  | 'COS'
  | 'TAN'
  | 'RCL'
  | 'ENG'
  | 'LPAREN'
  | 'RPAREN'
  | 'SD'
  | 'M_PLUS'
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | 'DOT'
  | 'EXP'
  | 'ANS'
  | 'EQ'
  | 'DEL'
  | 'AC'
  | 'MUL'
  | 'DIV'
  | 'ADD'
  | 'SUB'
  | 'COMMA'
  | 'VAR_X';

export interface HistoryEntry {
  expr: string;
  result: string;
  mode: CalcMode;
  base?: BaseMode;
}

export interface CalcState {
  mode: CalcMode;
  base: BaseMode;
  shift: boolean;
  alpha: boolean;
  menu: MenuState;
  expr: string;
  result: string;
  rawAns: number;
  hasResult: boolean;
  sdDecimal: boolean;
  lastFraction: { num: number; den: number } | null;
  error: 'Syntax ERROR' | 'Math ERROR' | null;
  statusNote: string | null;
  history: HistoryEntry[];
}

export function createInitialState(): CalcState {
  return {
    mode: 'COMP',
    base: 'DEC',
    shift: false,
    alpha: false,
    menu: 'NONE',
    expr: '',
    result: '0',
    rawAns: 0,
    hasResult: false,
    sdDecimal: true,
    lastFraction: null,
    error: null,
    statusNote: null,
    history: [],
  };
}

/** Format a 32-bit signed integer according to the active BASE-N radix, matching Casio fx-991ES Plus. */
export function formatBaseN(val: number, base: BaseMode): { ok: true; text: string } | { ok: false; error: 'Math ERROR' } {
  const int32 = val | 0;
  if (base === 'DEC') {
    return { ok: true, text: int32.toString(10) };
  }
  if (base === 'HEX') {
    return { ok: true, text: (int32 >>> 0).toString(16).toUpperCase().padStart(8, '0') };
  }
  if (base === 'OCT') {
    return { ok: true, text: (int32 >>> 0).toString(8).padStart(11, '0') };
  }
  // BIN is strictly 16-bit signed on Casio fx-991ES Plus: [-32768, 32767]
  if (int32 < -32768 || int32 > 32767) {
    return { ok: false, error: 'Math ERROR' };
  }
  return { ok: true, text: (int32 & 0xffff).toString(2).padStart(16, '0') };
}

/** Group a 16-bit binary string into 4-bit nibbles for easy student reading. */
export function groupNibbles(bin16: string): string {
  return bin16.replace(/(.{4})(?=.)/g, '$1 ');
}

/** Trim unnecessary leading zeros for human-friendly answer comparison while keeping signed awareness. */
export function compactBaseDisplay(formatted: string, base: BaseMode): string {
  if (base === 'DEC') return formatted;
  const trimmed = formatted.replace(/^0+(?=.)/, '');
  return trimmed;
}

// ============================================================================
// BASE-N Recursive Descent Parser & Evaluator (32-bit signed, 16-bit BIN)
// ============================================================================

type BaseToken =
  | { type: 'NUM'; value: number }
  | { type: 'ANS' }
  | { type: 'OP'; op: '+' | '-' | '*' | '/' | 'and' | 'or' | 'xor' | 'xnor' }
  | { type: 'FUNC'; fn: 'Not' | 'Neg' }
  | { type: 'LPAREN' }
  | { type: 'RPAREN' };

const VALID_DIGITS: Record<BaseMode, RegExp> = {
  BIN: /^[01]+$/,
  OCT: /^[0-7]+$/,
  DEC: /^[0-9]+$/,
  HEX: /^[0-9A-F]+$/,
};

function parseBaseLiteral(rawDigits: string, base: BaseMode, negated = false): number {
  const digits = rawDigits.toUpperCase();
  if (!VALID_DIGITS[base].test(digits)) {
    throw new Error('Syntax ERROR');
  }
  if (base === 'BIN') {
    if (digits.length > 16) throw new Error('Math ERROR');
    const u = parseInt(digits, 2);
    // 16-bit signed interpretation (matching fx-991ES Plus 16-bit BIN)
    const signed16 = (u << 16) >> 16;
    return negated ? (-signed16 | 0) : (signed16 | 0);
  }
  if (base === 'OCT') {
    const val = parseInt(digits, 8);
    if (!Number.isFinite(val) || val > 0o37777777777) throw new Error('Math ERROR');
    const int32 = val | 0;
    return negated ? (-int32 | 0) : int32;
  }
  if (base === 'HEX') {
    if (digits.length > 8) throw new Error('Math ERROR');
    const val = parseInt(digits, 16);
    const int32 = val | 0;
    return negated ? (-int32 | 0) : int32;
  }
  // DEC
  const val = Number(digits);
  if (!Number.isSafeInteger(val)) throw new Error('Math ERROR');
  if (negated) {
    if (val > 2147483648) throw new Error('Math ERROR');
    return val === 2147483648 ? -2147483648 : (-val | 0);
  }
  if (val > 2147483647) throw new Error('Math ERROR');
  return val | 0;
}

function tokenizeBaseN(expr: string, defaultBase: BaseMode): BaseToken[] {
  const tokens: BaseToken[] = [];
  let i = 0;
  const s = expr.replace(/\s+/g, '');

  while (i < s.length) {
    const ch = s[i];

    // Parentheses
    if (ch === '(') {
      tokens.push({ type: 'LPAREN' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN' });
      i++;
      continue;
    }

    // Operators
    if (ch === '+' || ch === '-' || ch === '×' || ch === '*' || ch === '÷' || ch === '/') {
      const opMap: Record<string, '+' | '-' | '*' | '/'> = {
        '+': '+',
        '-': '-',
        '×': '*',
        '*': '*',
        '÷': '/',
        '/': '/',
      };
      tokens.push({ type: 'OP', op: opMap[ch] });
      i++;
      continue;
    }

    // Multi-char keywords: Ans, Not(, Neg(, xnor, xor, and, or
    const rest = s.slice(i);
    if (rest.startsWith('Ans')) {
      tokens.push({ type: 'ANS' });
      i += 3;
      continue;
    }
    if (rest.startsWith('Not(')) {
      tokens.push({ type: 'FUNC', fn: 'Not' });
      tokens.push({ type: 'LPAREN' });
      i += 4;
      continue;
    }
    if (rest.startsWith('Neg(')) {
      tokens.push({ type: 'FUNC', fn: 'Neg' });
      tokens.push({ type: 'LPAREN' });
      i += 4;
      continue;
    }
    if (rest.startsWith('xnor')) {
      tokens.push({ type: 'OP', op: 'xnor' });
      i += 4;
      continue;
    }
    if (rest.startsWith('xor')) {
      tokens.push({ type: 'OP', op: 'xor' });
      i += 3;
      continue;
    }
    if (rest.startsWith('and')) {
      tokens.push({ type: 'OP', op: 'and' });
      i += 3;
      continue;
    }
    if (rest.startsWith('or')) {
      tokens.push({ type: 'OP', op: 'or' });
      i += 2;
      continue;
    }

    // Base prefixes: d, h, b, o followed by digits
    if (ch === 'd' || ch === 'h' || ch === 'b' || ch === 'o') {
      const prefixBase: Record<string, BaseMode> = {
        d: 'DEC',
        h: 'HEX',
        b: 'BIN',
        o: 'OCT',
      };
      const targetBase = prefixBase[ch];
      i++;
      const start = i;
      while (i < s.length && /[0-9A-F]/i.test(s[i])) {
        // Stop before lowercase keywords if any (actually digits & A-F are uppercase for hex)
        if (/[a-f]/.test(s[i])) break;
        i++;
      }
      if (i === start) throw new Error('Syntax ERROR');
      const val = parseBaseLiteral(s.slice(start, i), targetBase, false);
      tokens.push({ type: 'NUM', value: val });
      continue;
    }

    // Raw digits (or A-F in HEX)
    if (/[0-9A-F]/.test(ch)) {
      const start = i;
      while (i < s.length && /[0-9A-F]/.test(s[i])) {
        i++;
      }
      // Check if previous token was a unary minus right at start or after operator/lparen
      // We handle -2147483648 in parser or allow unary minus on literal if needed
      const raw = s.slice(start, i);
      // Special check for DEC 2147483648 preceded by unary '-'
      const lastTok = tokens[tokens.length - 1];
      if (
        defaultBase === 'DEC' &&
        raw === '2147483648' &&
        lastTok?.type === 'OP' &&
        lastTok.op === '-' &&
        (tokens.length === 1 || tokens[tokens.length - 2].type === 'OP' || tokens[tokens.length - 2].type === 'LPAREN')
      ) {
        tokens.pop();
        tokens.push({ type: 'NUM', value: -2147483648 });
      } else {
        const val = parseBaseLiteral(raw, defaultBase, false);
        tokens.push({ type: 'NUM', value: val });
      }
      continue;
    }

    throw new Error('Syntax ERROR');
  }

  return tokens;
}

export function evalBaseN(expr: string, defaultBase: BaseMode, ans: number): number {
  const tokens = tokenizeBaseN(expr, defaultBase);
  if (tokens.length === 0) throw new Error('Syntax ERROR');

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  // Precedence (lowest to highest):
  // or -> xor / xnor -> and -> + / - -> * / / -> unary -> primary
  function parseOr(): number {
    let left = parseXor();
    while (peek()?.type === 'OP' && (peek() as { type: 'OP'; op: string }).op === 'or') {
      consume();
      left = (left | parseXor()) | 0;
    }
    return left;
  }

  function parseXor(): number {
    let left = parseAnd();
    while (
      peek()?.type === 'OP' &&
      ((peek() as { type: 'OP'; op: string }).op === 'xor' || (peek() as { type: 'OP'; op: string }).op === 'xnor')
    ) {
      const op = (consume() as { type: 'OP'; op: 'xor' | 'xnor' }).op;
      const right = parseAnd();
      left = op === 'xor' ? (left ^ right) | 0 : ~(left ^ right) | 0;
    }
    return left;
  }

  function parseAnd(): number {
    let left = parseAddSub();
    while (peek()?.type === 'OP' && (peek() as { type: 'OP'; op: string }).op === 'and') {
      consume();
      left = (left & parseAddSub()) | 0;
    }
    return left;
  }

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (
      peek()?.type === 'OP' &&
      ((peek() as { type: 'OP'; op: string }).op === '+' || (peek() as { type: 'OP'; op: string }).op === '-')
    ) {
      const op = (consume() as { type: 'OP'; op: '+' | '-' }).op;
      const right = parseMulDiv();
      left = op === '+' ? (left + right) | 0 : (left - right) | 0;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (
      peek()?.type === 'OP' &&
      ((peek() as { type: 'OP'; op: string }).op === '*' || (peek() as { type: 'OP'; op: string }).op === '/')
    ) {
      const op = (consume() as { type: 'OP'; op: '*' | '/' }).op;
      const right = parseUnary();
      if (op === '*') {
        left = Math.imul(left, right);
      } else {
        if (right === 0) throw new Error('Math ERROR');
        left = Math.trunc(left / right) | 0;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.type === 'OP' && (t.op === '-' || t.op === '+')) {
      consume();
      const val = parseUnary();
      return t.op === '-' ? (-val | 0) : val;
    }
    if (t?.type === 'FUNC') {
      const fn = t.fn;
      consume();
      if (peek()?.type !== 'LPAREN') throw new Error('Syntax ERROR');
      consume();
      const inner = parseOr();
      if (peek()?.type !== 'RPAREN') throw new Error('Syntax ERROR');
      consume();
      return fn === 'Not' ? (~inner | 0) : (-inner | 0);
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Syntax ERROR');
    if (t.type === 'NUM') {
      consume();
      return t.value;
    }
    if (t.type === 'ANS') {
      consume();
      return ans | 0;
    }
    if (t.type === 'LPAREN') {
      consume();
      const val = parseOr();
      if (peek()?.type !== 'RPAREN') throw new Error('Syntax ERROR');
      consume();
      return val;
    }
    throw new Error('Syntax ERROR');
  }

  const res = parseOr();
  if (pos < tokens.length) throw new Error('Syntax ERROR');
  return res | 0;
}

// ============================================================================
// COMP Mode Parser & Evaluator (Standard Scientific Math)
// ============================================================================

type CompToken =
  | { type: 'NUM'; value: number }
  | { type: 'ANS' }
  | { type: 'VAR_X' }
  | { type: 'CONST'; name: 'pi' | 'e' }
  | { type: 'OP'; op: '+' | '-' | '*' | '/' | '^' }
  | { type: 'FACT' }
  | { type: 'FUNC'; name: 'sqrt' | 'cbrt' | 'log' | 'ln' | 'sin' | 'cos' | 'tan' | 'logbase' | 'sum' }
  | { type: 'LPAREN' }
  | { type: 'RPAREN' }
  | { type: 'COMMA' };

function tokenizeComp(expr: string): CompToken[] {
  const s = expr.replace(/\s+/g, '');
  const tokens: CompToken[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (ch === '(') {
      tokens.push({ type: 'LPAREN' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA' });
      i++;
      continue;
    }
    if (ch === '!') {
      tokens.push({ type: 'FACT' });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '×' || ch === '*' || ch === '÷' || ch === '/' || ch === '^') {
      const opMap: Record<string, '+' | '-' | '*' | '/' | '^'> = {
        '+': '+',
        '-': '-',
        '×': '*',
        '*': '*',
        '÷': '/',
        '/': '/',
        '^': '^',
      };
      tokens.push({ type: 'OP', op: opMap[ch] });
      i++;
      continue;
    }
    if (ch === 'π') {
      tokens.push({ type: 'CONST', name: 'pi' });
      i++;
      continue;
    }
    if (ch === 'X') {
      tokens.push({ type: 'VAR_X' });
      i++;
      continue;
    }
    if (ch === '√') {
      tokens.push({ type: 'FUNC', name: 'sqrt' });
      if (s[i + 1] === '(') {
        tokens.push({ type: 'LPAREN' });
        i += 2;
      } else {
        i++;
      }
      continue;
    }
    if (ch === '∛') {
      tokens.push({ type: 'FUNC', name: 'cbrt' });
      if (s[i + 1] === '(') {
        tokens.push({ type: 'LPAREN' });
        i += 2;
      } else {
        i++;
      }
      continue;
    }
    if (ch === 'Σ') {
      tokens.push({ type: 'FUNC', name: 'sum' });
      if (s[i + 1] === '(') {
        tokens.push({ type: 'LPAREN' });
        i += 2;
      } else {
        throw new Error('Syntax ERROR');
      }
      continue;
    }

    const rest = s.slice(i);
    if (rest.startsWith('Ans')) {
      tokens.push({ type: 'ANS' });
      i += 3;
      continue;
    }
    if (rest.startsWith('×10^')) {
      tokens.push({ type: 'OP', op: '*' });
      tokens.push({ type: 'NUM', value: 10 });
      tokens.push({ type: 'OP', op: '^' });
      i += 4;
      continue;
    }
    const funcNames = ['logbase(', 'sqrt(', 'cbrt(', 'log(', 'ln(', 'sin(', 'cos(', 'tan('] as const;
    let matchedFunc = false;
    for (const fn of funcNames) {
      if (rest.startsWith(fn)) {
        const name = fn.slice(0, -1) as 'logbase' | 'sqrt' | 'cbrt' | 'log' | 'ln' | 'sin' | 'cos' | 'tan';
        tokens.push({ type: 'FUNC', name });
        tokens.push({ type: 'LPAREN' });
        i += fn.length;
        matchedFunc = true;
        break;
      }
    }
    if (matchedFunc) continue;

    if (ch === 'e') {
      tokens.push({ type: 'CONST', name: 'e' });
      i++;
      continue;
    }

    // Number literal (integer or decimal)
    if (/[0-9.]/.test(ch)) {
      const start = i;
      let dots = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dots++;
        if (dots > 1) throw new Error('Syntax ERROR');
        i++;
      }
      const numStr = s.slice(start, i);
      if (numStr === '.') throw new Error('Syntax ERROR');
      tokens.push({ type: 'NUM', value: Number(numStr) });
      continue;
    }

    throw new Error('Syntax ERROR');
  }

  // Insert implicit multiplication where appropriate: e.g. 2(3), )2, 2Ans, 2X, Ans(, )(
  const expanded: CompToken[] = [];
  const isValueEnd = (t: CompToken) =>
    t.type === 'NUM' || t.type === 'ANS' || t.type === 'VAR_X' || t.type === 'CONST' || t.type === 'RPAREN' || t.type === 'FACT';
  const isValueStart = (t: CompToken) =>
    t.type === 'NUM' || t.type === 'ANS' || t.type === 'VAR_X' || t.type === 'CONST' || t.type === 'LPAREN' || t.type === 'FUNC';

  for (const t of tokens) {
    if (expanded.length > 0 && isValueEnd(expanded[expanded.length - 1]) && isValueStart(t)) {
      expanded.push({ type: 'OP', op: '*' });
    }
    expanded.push(t);
  }
  return expanded;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Math ERROR');
  let res = 1;
  for (let k = 2; k <= n; k++) res *= k;
  return res;
}

export function evalComp(expr: string, ans: number, varX = 0): number {
  const tokens = tokenizeComp(expr);
  if (tokens.length === 0) throw new Error('Syntax ERROR');

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function evalWithX(startIdx: number, endIdx: number, xVal: number): number {
    const subTokens = tokens.slice(startIdx, endIdx);
    return evalCompTokens(subTokens, ans, xVal);
  }

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (peek()?.type === 'OP' && ((peek() as { type: 'OP'; op: string }).op === '+' || (peek() as { type: 'OP'; op: string }).op === '-')) {
      const op = (consume() as { type: 'OP'; op: '+' | '-' }).op;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (peek()?.type === 'OP' && ((peek() as { type: 'OP'; op: string }).op === '*' || (peek() as { type: 'OP'; op: string }).op === '/')) {
      const op = (consume() as { type: 'OP'; op: '*' | '/' }).op;
      const right = parseUnary();
      if (op === '/') {
        if (right === 0) throw new Error('Math ERROR');
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.type === 'OP' && (t.op === '-' || t.op === '+')) {
      consume();
      const val = parseUnary();
      return t.op === '-' ? -val : val;
    }
    return parsePow();
  }

  function parsePow(): number {
    let base = parsePostfix();
    if (peek()?.type === 'OP' && (peek() as { type: 'OP'; op: string }).op === '^') {
      consume();
      const exp = parseUnary();
      base = Math.pow(base, exp);
      if (!Number.isFinite(base)) throw new Error('Math ERROR');
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'FACT') {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Syntax ERROR');
    if (t.type === 'NUM') {
      consume();
      return t.value;
    }
    if (t.type === 'ANS') {
      consume();
      return ans;
    }
    if (t.type === 'VAR_X') {
      consume();
      return varX;
    }
    if (t.type === 'CONST') {
      consume();
      return t.name === 'pi' ? Math.PI : Math.E;
    }
    if (t.type === 'LPAREN') {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== 'RPAREN') throw new Error('Syntax ERROR');
      consume();
      return val;
    }
    if (t.type === 'FUNC') {
      const fn = t.name;
      consume();
      if (fn === 'sum') {
        if (peek()?.type !== 'LPAREN') throw new Error('Syntax ERROR');
        consume();
        // Capture body tokens until first top-level comma
        let depth = 0;
        const bodyStart = pos;
        let comma1 = -1;
        let comma2 = -1;
        while (pos < tokens.length) {
          const cur = tokens[pos];
          if (cur.type === 'LPAREN') depth++;
          else if (cur.type === 'RPAREN') {
            if (depth === 0) break;
            depth--;
          } else if (cur.type === 'COMMA' && depth === 0) {
            if (comma1 === -1) comma1 = pos;
            else if (comma2 === -1) comma2 = pos;
            else throw new Error('Syntax ERROR');
          }
          pos++;
        }
        if (comma1 === -1 || comma2 === -1 || peek()?.type !== 'RPAREN') {
          throw new Error('Syntax ERROR');
        }
        const bodyEnd = comma1;
        const startExprEnd = comma2;
        const endExprEnd = pos;
        consume(); // ')'
        const startVal = Math.round(evalWithX(comma1 + 1, startExprEnd, varX));
        const endVal = Math.round(evalWithX(comma2 + 1, endExprEnd, varX));
        if (endVal - startVal > 10000) throw new Error('Math ERROR');
        let acc = 0;
        for (let k = startVal; k <= endVal; k++) {
          acc += evalWithX(bodyStart, bodyEnd, k);
        }
        return acc;
      }

      if (fn === 'logbase') {
        if (peek()?.type !== 'LPAREN') throw new Error('Syntax ERROR');
        consume();
        const base = parseAddSub();
        if (peek()?.type !== 'COMMA') throw new Error('Syntax ERROR');
        consume();
        const arg = parseAddSub();
        if (peek()?.type !== 'RPAREN') throw new Error('Syntax ERROR');
        consume();
        if (base <= 0 || base === 1 || arg <= 0) throw new Error('Math ERROR');
        return Math.log(arg) / Math.log(base);
      }

      // Single-arg functions (with optional parens for √)
      let arg: number;
      if (peek()?.type === 'LPAREN') {
        consume();
        arg = parseAddSub();
        if (peek()?.type !== 'RPAREN') throw new Error('Syntax ERROR');
        consume();
      } else {
        arg = parseUnary();
      }
      if (fn === 'sqrt') {
        if (arg < 0) throw new Error('Math ERROR');
        return Math.sqrt(arg);
      }
      if (fn === 'cbrt') return Math.cbrt(arg);
      if (fn === 'log') {
        if (arg <= 0) throw new Error('Math ERROR');
        return Math.log10(arg);
      }
      if (fn === 'ln') {
        if (arg <= 0) throw new Error('Math ERROR');
        return Math.log(arg);
      }
      if (fn === 'sin') return Math.sin((arg * Math.PI) / 180);
      if (fn === 'cos') return Math.cos((arg * Math.PI) / 180);
      if (fn === 'tan') return Math.tan((arg * Math.PI) / 180);
    }
    throw new Error('Syntax ERROR');
  }

  const res = parseAddSub();
  if (pos < tokens.length) throw new Error('Syntax ERROR');
  if (!Number.isFinite(res)) throw new Error('Math ERROR');
  return res;
}

function evalCompTokens(subTokens: CompToken[], ans: number, varX: number): number {
  if (subTokens.length === 0) throw new Error('Syntax ERROR');
  let pos = 0;
  const peek = () => subTokens[pos];
  const consume = () => subTokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (peek()?.type === 'OP' && ((peek() as { type: 'OP'; op: string }).op === '+' || (peek() as { type: 'OP'; op: string }).op === '-')) {
      const op = (consume() as { type: 'OP'; op: '+' | '-' }).op;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (peek()?.type === 'OP' && ((peek() as { type: 'OP'; op: string }).op === '*' || (peek() as { type: 'OP'; op: string }).op === '/')) {
      const op = (consume() as { type: 'OP'; op: '*' | '/' }).op;
      const right = parseUnary();
      if (op === '/') {
        if (right === 0) throw new Error('Math ERROR');
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.type === 'OP' && (t.op === '-' || t.op === '+')) {
      consume();
      const val = parseUnary();
      return t.op === '-' ? -val : val;
    }
    return parsePow();
  }

  function parsePow(): number {
    let base = parsePostfix();
    if (peek()?.type === 'OP' && (peek() as { type: 'OP'; op: string }).op === '^') {
      consume();
      base = Math.pow(base, parseUnary());
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'FACT') {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Syntax ERROR');
    if (t.type === 'NUM') {
      consume();
      return t.value;
    }
    if (t.type === 'ANS') {
      consume();
      return ans;
    }
    if (t.type === 'VAR_X') {
      consume();
      return varX;
    }
    if (t.type === 'CONST') {
      consume();
      return t.name === 'pi' ? Math.PI : Math.E;
    }
    if (t.type === 'LPAREN') {
      consume();
      const v = parseAddSub();
      if (peek()?.type !== 'RPAREN') throw new Error('Syntax ERROR');
      consume();
      return v;
    }
    if (t.type === 'FUNC') {
      const fn = t.name;
      consume();
      if (peek()?.type === 'LPAREN') {
        consume();
        if (fn === 'logbase') {
          const b = parseAddSub();
          consume();
          const a = parseAddSub();
          consume();
          return Math.log(a) / Math.log(b);
        }
        const a = parseAddSub();
        consume();
        if (fn === 'sqrt') return Math.sqrt(a);
        if (fn === 'cbrt') return Math.cbrt(a);
        if (fn === 'log') return Math.log10(a);
        if (fn === 'ln') return Math.log(a);
      }
    }
    throw new Error('Syntax ERROR');
  }

  const out = parseAddSub();
  if (pos < subTokens.length) throw new Error('Syntax ERROR');
  return out;
}

function toFraction(value: number, maxDen = 10000): { num: number; den: number } | null {
  if (!Number.isFinite(value)) return null;
  if (Math.abs(value - Math.round(value)) < 1e-11) return null;
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  let bestNum = 1;
  let bestDen = 1;
  let bestErr = Math.abs(abs - 1);
  // Continued fraction approximation
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = abs;
  for (let iter = 0; iter < 30; iter++) {
    const a = Math.floor(b);
    const auxH = a * h1 + h2;
    const auxK = a * k1 + k2;
    if (auxK > maxDen) break;
    h2 = h1;
    h1 = auxH;
    k2 = k1;
    k1 = auxK;
    const err = Math.abs(abs - h1 / k1);
    if (err < bestErr) {
      bestErr = err;
      bestNum = h1;
      bestDen = k1;
    }
    if (err < 1e-12) break;
    const frac = b - a;
    if (frac < 1e-12) break;
    b = 1 / frac;
  }
  if (bestErr < 1e-9 && bestDen > 1) {
    return { num: sign * bestNum, den: bestDen };
  }
  return null;
}

export function formatCompNumber(val: number): string {
  if (!Number.isFinite(val)) return 'Math ERROR';
  if (Math.abs(val) < 1e-12) return '0';
  const roundedInt = Math.round(val);
  if (Math.abs(val - roundedInt) < 1e-11 && Math.abs(roundedInt) < 1e10) {
    return String(roundedInt);
  }
  const fixed = Number(val.toPrecision(10));
  return String(fixed);
}

// ============================================================================
// Key Press Reducer (Matches Real Casio fx-991ES Plus Workflow)
// ============================================================================

function appendToken(state: CalcState, token: string, resetIfResult = true): CalcState {
  if (state.hasResult && resetIfResult) {
    return {
      ...state,
      expr: token,
      hasResult: false,
      result: '0',
      lastFraction: null,
      error: null,
      statusNote: null,
    };
  }
  return {
    ...state,
    expr: state.expr + token,
    hasResult: false,
    error: null,
    statusNote: null,
  };
}

function appendOperator(state: CalcState, op: string): CalcState {
  if (state.hasResult) {
    return {
      ...state,
      expr: 'Ans' + op,
      hasResult: false,
      error: null,
      statusNote: null,
    };
  }
  const nextExpr = state.expr === '' ? 'Ans' + op : state.expr + op;
  return { ...state, expr: nextExpr, hasResult: false, error: null, statusNote: null };
}

export function pressKey(prev: CalcState, key: KeyId): CalcState {
  // ON / AC always clears errors and returns clean entry in current mode/base
  if (key === 'ON' || key === 'AC') {
    return {
      ...prev,
      shift: false,
      alpha: false,
      menu: 'NONE',
      expr: '',
      result: '0',
      hasResult: false,
      error: null,
      statusNote: null,
    };
  }

  // If error screen is active, only AC/ON (handled above) or LEFT/RIGHT/DEL clears error
  if (prev.error) {
    if (key === 'DEL' || key === 'LEFT' || key === 'RIGHT') {
      return { ...prev, error: null, hasResult: false, shift: false, alpha: false };
    }
    return prev;
  }

  // Handle SHIFT and ALPHA modifiers
  if (key === 'SHIFT') {
    return { ...prev, shift: !prev.shift, alpha: false };
  }
  if (key === 'ALPHA') {
    return { ...prev, alpha: !prev.alpha, shift: false };
  }

  // Handle MODE menu
  if (key === 'MODE') {
    return {
      ...prev,
      shift: false,
      alpha: false,
      menu: prev.menu === 'MODE' ? 'NONE' : 'MODE',
      statusNote: null,
    };
  }

  // Inside MODE menu
  if (prev.menu === 'MODE') {
    if (key === '1') {
      return {
        ...prev,
        mode: 'COMP',
        menu: 'NONE',
        expr: '',
        result: formatCompNumber(prev.rawAns),
        hasResult: false,
        statusNote: 'COMP Mode (নরমাল ক্যালকুলেশন)',
      };
    }
    if (key === '4') {
      const intVal = Math.trunc(prev.rawAns) | 0;
      return {
        ...prev,
        mode: 'BASE-N',
        base: 'DEC',
        menu: 'NONE',
        expr: '',
        result: String(intVal),
        rawAns: intVal,
        hasResult: false,
        statusNote: 'BASE-N Mode (DEC সক্রিয়)',
      };
    }
    if (['2', '3', '5', '6', '7', '8'].includes(key)) {
      return {
        ...prev,
        menu: 'NONE',
        statusNote: 'ICT হ্যাকস-এর জন্য MODE 1 (COMP) বা MODE 4 (BASE-N) ব্যবহার করুন',
      };
    }
  }

  // Inside BASE-N menus (SHIFT + 3)
  if (prev.menu === 'BASE_OPS') {
    if (key === 'DOWN' || key === 'UP') {
      return { ...prev, menu: 'BASE_PREFIX' };
    }
    const opMap: Partial<Record<KeyId, string>> = {
      '1': ' and ',
      '2': ' or ',
      '3': ' xor ',
      '4': ' xnor ',
      '5': 'Not(',
      '6': 'Neg(',
    };
    const token = opMap[key];
    if (token) {
      const next = { ...prev, menu: 'NONE' as MenuState };
      if (key === '5' || key === '6') {
        return appendToken(next, token, true);
      }
      return appendOperator(next, token);
    }
    return prev;
  }

  if (prev.menu === 'BASE_PREFIX') {
    if (key === 'UP' || key === 'DOWN') {
      return { ...prev, menu: 'BASE_OPS' };
    }
    const prefixMap: Partial<Record<KeyId, string>> = {
      '1': 'd',
      '2': 'h',
      '3': 'b',
      '4': 'o',
    };
    const prefix = prefixMap[key];
    if (prefix) {
      return appendToken({ ...prev, menu: 'NONE' }, prefix, true);
    }
    return prev;
  }

  // Clear shift/alpha flags as we execute the key
  const wasShift = prev.shift;
  const wasAlpha = prev.alpha;
  const state: CalcState = { ...prev, shift: false, alpha: false };

  // DEL
  if (key === 'DEL') {
    if (state.hasResult) return state;
    // Remove multi-char tokens cleanly
    const multiTokens = ['Not(', 'Neg(', ' and ', ' xnor ', ' xor ', ' or ', 'Ans', 'logbase(', '×10^', 'sqrt(', 'cbrt(', 'log(', 'ln(', 'sin(', 'cos(', 'tan(', 'Σ('];
    for (const mt of multiTokens) {
      if (state.expr.endsWith(mt)) {
        return { ...state, expr: state.expr.slice(0, -mt.length) };
      }
    }
    return { ...state, expr: state.expr.slice(0, -1) };
  }

  // ==========================================================================
  // BASE-N Mode Key Handling
  // ==========================================================================
  if (state.mode === 'BASE-N') {
    // SHIFT + 3 -> Open BASE menu!
    if (wasShift && key === '3') {
      return { ...state, menu: 'BASE_OPS' };
    }

    // Direct Base Switching Keys: DEC (X2), HEX (POW), BIN (LOG), OCT (LN)
    // (Also allow SHIFT + those keys just in case user holds SHIFT by habit)
    const baseKeyMap: Partial<Record<KeyId, BaseMode>> = {
      X2: 'DEC',
      POW: 'HEX',
      LOG: 'BIN',
      LN: 'OCT',
    };
    const nextBase = baseKeyMap[key];
    if (nextBase) {
      if (state.hasResult || state.expr === '') {
        const formatted = formatBaseN(state.rawAns, nextBase);
        if (!formatted.ok) {
          return {
            ...state,
            base: nextBase,
            error: formatted.error,
            statusNote: '16-bit BIN রেঞ্জ (-32768 থেকে 32767) অতিক্রম করেছে',
          };
        }
        return {
          ...state,
          base: nextBase,
          result: formatted.text,
          hasResult: true,
          statusNote: `${nextBase}-এ রূপান্তরিত`,
        };
      }
      // If user is mid-expression, pressing base key switches current mode
      return { ...state, base: nextBase, statusNote: `${nextBase} মোড সক্রিয়` };
    }

    // Hex letters A-F on (-), °'", hyp, sin, cos, tan
    const hexKeyMap: Partial<Record<KeyId, string>> = {
      NEG: 'A',
      DMS: 'B',
      HYP: 'C',
      SIN: 'D',
      COS: 'E',
      TAN: 'F',
    };
    if (hexKeyMap[key]) {
      // In DEC/OCT/BIN without 'h' prefix, pressing NEG without ALPHA acts as unary minus '-'
      if (key === 'NEG' && !wasAlpha && state.base !== 'HEX' && !/h[0-9A-F]*$/i.test(state.expr)) {
        return appendToken(state, '-', true);
      }
      return appendToken(state, hexKeyMap[key]!, true);
    }

    // Digits 0-9
    if (/^[0-9]$/.test(key)) {
      return appendToken(state, key, true);
    }

    // Operators
    if (key === 'ADD') return appendOperator(state, '+');
    if (key === 'SUB') return appendOperator(state, '-');
    if (key === 'MUL') return appendOperator(state, '×');
    if (key === 'DIV') return appendOperator(state, '÷');
    if (key === 'LPAREN') return appendToken(state, '(', true);
    if (key === 'RPAREN') return appendToken(state, ')', true);
    if (key === 'ANS') return appendToken(state, 'Ans', true);

    // Decimal dot is ignored in BASE-N mode just like real Casio fx-991ES Plus!
    if (key === 'DOT') {
      return { ...state, statusNote: 'BASE-N মোডে দশমিক (.) দেওয়া যায় না' };
    }

    if (key === 'EQ') {
      const targetExpr = state.expr === '' ? 'Ans' : state.expr;
      try {
        const val = evalBaseN(targetExpr, state.base, state.rawAns);
        const formatted = formatBaseN(val, state.base);
        if (!formatted.ok) {
          return { ...state, error: formatted.error };
        }
        return {
          ...state,
          expr: targetExpr,
          result: formatted.text,
          rawAns: val,
          hasResult: true,
          history: [
            { expr: targetExpr, result: formatted.text, mode: 'BASE-N', base: state.base },
            ...state.history.slice(0, 14),
          ],
        };
      } catch (e) {
        const msg = e instanceof Error && e.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR';
        return { ...state, error: msg };
      }
    }

    return state;
  }

  // ==========================================================================
  // COMP Mode Key Handling
  // ==========================================================================
  if (key === 'SD') {
    if (state.hasResult && state.lastFraction) {
      const nextDecimal = !state.sdDecimal;
      return {
        ...state,
        sdDecimal: nextDecimal,
        result: nextDecimal
          ? formatCompNumber(state.rawAns)
          : `${state.lastFraction.num}/${state.lastFraction.den}`,
      };
    }
    return state;
  }

  if (/^[0-9]$/.test(key)) return appendToken(state, key, true);
  if (key === 'DOT') return appendToken(state, '.', true);
  if (key === 'EXP') return appendToken(state, '×10^', false);
  if (key === 'ANS') return appendToken(state, 'Ans', true);
  if (key === 'COMMA' || (wasShift && key === 'RPAREN')) return appendToken(state, ',', false);
  if (key === 'VAR_X' || (wasAlpha && key === 'RPAREN')) return appendToken(state, 'X', true);
  if (key === 'LPAREN') return appendToken(state, '(', true);
  if (key === 'RPAREN') return appendToken(state, ')', false);
  if (key === 'NEG') return appendToken(state, '-', true);
  if (key === 'ADD') return appendOperator(state, '+');
  if (key === 'SUB') return appendOperator(state, '-');
  if (key === 'MUL') return appendOperator(state, '×');
  if (key === 'DIV') return appendOperator(state, '÷');
  if (key === 'FRAC') return appendOperator(state, '÷');

  if (key === 'X_INV') {
    return wasShift ? appendToken(state, '!', false) : appendToken(state, '^(-1)', false);
  }
  if (key === 'SQRT') {
    return wasShift ? appendToken(state, 'cbrt(', true) : appendToken(state, 'sqrt(', true);
  }
  if (key === 'X2') {
    return wasShift ? appendToken(state, '^3', false) : appendToken(state, '^2', false);
  }
  if (key === 'POW') {
    return appendToken(state, '^', false);
  }
  if (key === 'LOG') {
    return wasShift ? appendToken(state, '10^', true) : appendToken(state, 'log(', true);
  }
  if (key === 'LN') {
    return wasShift ? appendToken(state, 'e^', true) : appendToken(state, 'ln(', true);
  }
  if (key === 'LOG2') {
    return wasShift ? appendToken(state, 'Σ(', true) : appendToken(state, 'logbase(', true);
  }
  if (key === 'SIN') return appendToken(state, 'sin(', true);
  if (key === 'COS') return appendToken(state, 'cos(', true);
  if (key === 'TAN') return appendToken(state, 'tan(', true);

  if (key === 'EQ') {
    const targetExpr = state.expr === '' ? 'Ans' : state.expr;
    try {
      const val = evalComp(targetExpr, state.rawAns);
      const frac = toFraction(val);
      const formatted = formatCompNumber(val);
      return {
        ...state,
        expr: targetExpr,
        result: formatted,
        rawAns: val,
        hasResult: true,
        sdDecimal: true,
        lastFraction: frac,
        history: [{ expr: targetExpr, result: formatted, mode: 'COMP' }, ...state.history.slice(0, 14)],
      };
    } catch (e) {
      const msg = e instanceof Error && e.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR';
      return { ...state, error: msg };
    }
  }

  return state;
}

export function runSequence(keys: KeyId[], initial?: CalcState): CalcState {
  let state = initial ?? createInitialState();
  for (const k of keys) {
    state = pressKey(state, k);
  }
  return state;
}
