import React from 'react';
import {
  type CalcState,
  compactBaseDisplay,
  formatBaseN,
  groupNibbles,
  type KeyId,
} from '../engine/casioEngine';

interface CasioCalculatorProps {
  state: CalcState;
  onKey: (key: KeyId) => void;
  highlightedKey?: KeyId | null;
  lastPressedKey?: KeyId | null;
  theme?: 'dark' | 'light';
}

interface SciKeyDef {
  id: KeyId;
  main: string;
  shift?: string;
  alpha?: string;
  baseLabel?: string;
}

export const CasioCalculator: React.FC<CasioCalculatorProps> = React.memo(({
  state,
  onKey,
  highlightedKey,
  lastPressedKey,
  theme = 'dark',
}) => {
  const isBaseN = state.mode === 'BASE-N';
  const isLight = theme === 'light';

  const renderBtnClass = (id: KeyId, variant: 'dark' | 'num' | 'op' | 'accent' | 'ctrl' = 'dark') => {
    const isHl = highlightedKey === id;
    const isLast = lastPressedKey === id;
    const base =
      variant === 'num'
        ? isLight
          ? 'bg-gradient-to-b from-[#ffffff] to-[#efe3d4] text-[#24140d] shadow-[0_2px_0_#bca185] hover:from-[#ffffff] hover:to-[#f7eee2]'
          : 'bg-gradient-to-b from-[#f6ebe0] to-[#e2ceb9] text-[#23140d] shadow-[0_2px_0_#7d5a3f] hover:from-[#fff8f0] hover:to-[#eedbc7]'
        : variant === 'accent'
        ? 'bg-gradient-to-b from-[#e08b36] to-[#be681d] text-[#1a0d05] shadow-[0_2px_0_#7d3e0d] hover:from-[#f09e48] hover:to-[#cf7526]'
        : variant === 'op'
        ? isLight
          ? 'bg-gradient-to-b from-[#e9d8c5] to-[#d6be9f] text-[#24140d] shadow-[0_2px_0_#a58464] hover:from-[#f2e4d5] hover:to-[#e0cbb0]'
          : 'bg-gradient-to-b from-[#dcc4ac] to-[#c4a587] text-[#21120b] shadow-[0_2px_0_#593d28] hover:from-[#ead5c0] hover:to-[#d2b598]'
        : variant === 'ctrl'
        ? 'bg-gradient-to-b from-[#644230] to-[#492d20] text-[#fdf6ee] shadow-[0_2px_0_#24130b] hover:from-[#744e39] hover:to-[#563626]'
        : 'bg-gradient-to-b from-[#452c20] to-[#2e1c13] text-[#f9eee3] shadow-[0_2px_0_#160b06] hover:from-[#543627] hover:to-[#3b251a]';

    return `relative select-none rounded-lg text-center transition-all duration-150 active:translate-y-[2px] active:scale-[0.95] cursor-pointer ${base} ${
      isHl
        ? 'key-highlight ring-2 ring-amber-400'
        : isLast
        ? 'ring-2 ring-amber-400/80 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
        : ''
    }`;
  };

  const shiftTextCls = isLight ? 'text-[#a14f08]' : 'text-amber-300';
  const alphaTextCls = isLight ? 'text-[#9f1239]' : 'text-rose-300';
  const baseTextCls = isLight
    ? isBaseN
      ? 'text-[#0f52ba] font-bold'
      : 'text-[#1d4ed8]/85'
    : isBaseN
    ? 'text-amber-200 font-bold'
    : 'text-amber-300/75';

  const renderSciKey = (k: SciKeyDef) => (
    <div key={k.id} className="flex flex-col items-center">
      <div className="flex w-full justify-between px-0.5 text-[9px] leading-none font-semibold h-3 items-end mb-0.5">
        <span className={`${shiftTextCls} truncate`}>{k.shift ?? ''}</span>
        {k.baseLabel ? (
          <span className={`${baseTextCls} truncate`}>{k.baseLabel}</span>
        ) : (
          <span className={`${alphaTextCls} truncate`}>{k.alpha ?? ''}</span>
        )}
      </div>
      <button
        type="button"
        onClick={() => onKey(k.id)}
        data-testid={`calc-key-${k.id}`}
        className={`${renderBtnClass(k.id, 'dark')} w-full h-7 text-[11px] font-semibold tracking-tight flex items-center justify-center`}
      >
        {k.main}
      </button>
    </div>
  );

  const row2Keys: SciKeyDef[] = [
    { id: 'FRAC', main: 'a/b', shift: 'a b/c' },
    { id: 'SQRT', main: '√■', shift: '∛■' },
    { id: 'X2', main: 'x²', shift: 'x³', baseLabel: 'DEC' },
    { id: 'POW', main: 'x^■', shift: 'ˣ√', baseLabel: 'HEX' },
    { id: 'LOG', main: 'log', shift: '10^■', baseLabel: 'BIN' },
    { id: 'LN', main: 'ln', shift: 'e^■', baseLabel: 'OCT' },
  ];

  const row3Keys: SciKeyDef[] = [
    { id: 'NEG', main: '(-)', alpha: 'A' },
    { id: 'DMS', main: '°\'"', shift: 'FACT', alpha: 'B' },
    { id: 'HYP', main: 'hyp', alpha: 'C' },
    { id: 'SIN', main: 'sin', shift: 'sin⁻¹', alpha: 'D' },
    { id: 'COS', main: 'cos', shift: 'cos⁻¹', alpha: 'E' },
    { id: 'TAN', main: 'tan', shift: 'tan⁻¹', alpha: 'F' },
  ];

  const row4Keys: SciKeyDef[] = [
    { id: 'RCL', main: 'RCL', shift: 'STO' },
    { id: 'ENG', main: 'ENG', shift: '←' },
    { id: 'LPAREN', main: '(', shift: '%' },
    { id: 'RPAREN', main: ')', shift: ',', alpha: 'X' },
    { id: 'SD', main: 'S⇔D' },
    { id: 'M_PLUS', main: 'M+', shift: 'M-', alpha: 'M' },
  ];

  const int32 = Math.trunc(state.rawAns) | 0;
  const decView = formatBaseN(int32, 'DEC');
  const hexView = formatBaseN(int32, 'HEX');
  const octView = formatBaseN(int32, 'OCT');
  const binView = formatBaseN(int32, 'BIN');

  const displayOutput =
    isBaseN && state.base === 'BIN' && state.hasResult ? groupNibbles(state.result) : state.result;

  return (
    <div className="w-full max-w-[355px] mx-auto animate-card-enter">
      <div className="casio-body rounded-[26px] p-3.5 transition-all duration-300">
        {/* Top Brand + Solar Panel */}
        <div className="flex items-start justify-between px-1 mb-2.5">
          <div>
            <div className={`text-[15px] font-bold tracking-wider leading-none ${isLight ? 'text-[#24140d]' : 'text-[#fdf6ee]'}`}>
              CASIO
            </div>
            <div className={`text-[11px] font-semibold italic mt-0.5 ${isLight ? 'text-[#543726]' : 'text-[#e8cbb1]'}`}>
              fx-991ES PLUS
            </div>
            <div className={`text-[9px] font-medium tracking-wide ${isLight ? 'text-[#a14f08]' : 'text-amber-300/90'}`}>
              NATURAL-V.P.A.M.
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className="w-24 h-7 rounded-md bg-gradient-to-b from-[#2b1710] to-[#1a0d08] grid grid-cols-4 gap-px p-0.5 shadow-inner">
              <div className="bg-[#46291d]/90 rounded-[1px]" />
              <div className="bg-[#46291d]/90 rounded-[1px]" />
              <div className="bg-[#46291d]/90 rounded-[1px]" />
              <div className="bg-[#46291d]/90 rounded-[1px]" />
            </div>
            <span className={`text-[8px] tracking-wider mt-0.5 ${isLight ? 'text-[#6c4b37]' : 'text-[#c6a990]'}`}>
              TWO WAY POWER
            </span>
          </div>
        </div>

        {/* Dot-Matrix LCD Screen */}
        <div className={`rounded-2xl p-1.5 mb-3 shadow-inner ${isLight ? 'bg-[#3c271b]' : 'bg-[#160c07]'}`}>
          <div className="lcd-screen rounded-xl px-2.5 py-2 text-[#1e120a] min-h-[104px] flex flex-col justify-between font-mono relative overflow-hidden">
            {/* LCD Status Indicators */}
            <div className="flex items-center justify-between text-[10px] font-bold pb-1">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-1 rounded-[3px] transition-colors ${
                    state.shift ? 'bg-[#2a180e] text-[#d7ceb2]' : 'text-[#2a180e]/25'
                  }`}
                >
                  S
                </span>
                <span
                  className={`px-1 rounded-[3px] transition-colors ${
                    state.alpha ? 'bg-[#2a180e] text-[#d7ceb2]' : 'text-[#2a180e]/25'
                  }`}
                >
                  A
                </span>
                <span className="px-1.5 rounded-[3px] bg-[#2a180e]/15 text-[#23140b]">
                  {state.mode}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {isBaseN ? (
                  <>
                    <span className="px-1.5 rounded-[3px] bg-[#2a180e] text-[#d7ceb2]">
                      {state.base}
                    </span>
                    <span className="text-[9px] text-[#3a2315]">
                      {state.base === 'BIN' ? '16-bit' : '32-bit'}
                    </span>
                  </>
                ) : (
                  <span className="text-[9px] text-[#3a2315]">Math ▲</span>
                )}
              </div>
            </div>

            {/* LCD Body */}
            {state.error ? (
              <div className="py-2 text-center animate-wrong" data-testid="calc-error">
                <div className="text-sm font-bold tracking-wide">{state.error}</div>
                <div className="text-[10px] mt-1 opacity-80">[AC] :Cancel &nbsp; [◀][▶]:Goto</div>
              </div>
            ) : state.menu === 'MODE' ? (
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] font-bold py-0.5 animate-lcd-pop" data-testid="calc-menu-mode">
                <button
                  type="button"
                  onClick={() => onKey('1')}
                  className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer"
                >
                  1:COMP
                </button>
                <div className="text-left opacity-45 px-1">2:CMPLX</div>
                <div className="text-left opacity-45 px-1">3:STAT</div>
                <button
                  type="button"
                  onClick={() => onKey('4')}
                  className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer underline decoration-[#2a180e]/50"
                >
                  4:BASE-N
                </button>
                <div className="text-left opacity-45 px-1">5:EQN</div>
                <div className="text-left opacity-45 px-1">6:MATRIX</div>
                <div className="text-left opacity-45 px-1">7:TABLE</div>
                <div className="text-left opacity-45 px-1">8:VECTOR</div>
              </div>
            ) : state.menu === 'BASE_OPS' ? (
              <div className="text-[11px] font-bold py-0.5 animate-lcd-pop" data-testid="calc-menu-base-ops">
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                  <button type="button" onClick={() => onKey('1')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">1:and</button>
                  <button type="button" onClick={() => onKey('2')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">2:or</button>
                  <button type="button" onClick={() => onKey('3')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">3:xor</button>
                  <button type="button" onClick={() => onKey('4')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">4:xnor</button>
                  <button type="button" onClick={() => onKey('5')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">5:Not(</button>
                  <button type="button" onClick={() => onKey('6')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">6:Neg(</button>
                </div>
                <div className="text-right text-[9px] mt-0.5 opacity-80">▼ (d,h,b,o)</div>
              </div>
            ) : state.menu === 'BASE_PREFIX' ? (
              <div className="text-[11px] font-bold py-0.5 animate-lcd-pop" data-testid="calc-menu-base-prefix">
                <div className="text-right text-[9px] opacity-80">▲ (and,or...)</div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-0.5">
                  <button type="button" onClick={() => onKey('1')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">1:d (DEC)</button>
                  <button type="button" onClick={() => onKey('2')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">2:h (HEX)</button>
                  <button type="button" onClick={() => onKey('3')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">3:b (BIN)</button>
                  <button type="button" onClick={() => onKey('4')} className="text-left hover:bg-[#2a180e]/15 px-1 rounded cursor-pointer">4:o (OCT)</button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className="text-[13px] font-semibold tracking-tight break-all min-h-[22px] pt-1"
                  data-testid="calc-expr"
                >
                  {state.expr || <span className="opacity-35">_</span>}
                </div>
                <div className="flex items-end justify-between gap-2 pt-1">
                  <span className="text-[9px] opacity-70 font-sans">
                    {state.statusNote ?? (isBaseN && state.base === 'BIN' && state.hasResult ? `Trim: ${compactBaseDisplay(state.result, 'BIN')}` : '')}
                  </span>
                  <div
                    key={displayOutput}
                    className={`font-bold text-right tracking-tight break-all animate-lcd-pop ${
                      state.result.length > 12 ? 'text-[14px]' : 'text-[18px]'
                    }`}
                    data-testid="calc-result"
                  >
                    {displayOutput}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Faceplate Keypad Area */}
        <div className="casio-faceplate rounded-2xl p-2.5 transition-colors duration-300">
          {/* Top Control Cluster */}
          <div className="grid grid-cols-6 gap-1.5 items-center mb-2">
            <div className="flex flex-col items-center">
              <span className={`text-[8px] font-bold mb-0.5 ${shiftTextCls}`}>SHIFT</span>
              <button
                type="button"
                onClick={() => onKey('SHIFT')}
                data-testid="calc-key-SHIFT"
                className={`${renderBtnClass('SHIFT', 'ctrl')} w-full h-7 text-[10px] font-bold text-amber-300`}
              >
                SHIFT
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span className={`text-[8px] font-bold mb-0.5 ${alphaTextCls}`}>ALPHA</span>
              <button
                type="button"
                onClick={() => onKey('ALPHA')}
                data-testid="calc-key-ALPHA"
                className={`${renderBtnClass('ALPHA', 'ctrl')} w-full h-7 text-[10px] font-bold text-rose-300`}
              >
                ALPHA
              </button>
            </div>

            {/* Central Replay D-Pad */}
            <div className="col-span-2 flex justify-center">
              <div className="relative w-20 h-12 rounded-full bg-gradient-to-b from-[#7b523b] to-[#4f3223] shadow-inner flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => onKey('UP')}
                  data-testid="calc-key-UP"
                  className={`absolute top-0.5 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[9px] text-[#fdf6ee] rounded cursor-pointer hover:text-amber-300 transition ${
                    highlightedKey === 'UP' ? 'key-highlight bg-amber-500/40' : ''
                  }`}
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => onKey('DOWN')}
                  data-testid="calc-key-DOWN"
                  className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[9px] text-[#fdf6ee] rounded cursor-pointer hover:text-amber-300 transition ${
                    highlightedKey === 'DOWN' ? 'key-highlight bg-amber-500/40' : ''
                  }`}
                >
                  ▼
                </button>
                <button
                  type="button"
                  onClick={() => onKey('LEFT')}
                  data-testid="calc-key-LEFT"
                  className="absolute left-1 top-1/2 -translate-y-1/2 px-1 text-[9px] text-[#fdf6ee] cursor-pointer hover:text-amber-300"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={() => onKey('RIGHT')}
                  data-testid="calc-key-RIGHT"
                  className="absolute right-1 top-1/2 -translate-y-1/2 px-1 text-[9px] text-[#fdf6ee] cursor-pointer hover:text-amber-300"
                >
                  ▶
                </button>
                <span className="text-[7px] font-bold text-[#ead8c7] tracking-widest pointer-events-none">REPLAY</span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <span className={`text-[8px] font-bold mb-0.5 ${isLight ? 'text-[#543726]' : 'text-[#ead8c7]'}`}>SETUP</span>
              <button
                type="button"
                onClick={() => onKey('MODE')}
                data-testid="calc-key-MODE"
                className={`${renderBtnClass('MODE', 'ctrl')} w-full h-7 text-[10px] font-bold`}
              >
                MODE
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[8px] font-bold mb-0.5">&nbsp;</span>
              <button
                type="button"
                onClick={() => onKey('ON')}
                data-testid="calc-key-ON"
                className={`${renderBtnClass('ON', 'ctrl')} w-full h-7 text-[10px] font-bold`}
              >
                ON
              </button>
            </div>
          </div>

          {/* Scientific Rows */}
          <div className="grid grid-cols-6 gap-1.5 mb-1.5 items-end">
            {renderSciKey({ id: 'CALC', main: 'CALC', shift: 'SOLVE' })}
            {renderSciKey({ id: 'INTG', main: '∫dx', shift: 'd/dx' })}
            {renderSciKey({ id: 'COMMA', main: ',', shift: 'CONST' })}
            {renderSciKey({ id: 'VAR_X', main: 'X', alpha: 'Var' })}
            {renderSciKey({ id: 'X_INV', main: 'x⁻¹', shift: 'x!' })}
            {renderSciKey({ id: 'LOG2', main: 'log□■', shift: 'Σ(' })}
          </div>
          <div className="grid grid-cols-6 gap-1.5 mb-1.5">{row2Keys.map(renderSciKey)}</div>
          <div className="grid grid-cols-6 gap-1.5 mb-1.5">{row3Keys.map(renderSciKey)}</div>
          <div className="grid grid-cols-6 gap-1.5 mb-3">{row4Keys.map(renderSciKey)}</div>

          {/* Numeric & Main Operators Pad */}
          <div className="grid grid-cols-5 gap-1.5">
            <button type="button" onClick={() => onKey('7')} data-testid="calc-key-7" className={`${renderBtnClass('7', 'num')} h-8 text-sm font-bold`}>7</button>
            <button type="button" onClick={() => onKey('8')} data-testid="calc-key-8" className={`${renderBtnClass('8', 'num')} h-8 text-sm font-bold`}>8</button>
            <button type="button" onClick={() => onKey('9')} data-testid="calc-key-9" className={`${renderBtnClass('9', 'num')} h-8 text-sm font-bold`}>9</button>
            <button type="button" onClick={() => onKey('DEL')} data-testid="calc-key-DEL" className={`${renderBtnClass('DEL', 'accent')} h-8 text-xs font-bold`}>DEL</button>
            <button type="button" onClick={() => onKey('AC')} data-testid="calc-key-AC" className={`${renderBtnClass('AC', 'accent')} h-8 text-xs font-bold`}>AC</button>

            <button type="button" onClick={() => onKey('4')} data-testid="calc-key-4" className={`${renderBtnClass('4', 'num')} h-8 text-sm font-bold`}>4</button>
            <button type="button" onClick={() => onKey('5')} data-testid="calc-key-5" className={`${renderBtnClass('5', 'num')} h-8 text-sm font-bold`}>5</button>
            <button type="button" onClick={() => onKey('6')} data-testid="calc-key-6" className={`${renderBtnClass('6', 'num')} h-8 text-sm font-bold`}>6</button>
            <button type="button" onClick={() => onKey('MUL')} data-testid="calc-key-MUL" className={`${renderBtnClass('MUL', 'op')} h-8 text-base font-bold`}>×</button>
            <button type="button" onClick={() => onKey('DIV')} data-testid="calc-key-DIV" className={`${renderBtnClass('DIV', 'op')} h-8 text-base font-bold`}>÷</button>

            <div className="flex flex-col">
              <span className={`text-[8px] font-bold text-center leading-none mb-0.5 ${shiftTextCls}`}>STAT</span>
              <button type="button" onClick={() => onKey('1')} data-testid="calc-key-1" className={`${renderBtnClass('1', 'num')} h-8 text-sm font-bold`}>1</button>
            </div>
            <div className="flex flex-col">
              <span className={`text-[8px] font-bold text-center leading-none mb-0.5 ${shiftTextCls}`}>CMPLX</span>
              <button type="button" onClick={() => onKey('2')} data-testid="calc-key-2" className={`${renderBtnClass('2', 'num')} h-8 text-sm font-bold`}>2</button>
            </div>
            <div className="flex flex-col">
              <span className={`text-[8px] font-bold text-center leading-none mb-0.5 ${shiftTextCls}`}>BASE</span>
              <button type="button" onClick={() => onKey('3')} data-testid="calc-key-3" className={`${renderBtnClass('3', 'num')} h-8 text-sm font-bold`}>3</button>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] leading-none mb-0.5">&nbsp;</span>
              <button type="button" onClick={() => onKey('ADD')} data-testid="calc-key-ADD" className={`${renderBtnClass('ADD', 'op')} h-8 text-base font-bold`}>+</button>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] leading-none mb-0.5">&nbsp;</span>
              <button type="button" onClick={() => onKey('SUB')} data-testid="calc-key-SUB" className={`${renderBtnClass('SUB', 'op')} h-8 text-base font-bold`}>−</button>
            </div>

            <button type="button" onClick={() => onKey('0')} data-testid="calc-key-0" className={`${renderBtnClass('0', 'num')} h-8 text-sm font-bold`}>0</button>
            <button type="button" onClick={() => onKey('DOT')} data-testid="calc-key-DOT" className={`${renderBtnClass('DOT', 'num')} h-8 text-base font-bold`}>.</button>
            <button type="button" onClick={() => onKey('EXP')} data-testid="calc-key-EXP" className={`${renderBtnClass('EXP', 'num')} h-8 text-[11px] font-bold`}>×10ˣ</button>
            <button type="button" onClick={() => onKey('ANS')} data-testid="calc-key-ANS" className={`${renderBtnClass('ANS', 'num')} h-8 text-xs font-bold`}>Ans</button>
            <button type="button" onClick={() => onKey('EQ')} data-testid="calc-key-EQ" className={`${renderBtnClass('EQ', 'op')} h-8 text-base font-bold`}>=</button>
          </div>
        </div>
      </div>

      {/* Live Register Inspector (Borderless) */}
      {isBaseN && (
        <div className="mt-3 rounded-2xl surface-card p-3 text-xs space-y-1.5 animate-card-enter">
          <div className="flex items-center justify-between text-[var(--text-muted)] font-medium text-[11px]">
            <span>লাইভ রেজিস্টার ভিউ (Ans = {int32})</span>
            <span className="text-[var(--text-accent)]">১৬-বিট BIN ও ৮-বিট</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
            <div className="surface-inset px-2.5 py-1.5 rounded-xl">
              <span className="text-[var(--text-muted)]">DEC:</span>{' '}
              <span className="text-[var(--text-main)] font-semibold">{decView.ok ? decView.text : 'ERR'}</span>
            </div>
            <div className="surface-inset px-2.5 py-1.5 rounded-xl">
              <span className="text-[var(--text-muted)]">HEX:</span>{' '}
              <span className="text-[var(--text-accent)] font-semibold">{hexView.ok ? compactBaseDisplay(hexView.text, 'HEX') : 'ERR'}</span>
            </div>
            <div className="surface-inset px-2.5 py-1.5 rounded-xl">
              <span className="text-[var(--text-muted)]">OCT:</span>{' '}
              <span className="text-[var(--text-sub)] font-semibold">{octView.ok ? compactBaseDisplay(octView.text, 'OCT') : 'ERR'}</span>
            </div>
            <div className="surface-inset px-2.5 py-1.5 rounded-xl">
              <span className="text-[var(--text-muted)]">8-bit:</span>{' '}
              <span className="text-[var(--text-success)] font-semibold">{binView.ok ? binView.text.slice(-8) : 'OVERFLOW'}</span>
            </div>
          </div>
          {binView.ok && (
            <div className="surface-inset px-2.5 py-1.5 rounded-xl font-mono text-[11px] flex justify-between">
              <span className="text-[var(--text-muted)]">16-bit BIN:</span>
              <span className="text-[var(--text-main)]">{groupNibbles(binView.text)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
