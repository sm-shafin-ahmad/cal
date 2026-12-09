import React, { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { type BaseMode } from '../engine/casioEngine';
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
  type GeneratorKind,
} from '../data/ictHacks';
import { enterBaseNSteps, enterCompSteps, numberToSteps, type SimStep } from '../data/keyHelpers';

interface CustomHackRunnerProps {
  kind: GeneratorKind;
  onSimulate: (title: string, steps: SimStep[], postNote?: string) => void;
}

const VALID_BY_BASE: Record<BaseMode, RegExp> = {
  BIN: /^[01]+$/,
  OCT: /^[0-7]+$/,
  DEC: /^[0-9]+$/,
  HEX: /^[0-9A-F]+$/i,
};

const VALID_FRAC_BY_BASE: Record<BaseMode, RegExp> = {
  BIN: /^[01]+(\.[01]+)?$/,
  OCT: /^[0-7]+(\.[0-7]+)?$/,
  DEC: /^[0-9]+(\.[0-9]+)?$/,
  HEX: /^[0-9A-F]+(\.[0-9A-F]+)?$/i,
};

export const CustomHackRunner: React.FC<CustomHackRunnerProps> = React.memo(({ kind, onSimulate }) => {
  const [error, setError] = useState<string | null>(null);

  // Shared states for different generators
  const [valA, setValA] = useState(
    kind === 'frac_to_dec'
      ? '101.101'
      : kind === 'frac_add_sub'
      ? '1011.11'
      : kind === 'ones_complement'
      ? '0101'
      : kind === 'twos_complement'
      ? '26'
      : kind === 'prev_next'
      ? '177'
      : kind === 'series_next'
      ? '5'
      : kind === 'mul_div_mod'
      ? '10.11'
      : kind === 'logic_gate'
      ? '1010'
      : kind === 'encoder_bits'
      ? '32'
      : kind === 'bw_efficiency'
      ? '8'
      : kind === 'c_series_fact'
      ? '5'
      : '2662'
  );
  const [valB, setValB] = useState(
    kind === 'frac_add_sub'
      ? '101.11'
      : kind === 'mixed_base_add_sub'
      ? '1F'
      : kind === 'series_next'
      ? 'D'
      : kind === 'mul_div_mod'
      ? '1.1'
      : kind === 'logic_gate'
      ? '1100'
      : kind === 'bw_efficiency'
      ? '3'
      : '10'
  );
  const [valC, setValC] = useState('15');
  const [baseA, setBaseA] = useState<BaseMode>(
    kind === 'frac_to_dec' || kind === 'frac_add_sub' || kind === 'mul_div_mod'
      ? 'BIN'
      : kind === 'prev_next'
      ? 'OCT'
      : kind === 'series_next'
      ? 'HEX'
      : 'DEC'
  );
  const [baseB, setBaseB] = useState<BaseMode>('HEX');
  const [baseOut, setBaseOut] = useState<BaseMode>('BIN');
  const [op, setOp] = useState<'+' | '-'>('+');
  const [prevNextDir, setPrevNextDir] = useState<'prev' | 'next'>('next');
  const [gate, setGate] = useState<'AND' | 'OR' | 'XOR' | 'XNOR' | 'NAND' | 'NOR'>('XNOR');
  const [mulOp, setMulOp] = useState<'mul' | 'div' | 'mod'>('mul');
  const [cMode, setCMode] = useState<'sum_n' | 'sum_sq' | 'fact'>('sum_sq');

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const a = valA.trim().toUpperCase();
    const b = valB.trim().toUpperCase();
    const c = valC.trim().toUpperCase();

    if (kind === 'int_convert') {
      const validPattern = baseA === 'DEC' ? /^-?[0-9]+$/ : VALID_BY_BASE[baseA];
      if (!validPattern.test(a)) {
        setError(`${baseA} ভিত্তির জন্য বৈধ অঙ্ক দিন।`);
        return;
      }
      if (baseA === 'DEC' && baseOut === 'BIN') {
        const n = Number(a);
        if (n < -32768 || n > 32767) {
          setError('১৬-বিট BIN রেঞ্জ -32768 থেকে 32767 এর মধ্যে সংখ্যা দিন।');
          return;
        }
      }
      const steps = buildIntConvertSteps(a, baseA, baseOut);
      onSimulate(`কাস্টম রূপান্তর: (${a})${baseA} → ${baseOut}`, steps);
      return;
    }

    if (kind === 'frac_to_dec') {
      if (!VALID_FRAC_BY_BASE[baseA].test(a) || !a.includes('.')) {
        setError(`${baseA} ভিত্তিতে দশমিক (.) সহ সংখ্যা দিন (যেমন: 101.101)`);
        return;
      }
      const [intP, fracP] = a.split('.');
      const { steps, fracDigits } = buildFracToDecSteps(intP, fracP, baseA);
      onSimulate(`ভগ্নাংশ → ডেসিমাল: (${a})${baseA}`, steps, `পয়েন্টের পর ${fracDigits} ডিজিট থাকায় base^${fracDigits} দিয়ে ভাগ করা হয়েছে।`);
      return;
    }

    if (kind === 'mixed_base_add_sub') {
      if (!VALID_BY_BASE[baseA].test(a) || !VALID_BY_BASE[baseB].test(b)) {
        setError('ইনপুট অঙ্কগুলো নির্বাচিত ভিত্তির সাথে মিলছে না।');
        return;
      }
      const steps = buildMixedBaseSteps(a, baseA, op, b, baseB, baseOut);
      onSimulate(`ভিন্ন ভিত্তি: (${a})${baseA} ${op} (${b})${baseB} → ${baseOut}`, steps);
      return;
    }

    if (kind === 'frac_add_sub') {
      if (!VALID_FRAC_BY_BASE[baseA].test(a) || !VALID_FRAC_BY_BASE[baseA].test(b)) {
        setError(`${baseA} ভিত্তিতে বৈধ সংখ্যা দিন।`);
        return;
      }
      const { steps, fracDigits, paddedA, paddedB } = buildFracAddSubSteps(a, b, op, baseA);
      const radix = baseA === 'BIN' ? 2 : baseA === 'OCT' ? 8 : 16;
      const intA = parseInt(paddedA.replace('.', ''), radix);
      const intB = parseInt(paddedB.replace('.', ''), radix);
      if (op === '-' && intA < intB) {
        setError('বিয়োগের ক্ষেত্রে ১ম সংখ্যাটি বড় বা সমান দিন।');
        return;
      }
      onSimulate(
        `ভগ্নাংশ ${op === '+' ? 'যোগ' : 'বিয়োগ'}: ${paddedA} ${op} ${paddedB} (${baseA})`,
        steps,
        `ব্যালেন্স করার পর পয়েন্টের নিচে ${fracDigits} ঘর। উত্তরের ডান দিক থেকে ${fracDigits} ঘর আগে পয়েন্ট (.) বসাও।`
      );
      return;
    }

    if (kind === 'ones_complement') {
      if (!/^[01]+$/.test(a)) {
        setError('বাইনারি ডিজিট (0 ও 1) দিন, যেমন: 0101');
        return;
      }
      onSimulate(`১-এর পরিপূরক: Not(${a})`, buildOnesCompSteps(a, 'BIN'), `শেষ ${a.length} বিট হলো ${a}-এর ১-এর পরিপূরক।`);
      return;
    }

    if (kind === 'twos_complement') {
      const n = Number(a);
      if (!Number.isInteger(n) || n < -32768 || n > 32767) {
        setError('-32768 থেকে 32767 এর মধ্যে একটি পূর্ণ সংখ্যা দিন।');
        return;
      }
      onSimulate(`২-এর পরিপূরক: -(${n}) → BIN`, buildTwosCompSteps(n), '৮-বিট রেজিস্টার হলে ডানের শেষ ৮ বিট দেখো।');
      return;
    }

    if (kind === 'prev_next') {
      if (!VALID_BY_BASE[baseA].test(a)) {
        setError(`${baseA} ভিত্তির বৈধ সংখ্যা দিন।`);
        return;
      }
      onSimulate(
        `(${a})${baseA} এর ${prevNextDir === 'next' ? 'পরবর্তী' : 'পূর্ববর্তী'} সংখ্যা`,
        buildPrevNextSteps(a, baseA, prevNextDir)
      );
      return;
    }

    if (kind === 'series_next') {
      if (!VALID_BY_BASE[baseA].test(a) || !VALID_BY_BASE[baseA].test(b) || !VALID_BY_BASE[baseA].test(c)) {
        setError(`${baseA} ভিত্তির বৈধ পদ দিন।`);
        return;
      }
      onSimulate(`ধারা (${baseA}): ${a}, ${b}, ${c}, ?`, buildSeriesNextSteps(a, b, c, baseA));
      return;
    }

    if (kind === 'mul_div_mod') {
      if (mulOp === 'mul') {
        if (!VALID_FRAC_BY_BASE[baseA].test(a) || !VALID_FRAC_BY_BASE[baseA].test(b)) {
          setError(`${baseA} ভিত্তির বৈধ সংখ্যা দিন।`);
          return;
        }
        const [aInt = '0', aFrac = ''] = a.split('.');
        const [bInt = '0', bFrac = ''] = b.split('.');
        const totalFrac = aFrac.length + bFrac.length;
        const steps: SimStep[] = [
          ...enterBaseNSteps(baseA),
          ...numberToSteps(`${aInt}${aFrac}`),
          { key: 'MUL', label: '×' },
          ...numberToSteps(`${bInt}${bFrac}`),
          { key: 'EQ', label: '=' },
        ];
        onSimulate(
          `গুণ (${baseA}): ${a} × ${b}`,
          steps,
          totalFrac > 0 ? `ডট ছাড়া গুণফলের ডান থেকে ${totalFrac} ঘর আগে পয়েন্ট বসাও।` : undefined
        );
      } else if (mulOp === 'div') {
        if (!VALID_BY_BASE[baseA].test(a) || !VALID_BY_BASE[baseA].test(b)) {
          setError(`${baseA} ভিত্তির পূর্ণ সংখ্যা দিন।`);
          return;
        }
        const steps: SimStep[] = [
          ...enterBaseNSteps(baseA),
          ...numberToSteps(a),
          { key: 'DIV', label: '÷' },
          ...numberToSteps(b),
          { key: 'EQ', label: '=' },
        ];
        onSimulate(`পূর্ণসংখ্যা ভাগ (${baseA}): ${a} ÷ ${b}`, steps, 'BASE-N মোডে শুধু ভাগফলের পূর্ণ অংশ পাওয়া যায়।');
      } else {
        if (!VALID_BY_BASE[baseA].test(a) || !VALID_BY_BASE[baseA].test(b)) {
          setError(`${baseA} ভিত্তির পূর্ণ সংখ্যা দিন।`);
          return;
        }
        const steps: SimStep[] = [
          ...enterBaseNSteps(baseA),
          ...numberToSteps(`${a}-(${a}/${b})*${b}`),
          { key: 'EQ', label: '=' },
        ];
        onSimulate(`ভাগশেষ হ্যাক (${baseA}): ${a} mod ${b}`, steps, 'সূত্র: A - (A ÷ B) × B');
      }
      return;
    }

    if (kind === 'logic_gate') {
      if (!/^[01]+$/.test(a) || !/^[01]+$/.test(b)) {
        setError('বাইনারি বিট (0 ও 1) দিন।');
        return;
      }
      onSimulate(
        `লজিক গেট: ${a} ${gate} ${b}`,
        buildLogicGateSteps(a, b, gate),
        gate === 'NAND' || gate === 'NOR' ? '১-বিট আউটপুটের জন্য ডানের শেষ বিটটি দেখো।' : undefined
      );
      return;
    }

    if (kind === 'truth_table_4row') {
      onSimulate(
        `৪-রো সত্যক সারণি ভেক্টর: ${gate} (A=0011, B=0101)`,
        buildTruthTable4RowSteps(gate),
        'ফলাফলের শেষ ৪ বিটই হলো (0,0), (0,1), (1,0), (1,1) ইনপুটের আউটপুট!'
      );
      return;
    }

    if (kind === 'encoder_bits') {
      const n = Number(a);
      if (!Number.isFinite(n) || n < 2) {
        setError('২ বা তার বড় ইনপুট লাইন সংখ্যা দিন (যেমন: 8, 16, 32)।');
        return;
      }
      const steps: SimStep[] = [
        ...enterCompSteps(),
        { key: 'LOG2', label: 'log□■' },
        ...numberToSteps(`2,${n})`),
        { key: 'EQ', label: '=' },
      ];
      onSimulate(`এনকোডার আউটপুট: log₂(${n})`, steps);
      return;
    }

    if (kind === 'bw_efficiency') {
      const d = Number(a);
      const ov = Number(b);
      if (!Number.isFinite(d) || d <= 0 || !Number.isFinite(ov) || ov < 0) {
        setError('সঠিক ডেটা বিট ও ওভারহেড বিট দিন।');
        return;
      }
      const steps: SimStep[] = [
        ...enterCompSteps(),
        ...numberToSteps(`${d}/(${d}+${ov})*100`),
        { key: 'EQ', label: '=' },
      ];
      onSimulate(`ট্রান্সমিশন দক্ষতা: ${d} ÷ (${d}+${ov}) × 100%`, steps);
      return;
    }

    if (kind === 'c_series_fact') {
      const n = Math.trunc(Number(a));
      if (!Number.isInteger(n) || n < 1 || n > 20) {
        setError('১ থেকে ২০ এর মধ্যে একটি পূর্ণ সংখ্যা দিন।');
        return;
      }
      if (cMode === 'fact') {
        const steps: SimStep[] = [
          ...enterCompSteps(),
          ...numberToSteps(String(n)),
          { key: 'SHIFT', label: 'SHIFT' },
          { key: 'X_INV', label: 'x!' },
          { key: 'EQ', label: '=' },
        ];
        onSimulate(`ফ্যাক্টরিয়াল: ${n}!`, steps);
      } else if (cMode === 'sum_n') {
        const steps: SimStep[] = [
          ...enterCompSteps(),
          { key: 'SHIFT', label: 'SHIFT' },
          { key: 'LOG2', label: 'Σ(' },
          ...numberToSteps(`X,1,${n})`),
          { key: 'EQ', label: '=' },
        ];
        onSimulate(`ধারা যোগফল: 1+2+...+${n}`, steps);
      } else {
        const steps: SimStep[] = [
          ...enterCompSteps(),
          { key: 'SHIFT', label: 'SHIFT' },
          { key: 'LOG2', label: 'Σ(' },
          ...numberToSteps('(2X)'),
          { key: 'X2', label: 'x²' },
          ...numberToSteps(`,1,${n})`),
          { key: 'EQ', label: '=' },
        ];
        onSimulate(`জোড় বর্গ ধারা: 2²+4²+...+(${2 * n})²`, steps);
      }
    }
  };

  const inputCls =
    'surface-card rounded-xl px-2.5 py-1.5 text-sm font-mono text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-amber-500/60 transition-all';
  const selectCls =
    'surface-card rounded-xl px-2 py-1.5 text-xs font-semibold text-[var(--text-sub)] focus:outline-none focus:ring-2 focus:ring-amber-500/60 transition-all';

  return (
    <form
      onSubmit={handleRun}
      className="mt-4 rounded-2xl surface-inset p-3.5 space-y-2.5 transition-all"
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-accent)]">
        <Sparkles className="w-3.5 h-3.5" />
        <span>নিজের অঙ্ক বসিয়ে সিমুলেট করো</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {kind === 'int_convert' && (
          <>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-28`} placeholder="সংখ্যা" />
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="DEC">DEC (10)</option>
              <option value="BIN">BIN (2)</option>
              <option value="OCT">OCT (8)</option>
              <option value="HEX">HEX (16)</option>
            </select>
            <span className="text-slate-400 text-xs">→</span>
            <select value={baseOut} onChange={(e) => setBaseOut(e.target.value as BaseMode)} className={selectCls}>
              <option value="BIN">BIN (2)</option>
              <option value="DEC">DEC (10)</option>
              <option value="OCT">OCT (8)</option>
              <option value="HEX">HEX (16)</option>
            </select>
          </>
        )}

        {kind === 'frac_to_dec' && (
          <>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-32`} placeholder="101.101" />
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="BIN">BIN (2)</option>
              <option value="OCT">OCT (8)</option>
              <option value="HEX">HEX (16)</option>
            </select>
            <span className="text-xs text-slate-400">→ DEC (10)</span>
          </>
        )}

        {kind === 'mixed_base_add_sub' && (
          <>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-20`} />
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="DEC">DEC</option>
              <option value="BIN">BIN</option>
              <option value="OCT">OCT</option>
              <option value="HEX">HEX</option>
            </select>
            <select value={op} onChange={(e) => setOp(e.target.value as '+' | '-')} className={selectCls}>
              <option value="+">+</option>
              <option value="-">−</option>
            </select>
            <input value={valB} onChange={(e) => setValB(e.target.value)} className={`${inputCls} w-20`} />
            <select value={baseB} onChange={(e) => setBaseB(e.target.value as BaseMode)} className={selectCls}>
              <option value="HEX">HEX</option>
              <option value="DEC">DEC</option>
              <option value="BIN">BIN</option>
              <option value="OCT">OCT</option>
            </select>
            <span className="text-xs text-slate-400">উত্তর:</span>
            <select value={baseOut} onChange={(e) => setBaseOut(e.target.value as BaseMode)} className={selectCls}>
              <option value="BIN">BIN</option>
              <option value="DEC">DEC</option>
              <option value="OCT">OCT</option>
              <option value="HEX">HEX</option>
            </select>
          </>
        )}

        {kind === 'frac_add_sub' && (
          <>
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="BIN">BIN</option>
              <option value="OCT">OCT</option>
              <option value="HEX">HEX</option>
            </select>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-24`} />
            <select value={op} onChange={(e) => setOp(e.target.value as '+' | '-')} className={selectCls}>
              <option value="+">+</option>
              <option value="-">−</option>
            </select>
            <input value={valB} onChange={(e) => setValB(e.target.value)} className={`${inputCls} w-24`} />
          </>
        )}

        {(kind === 'ones_complement' || kind === 'twos_complement' || kind === 'encoder_bits') && (
          <input
            value={valA}
            onChange={(e) => setValA(e.target.value)}
            className={`${inputCls} w-32`}
            placeholder={kind === 'ones_complement' ? '0101' : kind === 'twos_complement' ? '26' : '32'}
          />
        )}

        {kind === 'prev_next' && (
          <>
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="OCT">OCT</option>
              <option value="HEX">HEX</option>
              <option value="BIN">BIN</option>
            </select>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-24`} />
            <select value={prevNextDir} onChange={(e) => setPrevNextDir(e.target.value as 'prev' | 'next')} className={selectCls}>
              <option value="next">পরবর্তী (+1)</option>
              <option value="prev">পূর্ববর্তী (-1)</option>
            </select>
          </>
        )}

        {kind === 'series_next' && (
          <>
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="HEX">HEX</option>
              <option value="OCT">OCT</option>
              <option value="BIN">BIN</option>
            </select>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-16`} placeholder="১ম" />
            <input value={valB} onChange={(e) => setValB(e.target.value)} className={`${inputCls} w-16`} placeholder="২য়" />
            <input value={valC} onChange={(e) => setValC(e.target.value)} className={`${inputCls} w-16`} placeholder="৩য়" />
          </>
        )}

        {kind === 'mul_div_mod' && (
          <>
            <select value={baseA} onChange={(e) => setBaseA(e.target.value as BaseMode)} className={selectCls}>
              <option value="BIN">BIN</option>
              <option value="OCT">OCT</option>
              <option value="HEX">HEX</option>
              <option value="DEC">DEC</option>
            </select>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-20`} />
            <select value={mulOp} onChange={(e) => setMulOp(e.target.value as 'mul' | 'div' | 'mod')} className={selectCls}>
              <option value="mul">× (গুণ)</option>
              <option value="div">÷ (ভাগফল)</option>
              <option value="mod">% (ভাগশেষ)</option>
            </select>
            <input value={valB} onChange={(e) => setValB(e.target.value)} className={`${inputCls} w-20`} />
          </>
        )}

        {kind === 'logic_gate' && (
          <>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-20`} />
            <select value={gate} onChange={(e) => setGate(e.target.value as typeof gate)} className={selectCls}>
              <option value="AND">AND</option>
              <option value="OR">OR</option>
              <option value="XOR">XOR</option>
              <option value="XNOR">XNOR</option>
              <option value="NAND">NAND</option>
              <option value="NOR">NOR</option>
            </select>
            <input value={valB} onChange={(e) => setValB(e.target.value)} className={`${inputCls} w-20`} />
          </>
        )}

        {kind === 'truth_table_4row' && (
          <select value={gate} onChange={(e) => setGate(e.target.value as typeof gate)} className={selectCls}>
            <option value="AND">AND গেট (0001)</option>
            <option value="OR">OR গেট (0111)</option>
            <option value="XOR">XOR গেট (0110)</option>
            <option value="XNOR">XNOR গেট (1001)</option>
            <option value="NAND">NAND গেট (1110)</option>
            <option value="NOR">NOR গেট (1000)</option>
          </select>
        )}

        {kind === 'bw_efficiency' && (
          <>
            <label className="text-xs text-slate-400">ডেটা বিট:</label>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-16`} />
            <label className="text-xs text-slate-400">ওভারহেড বিট:</label>
            <input value={valB} onChange={(e) => setValB(e.target.value)} className={`${inputCls} w-16`} />
          </>
        )}

        {kind === 'c_series_fact' && (
          <>
            <select value={cMode} onChange={(e) => setCMode(e.target.value as typeof cMode)} className={selectCls}>
              <option value="sum_sq">2²+4²+...+(2N)²</option>
              <option value="sum_n">1+2+...+N</option>
              <option value="fact">N! (Factorial)</option>
            </select>
            <label className="text-xs text-slate-400">N =</label>
            <input value={valA} onChange={(e) => setValA(e.target.value)} className={`${inputCls} w-16`} />
          </>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg caramel-btn text-[#1b0e06] font-bold text-xs px-3.5 py-1.5 active:scale-[0.97] cursor-pointer shadow-sm"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          সিমুলেট করো
        </button>
      </div>

      {error && <div className="text-xs text-rose-400">{error}</div>}
    </form>
  );
});
