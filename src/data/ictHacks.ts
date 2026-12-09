import { type BaseMode, type KeyId } from '../engine/casioEngine';
import {
  basePrefixSteps,
  baseToKey,
  enterBaseNSteps,
  enterCompSteps,
  logicOpSteps,
  numberToSteps,
  type SimStep,
} from './keyHelpers';

export type ChapterId = 'ch2' | 'ch3-p1' | 'ch3-p2' | 'ch5';

export interface ChapterMeta {
  id: ChapterId;
  shortName: string;
  title: string;
  bookRef: string;
  description: string;
  accent: string;
}

export type GeneratorKind =
  | 'int_convert'
  | 'frac_to_dec'
  | 'mixed_base_add_sub'
  | 'frac_add_sub'
  | 'ones_complement'
  | 'twos_complement'
  | 'prev_next'
  | 'series_next'
  | 'mul_div_mod'
  | 'logic_gate'
  | 'truth_table_4row'
  | 'encoder_bits'
  | 'bw_efficiency'
  | 'c_series_fact';

export interface HackExample {
  id: string;
  source: string;
  problem: string;
  humanAnswer: string;
  /** Exact raw LCD result expected after running `steps` on Casio fx-991ES Plus */
  expectedDisplay: string;
  /** Optional trimmed/human-readable slice (e.g. last 8 bits or compact BIN) */
  expectedMatch?: string;
  /** Optional extra instruction if user places radix point / slices bits after calculator output */
  postNote?: string;
  steps: SimStep[];
}

export interface HackItem {
  id: string;
  chapterId: ChapterId;
  order: number;
  title: string;
  modeBadge: string;
  summary: string;
  howItWorks: string[];
  warning?: string;
  generatorKind?: GeneratorKind;
  examples: HackExample[];
}

export interface McqQuestion {
  id: string;
  chapterId: ChapterId;
  source: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hackHint: string;
  steps: SimStep[];
  expectedDisplay: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch2',
    shortName: 'অধ্যায় ২',
    title: 'ডেটা কমিউনিকেশন ও কম্পিউটার নেটওয়ার্কিং',
    bookRef: 'মাহবুবুর রহমান (পৃষ্ঠা ৭৩–১২৭)',
    description: 'ডেটা ট্রান্সমিশন দক্ষতা (Efficiency), ব্যান্ডউইথ রূপান্তর এবং ফাইল ট্রান্সফার সময় হিসাব — COMP মোডে।',
    accent: 'sky',
  },
  {
    id: 'ch3-p1',
    shortName: 'অধ্যায় ৩ (১ম অংশ)',
    title: 'সংখ্যা পদ্ধতি (Number System)',
    bookRef: 'মাহবুবুর রহমান (পৃষ্ঠা ১২৮–১৬৪)',
    description:
      'পূর্ণ ও ভগ্নাংশ রূপান্তর, ভিন্ন ভিত্তির যোগ-বিয়োগ, ভগ্নাংশের যোগ-বিয়োগ-গুণ, ১ ও ২-এর পরিপূরক, পূর্ববর্তী/পরবর্তী সংখ্যা, ধারা ও অনুক্রম — BASE-N ও COMP মোডে।',
    accent: 'amber',
  },
  {
    id: 'ch3-p2',
    shortName: 'অধ্যায় ৩ (২য় অংশ)',
    title: 'ডিজিটাল ডিভাইস (Digital Device)',
    bookRef: 'মাহবুবুর রহমান (পৃষ্ঠা ১৬৫–২১৬)',
    description:
      'মৌলিক ও যৌগিক গেট (AND, OR, XOR, XNOR, NAND, NOR), ৪-বিট প্যারালাল সত্যক সারণি হ্যাক, বুলিয়ান সমীকরণ যাচাই এবং এনকোডার/ডিকোডার/অ্যাডার হিসাব।',
    accent: 'emerald',
  },
  {
    id: 'ch5',
    shortName: 'অধ্যায় ৫',
    title: 'প্রোগ্রামিং ভাষা (C Programming)',
    bookRef: 'মাহবুবুর রহমান (পৃষ্ঠা ২৫৮–৩৩৫)',
    description:
      'C প্রোগ্রামের বিটওয়াইজ অপারেটর (&, |, ^, ~), লুপ ধারার যোগফল (Σ), ফ্যাক্টরিয়াল (x!) এবং মডুলাস (%) ভাগশেষ যাচাই।',
    accent: 'violet',
  },
];

export const HACKS: HackItem[] = [
  // =========================================================================
  // CHAPTER 2: DATA COMMUNICATION
  // =========================================================================
  {
    id: 'ch2-efficiency',
    chapterId: 'ch2',
    order: 1,
    title: 'ডেটা ট্রান্সমিশন দক্ষতা (Asynchronous বনাম Synchronous)',
    modeBadge: 'MODE 1: COMP',
    summary: 'অ্যাসিনক্রোনাস ও সিনক্রোনাস ট্রান্সমিশনে প্রকৃত ডেটা বিট ও ওভারহেড বিট থেকে সরাসরি % দক্ষতা বের করো।',
    howItWorks: [
      'সূত্র: Efficiency = (প্রকৃত ডেটা বিট ÷ মোট প্রেরিত বিট) × ১০০%',
      'অ্যাসিনক্রোনাস (১টি Start + ৮-বিট ডেটা + ১ বা ২টি Stop বিট): মোট ১০ বা ১১ বিটের মধ্যে প্রকৃত ডেটা ৮ বিট।',
      'সিনক্রোনাস (যেমন ৮০ ক্যারেক্টার = ৬৪০ বিট ডেটা + ৩২ বিট হেডার/ট্রেইলার): মোট ৬৭২ বিটের মধ্যে প্রকৃত ডেটা ৬৪০ বিট।',
      'COMP মোডে (প্রকৃত ÷ মোট) × 100 = চাপলেই শতকরা দক্ষতা চলে আসবে।',
    ],
    generatorKind: 'bw_efficiency',
    examples: [
      {
        id: 'ch2-eff-async',
        source: 'বই পৃষ্ঠা ৭৬ (অ্যাসিনক্রোনাস ট্রান্সমিশন)',
        problem: 'অ্যাসিনক্রোনাস পদ্ধতিতে ৮-বিট ক্যারেক্টারের সাথে ১টি স্টার্ট বিট ও ২টি স্টপ বিট (মোট ১১ বিট) পাঠালে দক্ষতা কত?',
        humanAnswer: '72.73% (8 ÷ 11 × 100)',
        expectedDisplay: '72.72727273',
        steps: [
          ...enterCompSteps(),
          ...numberToSteps('8/11*100'),
          { key: 'EQ', label: '=', note: 'দক্ষতা (%) দেখাও' },
        ],
      },
      {
        id: 'ch2-eff-sync',
        source: 'সিনক্রোনাস ব্লক দক্ষতা উদাহরণ',
        problem: 'সিনক্রোনাস পদ্ধতিতে ৮০ ক্যারেক্টারের (৮০×৮ = ৬৪০ বিট) ব্লকের সাথে ১৬ বিট হেডার ও ১৬ বিট ট্রেইলার পাঠালে দক্ষতা কত?',
        humanAnswer: '95.24% (640 ÷ 672 × 100)',
        expectedDisplay: '95.23809524',
        steps: [
          ...enterCompSteps(),
          ...numberToSteps('(80*8)/(80*8+32)*100'),
          { key: 'EQ', label: '=', note: 'সিনক্রোনাস দক্ষতা (%)' },
        ],
      },
    ],
  },
  {
    id: 'ch2-bandwidth-time',
    chapterId: 'ch2',
    order: 2,
    title: 'ব্যান্ডউইথ ও ফাইল ট্রান্সফার সময় নির্ণয়',
    modeBadge: 'MODE 1: COMP',
    summary: 'MB/KB ফাইল সাইজকে বিটে রূপান্তর করে bps/Mbps ব্যান্ডউইথ দিয়ে ভাগ করে সেকেন্ডে সময় বের করো।',
    howItWorks: [
      '১ Byte = ৮ bit, ১ KB = ১০২৪ Byte, ১ MB = ১০২৪ × ১০২৪ Byte। (অথবা মেট্রিক Mbps = 10^6 bps)।',
      'সময় (সেকেন্ড) = (ফাইল সাইজ বিটে) ÷ (ব্যান্ডউইথ bps-এ)।',
      'ক্যালকুলেটরে ×10ˣ বা পাওয়ার (2^20 বা 10^6) ব্যবহার করে এক লাইনেই ভুল ছাড়া হিসাব করা যায়।',
    ],
    warning: 'বোর্ড প্রশ্নে 1 Mbps = 10⁶ bps এবং 1 MB = 8 × 1024 × 1024 bits (বা SI হিসেবে 8 × 10⁶ bits) — অপশন দেখে 1024 না 1000 ধরা হয়েছে তা খেয়াল রাখবে।',
    examples: [
      {
        id: 'ch2-bw-1',
        source: 'ডেটা ট্রান্সফার সময় (MB → Mbps)',
        problem: '10 MB-এর একটি ফাইল 2 Mbps ব্যান্ডউইথে পাঠাতে (1 MB = 1024×1024 Bytes ধরে) কত সেকেন্ড লাগবে?',
        humanAnswer: '41.943 সেকেন্ড',
        expectedDisplay: '41.94304',
        steps: [
          ...enterCompSteps(),
          ...numberToSteps('(10*8*1024^2)/(2*10^6)'),
          { key: 'EQ', label: '=', note: 'সময় (সেকেন্ড)' },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 3 (PART 1): NUMBER SYSTEM
  // =========================================================================
  {
    id: 'ch3-int-convert',
    chapterId: 'ch3-p1',
    order: 1,
    title: 'পূর্ণ সংখ্যার রূপান্তর (DEC ↔ BIN ↔ OCT ↔ HEX)',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'দশমিক (রেডিক্স) পয়েন্ট ছাড়া যেকোনো পূর্ণ সংখ্যাকে ১ সেকেন্ডে অন্য তিন সংখ্যা পদ্ধতিতে রূপান্তর করো।',
    howItWorks: [
      'প্রথমে MODE → 4 চাপিয়ে BASE-N মোডে যাও।',
      'সংখ্যাটি যে ভিত্তির, সেই বাটন (DEC / HEX / BIN / OCT) চাপো।',
      'সংখ্যাটি টাইপ করে = চাপো।',
      'এবার যে ভিত্তিতে নিতে চাও সেই বাটন (BIN / OCT / HEX / DEC) চাপলেই রূপান্তরিত মান দেখাবে!',
    ],
    warning: 'Casio fx-991ES Plus-এ BIN ফলাফল ১৬-বিটে দেখায় (বামে অতিরিক্ত 0 থাকে)। আর সংখ্যাটি -32768 থেকে 32767-এর বাইরে হলে BIN চাপলে Math ERROR আসবে।',
    generatorKind: 'int_convert',
    examples: [
      {
        id: 'ch3-conv-25',
        source: 'বই পৃষ্ঠা ১৬০ (প্রশ্ন ৫০)',
        problem: '(25)₁₀ কে বাইনারি ও হেক্সাডেসিমাল সংখ্যায় রূপান্তর করো।',
        humanAnswer: '(11001)₂ ও (19)₁₆',
        expectedDisplay: '0000000000011001',
        expectedMatch: '11001',
        postNote: 'বাইনারি পাওয়ার পর HEX (x^■) চাপলেই 00000019 বা (19)₁₆ দেখাবে।',
        steps: [
          ...enterBaseNSteps('DEC'),
          ...numberToSteps('25'),
          { key: 'EQ', label: '=', note: 'ডেসিমাল ২৫ ইনপুট নাও' },
          baseToKey('BIN'),
        ],
      },
      {
        id: 'ch3-conv-4c',
        source: 'বই পৃষ্ঠা ১৬২ (অনুশীলনী ১)',
        problem: '(4C)₁₆ এর বাইনারি সংখ্যা কোনটি?',
        humanAnswer: '(1001100)₂ বা 01001100',
        expectedDisplay: '0000000001001100',
        expectedMatch: '1001100',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('4C'),
          { key: 'EQ', label: '=', note: 'হেক্স 4C সেট করো' },
          baseToKey('BIN'),
        ],
      },
      {
        id: 'ch3-conv-a1d',
        source: 'বই পৃষ্ঠা ১৬২ (অনুশীলনী ২২)',
        problem: '(A1D)₁₆ এর সমকক্ষ বাইনারি সংখ্যা কত?',
        humanAnswer: '(101000011101)₂',
        expectedDisplay: '0000101000011101',
        expectedMatch: '101000011101',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('A1D'),
          { key: 'EQ', label: '=', note: 'হেক্স A1D সেট করো' },
          baseToKey('BIN'),
        ],
      },
      {
        id: 'ch3-conv-2662-oct',
        source: 'ভিডিও ক্লাস উদাহরণ',
        problem: '(2662)₈ অক্টাল সংখ্যাটিকে ডেসিমাল-এ রূপান্তর করো।',
        humanAnswer: '(1458)₁₀ (এবং HEX-এ 5B2)',
        expectedDisplay: '1458',
        steps: [
          ...enterBaseNSteps('OCT'),
          ...numberToSteps('2662'),
          { key: 'EQ', label: '=', note: 'অক্টাল ২৬৬২ সেট করো' },
          baseToKey('DEC'),
        ],
      },
    ],
  },
  {
    id: 'ch3-frac-to-dec',
    chapterId: 'ch3-p1',
    order: 2,
    title: 'ভগ্নাংশসহ রূপান্তর হ্যাক (যেকোনো ভিত্তি → ডেসিমাল)',
    modeBadge: 'BASE-N → COMP',
    summary: 'BASE-N মোডে দশমিক (.) না দেওয়া গেলেও মাত্র ৩ ধাপে যেকোনো ভগ্নাংশ সংখ্যাকে ডেসিমালে রূপান্তর করা যায়!',
    howItWorks: [
      'ধাপ ১: MODE → 4 (BASE-N) এ গিয়ে প্রশ্নের ভিত্তি (BIN/OCT/HEX) সিলেক্ট করো।',
      'ধাপ ২: রেডিক্স পয়েন্ট (.) বাদ দিয়ে পুরো সংখ্যাটি লিখো, = চাপো এবং DEC (x²) চাপো। (মানটি Ans-এ জমা থাকবে)।',
      'ধাপ ৩: MODE → 1 (COMP) এ ফিরে আসো এবং Ans ÷ (ভিত্তি)^n = চাপো। এখানে n হলো রেডিক্স পয়েন্টের পরের মোট ডিজিট সংখ্যা!',
      'বোনাস (MCQ শর্টকাট): অন্য ভিত্তি থেকে অন্য ভিত্তিতে ভগ্নাংশ রূপান্তরে পূর্ণ অংশটুকু মিলিয়ে দেখলেই অধিকাংশ MCQ মিলে যায়।',
    ],
    warning: 'সতর্কতা: পয়েন্টের পরের ডানের শূন্য বাদ দিলে n-ও সেই অনুযায়ী গুনবে। আর পূর্ণ+ভগ্নাংশ মিলে ১৬-বিট (বাইনারির ক্ষেত্রে ১৫/১৬ ডিজিট) বেশি হলে শুধু ভগ্নাংশ অংশ আলাদাভাবে করে পূর্ণ অংশের সাথে যোগ করবে।',
    generatorKind: 'frac_to_dec',
    examples: [
      {
        id: 'ch3-frac-10-11',
        source: 'বই পৃষ্ঠা ১৫৯ (প্রশ্ন ৪৭)',
        problem: '(10.11)₂ বাইনারি সংখ্যাটিকে ডেসিমালে রূপান্তর করো।',
        humanAnswer: '(2.75)₁₀',
        expectedDisplay: '2.75',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('1011'),
          { key: 'EQ', label: '=', note: 'পয়েন্ট ছাড়া 1011 লেখো' },
          baseToKey('DEC'),
          ...enterCompSteps(),
          { key: 'ANS', label: 'Ans', note: 'আগের মান (১১) আনো' },
          { key: 'DIV', label: '÷' },
          ...numberToSteps('2^2'),
          { key: 'EQ', label: '=', note: 'পয়েন্টের পর ২ ঘর তাই ২² দিয়ে ভাগ' },
        ],
      },
      {
        id: 'ch3-frac-11010-101',
        source: 'ভিডিও ক্লাস উদাহরণ',
        problem: '(11010.101)₂ কে ডেসিমালে রূপান্তর করো।',
        humanAnswer: '(26.625)₁₀',
        expectedDisplay: '26.625',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('11010101'),
          { key: 'EQ', label: '=', note: 'পয়েন্ট ছাড়া 11010101 লেখো' },
          baseToKey('DEC'),
          ...enterCompSteps(),
          { key: 'ANS', label: 'Ans' },
          { key: 'DIV', label: '÷' },
          ...numberToSteps('2^3'),
          { key: 'EQ', label: '=', note: 'পয়েন্টের পর ৩ ডিজিট তাই ২³ দিয়ে ভাগ' },
        ],
      },
      {
        id: 'ch3-frac-3701-6030',
        source: 'ভিডিও ক্লাস উদাহরণ (অক্টাল ভগ্নাংশ)',
        problem: '(3701.6030)₈ অক্টাল সংখ্যাটিকে ডেসিমালে নাও।',
        humanAnswer: '(1985.755859375)₁₀',
        expectedDisplay: '1985.755859',
        steps: [
          ...enterBaseNSteps('OCT'),
          ...numberToSteps('37016030'),
          { key: 'EQ', label: '=', note: 'পয়েন্ট ছাড়া ৩৭০১৬০৩০ লেখো' },
          baseToKey('DEC'),
          ...enterCompSteps(),
          { key: 'ANS', label: 'Ans' },
          { key: 'DIV', label: '÷' },
          ...numberToSteps('8^4'),
          { key: 'EQ', label: '=', note: 'পয়েন্টের পর ৪ ডিজিট তাই ৮⁴ দিয়ে ভাগ' },
        ],
      },
    ],
  },
  {
    id: 'ch3-mixed-add-sub',
    chapterId: 'ch3-p1',
    order: 3,
    title: 'যোগ-বিয়োগ ও ভিন্ন ভিত্তির মিশ্র হিসাব (d, h, b, o হ্যাক)',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'একই ভিত্তি হোক বা চারটি আলাদা ভিত্তির সংখ্যা একসাথে যোগ-বিয়োগ — SHIFT+3 (BASE) প্রিফিক্স দিয়ে এক লাইনেই সলভ!',
    howItWorks: [
      'একই ভিত্তির পূর্ণ সংখ্যার যোগ-বিয়োগ: সেই মোডে (যেমন BIN/OCT/HEX) গিয়ে সরাসরি + বা - চাপো।',
      'ভিন্ন ভিত্তির সংখ্যার যোগ-বিয়োগ: উত্তর যে ভিত্তিতে দরকার প্রথমে সেই মোডে যাও (যেমন BIN বা DEC)।',
      'প্রতিটি সংখ্যার আগে SHIFT → 3 → ▼ চেপে ১:d (Decimal), ২:h (Hex), ৩:b (Binary), ৪:o (Octal) প্রিফিক্স বসিয়ে সংখ্যা লেখো।',
      'সব শেষে = চাপলেই কাঙ্ক্ষিত ভিত্তিতে উত্তর চলে আসবে!',
    ],
    warning: 'ভিন্ন ভিত্তির সংখ্যার আগে প্রিফিক্স (d/h/b/o) না দিলে ক্যালকুলেটর সেটিকে বর্তমান মোডের সংখ্যা ধরে নেবে এবং Syntax ERROR বা ভুল উত্তর দিবে।',
    generatorKind: 'mixed_base_add_sub',
    examples: [
      {
        id: 'ch3-mix-10series',
        source: 'Shikho ও ভিডিও ক্লাসের জনপ্রিয় বোর্ড MCQ',
        problem: '(10)₁₀ + (10)₈ + (10)₂ + (10)₁₆ = (?)₁₀',
        humanAnswer: '(36)₁₀',
        expectedDisplay: '36',
        steps: [
          ...enterBaseNSteps('DEC'),
          ...basePrefixSteps('DEC'),
          ...numberToSteps('10'),
          { key: 'ADD', label: '+' },
          ...basePrefixSteps('OCT'),
          ...numberToSteps('10'),
          { key: 'ADD', label: '+' },
          ...basePrefixSteps('BIN'),
          ...numberToSteps('10'),
          { key: 'ADD', label: '+' },
          ...basePrefixSteps('HEX'),
          ...numberToSteps('10'),
          { key: 'EQ', label: '=', note: 'ফলাফল ডেসিমালে ৩৬' },
        ],
      },
      {
        id: 'ch3-mix-58-1f',
        source: 'ভিডিও ক্লাস উদাহরণ (ভিন্ন ভিত্তির বিয়োগ)',
        problem: '(58)₁₀ থেকে একটি সংখ্যা বিয়োগ করলে (1F)₁₆ হয়; সংখ্যাটির বাইনারি মান কত?',
        humanAnswer: '(11011)₂',
        expectedDisplay: '0000000000011011',
        expectedMatch: '11011',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...basePrefixSteps('DEC'),
          ...numberToSteps('58'),
          { key: 'SUB', label: '-' },
          ...basePrefixSteps('HEX'),
          ...numberToSteps('1F'),
          { key: 'EQ', label: '=', note: 'ফলাফল সরাসরি বাইনারিতে' },
        ],
      },
      {
        id: 'ch3-book-q8',
        source: 'বই পৃষ্ঠা ১৬২ (অনুশীলনী ৮)',
        problem: '(1100)₂ + (1000)₂ এর বাইনারি যোগফল কত?',
        humanAnswer: '(10100)₂',
        expectedDisplay: '0000000000010100',
        expectedMatch: '10100',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('1100+1000'),
          { key: 'EQ', label: '=' },
        ],
      },
      {
        id: 'ch3-book-q37',
        source: 'বই পৃষ্ঠা ১৬৩ (অনুশীলনী ৩৭)',
        problem: 'হেক্সাডেসিমালে F ও 3 এর যোগফল কত? (ডেসিমালে অপশন)',
        humanAnswer: '(12)₁₆ বা (18)₁₀',
        expectedDisplay: '18',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('F+3'),
          { key: 'EQ', label: '=', note: 'হেক্সাডেসিমাল যোগফল 12' },
          baseToKey('DEC'),
        ],
      },
      {
        id: 'ch3-creative-jarif',
        source: 'বই পৃষ্ঠা ১৬৪ (সৃজনশীল প্রশ্ন ২: জারিফের নম্বর)',
        problem: 'জারিফ পেয়েছে (1000000)₂ ও (111)₈ এবং বন্ধু পেয়েছে (4E)₁₆; কে বেশি পেয়েছে ও পার্থক্য কত?',
        humanAnswer: 'বন্ধু (4E)₁₆ = 78, জারিফের (111)₈ = 73; পার্থক্য 5',
        expectedDisplay: '5',
        steps: [
          ...enterBaseNSteps('DEC'),
          ...basePrefixSteps('HEX'),
          ...numberToSteps('4E'),
          { key: 'SUB', label: '-' },
          ...basePrefixSteps('OCT'),
          ...numberToSteps('111'),
          { key: 'EQ', label: '=', note: '৭৮ - ৭৩ = ৫ বেশি পেয়েছে' },
        ],
      },
    ],
  },
  {
    id: 'ch3-frac-add-sub',
    chapterId: 'ch3-p1',
    order: 4,
    title: 'ভগ্নাংশ যুক্ত সংখ্যার যোগ ও বিয়োগ (ডিজিট ব্যালেন্স হ্যাক)',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'বাইনারি, অক্টাল বা হেক্সাডেসিমাল পয়েন্ট ওয়ালা সংখ্যার যোগ-বিয়োগ হাতে না করেই ক্যালকুলেটরে নির্ভুলভাবে করো!',
    howItWorks: [
      'ধাপ ১: দুইটি সংখ্যার রেডিক্স পয়েন্ট (.) এর পরের ডিজিট সংখ্যা দেখো।',
      'ধাপ ২: যেটিতে কম ডিজিট আছে তার একদম ডানে 0 বসিয়ে দুইটির পয়েন্টের পরের ডিজিট সংখ্যা সমান বানাও।',
      'ধাপ ৩: পয়েন্ট (.) বাদ দিয়ে ক্যালকুলেটরের BASE-N মোডে সংখ্যা দুটো যোগ বা বিয়োগ করো।',
      'ধাপ ৪: প্রাপ্ত উত্তরের ডান দিক থেকে ঠিক ওই সমান সংখ্যক ঘর আগে রেডিক্স পয়েন্ট (.) বসিয়ে দাও!',
    ],
    warning: 'বিয়োগের সময় ১ম সংখ্যা ছোট হলে উত্তর ২-এর পরিপূরক (নেগেটিভ) ফরমেটে আসবে; তাই বড় সংখ্যা থেকে ছোট সংখ্যা বিয়োগ করো। দুটি সংখ্যাই একই ভিত্তির হতে হবে।',
    generatorKind: 'frac_add_sub',
    examples: [
      {
        id: 'ch3-book-q52-add',
        source: 'বই পৃষ্ঠা ১৬১ (প্রশ্ন ৫২-i)',
        problem: '(1011.11)₂ ও (101.11)₂ সংখ্যা দুইটির যোগফল নির্ণয় করো।',
        humanAnswer: '(10001.10)₂',
        expectedDisplay: '0000000001000110',
        expectedMatch: '1000110',
        postNote: 'পয়েন্টের পর ২ ঘর ছিল, তাই 1000110 এর ডান থেকে ২ ঘর আগে পয়েন্ট বসালে = (10001.10)₂।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('101111+10111'),
          { key: 'EQ', label: '=', note: 'পয়েন্ট ছাড়া যোগফল 1000110' },
        ],
      },
      {
        id: 'ch3-book-q52-sub',
        source: 'বই পৃষ্ঠা ১৬১ (প্রশ্ন ৫২-ii)',
        problem: '(1011.11)₂ হতে (101.11)₂ বিয়োগ করো।',
        humanAnswer: '(0110.00)₂ বা (110.00)₂',
        expectedDisplay: '0000000000011000',
        expectedMatch: '11000',
        postNote: 'ডান থেকে ২ ঘর আগে পয়েন্ট বসালে সঠিক উত্তর = (110.00)₂।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('101111-10111'),
          { key: 'EQ', label: '=', note: 'পয়েন্ট ছাড়া বিয়োগফল 11000' },
        ],
      },
    ],
  },
  {
    id: 'ch3-ones-comp',
    chapterId: 'ch3-p1',
    order: 5,
    title: '১-এর পরিপূরক (1\'s Complement) নির্ণয়',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'SHIFT+3 থেকে Not( ব্যবহার করে ১-এর পরিপূরক যাচাই ও ৮/১৬-বিট ফলাফল পাঠ করো।',
    howItWorks: [
      'MODE → 4 (BASE-N) → BIN মোডে যাও।',
      'SHIFT → 3 চাপো এবং 5: Not( সিলেক্ট করো।',
      'সংখ্যাটি লিখে ) বন্ধনী দিয়ে = চাপো।',
      'মনে রাখবে: ক্যালকুলেটর সবসময় ১৬-বিটে Not করে, তাই ৮-বিট প্রশ্নের জন্য শুধু ডানদিকের শেষ ৮ বিট নেবে (আর ৪-বিট হলে শেষ ৪ বিট)।',
    ],
    warning: '৮-বিট রেজিস্টারের প্রশ্নে ১৬-বিট ফলাফলের বামের অতিরিক্ত ৮টি `1` বাদ দিয়ে ডানের ৮টি বিট নিতে হবে।',
    generatorKind: 'ones_complement',
    examples: [
      {
        id: 'ch3-ones-26',
        source: 'বই পৃষ্ঠা ১৪৫ (২৬-এর ১-এর পরিপূরক)',
        problem: '(26)₁₀ বা (00011010)₂ এর ৮-বিট রেজিস্টারে ১-এর পরিপূরক কত?',
        humanAnswer: '11100101',
        expectedDisplay: '1111111111100101',
        expectedMatch: '11100101',
        postNote: '১৬-বিট আউটপুটের শেষ ৮ বিট = 11100101।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...logicOpSteps('Not('),
          ...basePrefixSteps('DEC'),
          ...numberToSteps('26)'),
          { key: 'EQ', label: '=', note: '১-এর পরিপূরক ১৬-বিটে' },
        ],
      },
    ],
  },
  {
    id: 'ch3-twos-comp',
    chapterId: 'ch3-p1',
    order: 6,
    title: '২-এর পরিপূরক (2\'s Complement) ও পরিপূরক বিয়োগ',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'কম্পিউটার ঋণাত্মক সংখ্যাকে ২-এর পরিপূরকে রাখে — তাই DEC মোডে মাইনাস (-) লিখে BIN চাপলেই সাথে সাথে ২-এর পরিপূরক পাওয়া যায়!',
    howItWorks: [
      'পদ্ধতি ১ (সবচেয়ে দ্রুত): BASE-N → DEC মোডে গিয়ে `-সংখ্যা` (যেমন -26) লিখে = চাপো, তারপর BIN (log) চাপো!',
      'পদ্ধতি ২: SHIFT → 3 → 6: Neg(সংখ্যা) ব্যবহার করো।',
      '৮-বিট রেজিস্টার চাইলে ডানের শেষ ৮ বিট নাও; ১৬-বিট চাইলে পুরো ১৬ বিট নাও।',
      '২-এর পরিপূরক পদ্ধতিতে A - B যাচাই: শুধু A - B হিসাব করলেই বিয়োগফল ও নেগেটিভ হলে ২-এর পরিপূরক মান যাচাই হয়ে যায়!',
    ],
    generatorKind: 'twos_complement',
    examples: [
      {
        id: 'ch3-twos-26',
        source: 'বই পৃষ্ঠা ১৪৫ (উদাহরণ: 26-এর ২-এর পরিপূরক)',
        problem: '৮-বিট রেজিস্টারে (26)₁₀ এর ২-এর পরিপূরক গঠন (-26) নির্ণয় করো।',
        humanAnswer: '11100110',
        expectedDisplay: '1111111111100110',
        expectedMatch: '11100110',
        postNote: 'ডানের ৮ বিট = 11100110 (বইয়ের উত্তরের সাথে হুবহু মিলে যায়!)।',
        steps: [
          ...enterBaseNSteps('DEC'),
          { key: 'SUB', label: '-' },
          ...numberToSteps('26'),
          { key: 'EQ', label: '=', note: '-২৬ সেট করো' },
          baseToKey('BIN'),
        ],
      },
      {
        id: 'ch3-twos-9',
        source: 'বই পৃষ্ঠা ১৬৩ (অনুশীলনী ৩৫)',
        problem: '৮-বিট রেজিস্টারে "9" এর ২-এর পরিপূরক হলো—',
        humanAnswer: '11110111',
        expectedDisplay: '1111111111110111',
        expectedMatch: '11110111',
        postNote: '১৬-বিট BIN আউটপুটের শেষ ৮ বিট = 11110111।',
        steps: [
          ...enterBaseNSteps('DEC'),
          { key: 'SUB', label: '-' },
          ...numberToSteps('9'),
          { key: 'EQ', label: '=' },
          baseToKey('BIN'),
        ],
      },
      {
        id: 'ch3-twos-123-256',
        source: 'বই পৃষ্ঠা ১৫৯ (প্রশ্ন ৪৩)',
        problem: '১৬-বিট রেজিস্টারে 123 থেকে 256 বিয়োগফল কত?',
        humanAnswer: '1111111101111011 (বা -133)',
        expectedDisplay: '1111111101111011',
        steps: [
          ...enterBaseNSteps('DEC'),
          ...numberToSteps('123-256'),
          { key: 'EQ', label: '=', note: '-133 পাওয়া যাবে' },
          baseToKey('BIN'),
        ],
      },
    ],
  },
  {
    id: 'ch3-prev-next',
    chapterId: 'ch3-p1',
    order: 7,
    title: 'পূর্ববর্তী ও পরবর্তী সংখ্যা নির্ণয় (BIN / OCT / HEX)',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'যেকোনো সংখ্যা পদ্ধতিতে পরের সংখ্যা পেতে + 1 এবং আগের সংখ্যা পেতে - 1 চাপলেই ভুল হওয়ার কোনো সুযোগ নেই!',
    howItWorks: [
      'BASE-N মোডে গিয়ে প্রদত্ত ভিত্তি (OCT / HEX / BIN) সিলেক্ট করো।',
      'পরবর্তী সংখ্যা চাইলে: সংখ্যা + 1 = চাপো।',
      'পূর্ববর্তী সংখ্যা চাইলে: সংখ্যা - 1 = চাপো।',
    ],
    generatorKind: 'prev_next',
    examples: [
      {
        id: 'ch3-next-177',
        source: 'বই পৃষ্ঠা ১৬২ (অনুশীলনী ১৫)',
        problem: 'অক্টাল সংখ্যা পদ্ধতিতে (177)₈ এর পরবর্তী সংখ্যা কোনটি?',
        humanAnswer: '(200)₈',
        expectedDisplay: '00000000200',
        expectedMatch: '200',
        steps: [
          ...enterBaseNSteps('OCT'),
          ...numberToSteps('177+1'),
          { key: 'EQ', label: '=', note: 'অক্টাল ১৭৭-এর পরের সংখ্যা ২০০' },
        ],
      },
      {
        id: 'ch3-next-f',
        source: 'বই পৃষ্ঠা ১৬৩ (অনুশীলনী ২৩)',
        problem: 'হেক্সাডেসিমালে F এর পরের সংখ্যা কোনটি?',
        humanAnswer: '(10)₁₆',
        expectedDisplay: '00000010',
        expectedMatch: '10',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('F+1'),
          { key: 'EQ', label: '=' },
        ],
      },
      {
        id: 'ch3-prev-ff',
        source: 'ভিডিও ক্লাস উদাহরণ',
        problem: 'হেক্সাডেসিমালে (FF)₁₆ এর পূর্ববর্তী সংখ্যা কোনটি?',
        humanAnswer: '(FE)₁₆',
        expectedDisplay: '000000FE',
        expectedMatch: 'FE',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('FF-1'),
          { key: 'EQ', label: '=' },
        ],
      },
    ],
  },
  {
    id: 'ch3-series',
    chapterId: 'ch3-p1',
    order: 8,
    title: 'সংখ্যা পদ্ধতির ধারা ও অনুক্রম (Series & Sequence)',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'অক্টাল বা হেক্সাডেসিমাল অনুক্রমের পরবর্তী পদ বা n-তম পদ নির্ণয় — সাধারণ অন্তর বা অনুপাত ক্যালকুলেটরেই বের করো!',
    howItWorks: [
      'ধাপ ১: অনুক্রমের ভিত্তি অনুযায়ী BASE-N মোডে (যেমন HEX বা OCT) যাও।',
      'ধাপ ২: ২য় পদ − ১ম পদ এবং ৩য় পদ − ২য় পদ হিসাব করে দেখো পার্থক্য সমান (সমান্তর) নাকি অনুপাত সমান (গুণোত্তর)।',
      'ধাপ ৩: সমান্তর হলে সাধারণ অন্তর d যোগ করলেই পরবর্তী পদ পাওয়া যায়; অথবা n-তম পদ = প্রথম পদ + (n−1) × d হিসাব করো!',
    ],
    generatorKind: 'series_next',
    examples: [
      {
        id: 'ch3-ser-5-d-15',
        source: 'বোর্ড MCQ ও ভিডিও ক্লাস উদাহরণ',
        problem: 'হেক্সাডেসিমাল ধারা 5, D, 15, ... এর পরবর্তী সংখ্যা কত? (সাধারণ অন্তর D - 5 = 8)',
        humanAnswer: '(1D)₁₆',
        expectedDisplay: '0000001D',
        expectedMatch: '1D',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('D-5'),
          { key: 'EQ', label: '=', note: 'সাধারণ অন্তর = 8' },
          ...numberToSteps('15+'),
          { key: 'ANS', label: 'Ans', note: '৩য় পদ 15 + অন্তর Ans' },
          { key: 'EQ', label: '=', note: 'পরবর্তী পদ 1D' },
        ],
      },
      {
        id: 'ch3-ser-5th',
        source: 'ভিডিও ক্লাস উদাহরণ (n-তম পদ)',
        problem: 'হেক্সাডেসিমাল ধারা 5, D, 15, ... এর ৫ম পদ কত? [সূত্র: 5 + (5 - 1) × 8]',
        humanAnswer: '(25)₁₆',
        expectedDisplay: '00000025',
        expectedMatch: '25',
        steps: [
          ...enterBaseNSteps('HEX'),
          ...numberToSteps('5+(5-1)*8'),
          { key: 'EQ', label: '=', note: '৫ম পদ = 25 (হেক্স)' },
        ],
      },
    ],
  },
  {
    id: 'ch3-mul-div-mod',
    chapterId: 'ch3-p1',
    order: 9,
    title: 'গুণ, ভাগ (ভাগফল/ভাগশেষ) ও ভগ্নাংশ গুণের ডট-শিফট হ্যাক',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'বাইনারি/অক্টাল/হেক্সা পূর্ণসংখ্যা ও ভগ্নাংশ গুণ, এবং BASE-N মোডে পূর্ণসংখ্যা ভাগ থেকে ভাগশেষ বের করার কৌশল।',
    howItWorks: [
      'পূর্ণ সংখ্যা গুণ: BASE-N মোডে সরাসরি `A × B =` চাপো (ভিন্ন ভিত্তি হলে d/h/b/o প্রিফিক্স ব্যবহার করো)।',
      'ভগ্নাংশ গুণ হ্যাক: পয়েন্ট (.) ছাড়া সংখ্যা দুটো গুণ করো; তারপর দুই সংখ্যার পয়েন্টের পরের মোট ঘরের সমান ঘর গুণে গুণফলের ডান দিক থেকে পয়েন্ট বসাও!',
      'ভাগ সতর্কতা: BASE-N মোডে `A ÷ B` শুধু ভাগফলের পূর্ণ অংশ (Integer Quotient) দেয়। ভাগশেষ চাইলে `A - (A ÷ B) × B` হিসাব করো!',
    ],
    generatorKind: 'mul_div_mod',
    examples: [
      {
        id: 'ch3-mul-frac',
        source: 'ভিডিও ক্লাস উদাহরণ (ভগ্নাংশ গুণ)',
        problem: '(10.11)₂ × (1.1)₂ এর গুণফল কত? (মোট দশমিক ঘর ২+১ = ৩)',
        humanAnswer: '(100.001)₂',
        expectedDisplay: '0000000000100001',
        expectedMatch: '100001',
        postNote: 'পয়েন্ট ছাড়া 1011 × 11 = 100001। ডান থেকে ৩ ঘর আগে পয়েন্ট বসালে = (100.001)₂।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('1011*11'),
          { key: 'EQ', label: '=', note: 'ডট ছাড়া গুণফল 100001' },
        ],
      },
      {
        id: 'ch3-div-rem',
        source: 'ভাগফল ও ভাগশেষ হ্যাক',
        problem: '(1011)₂ কে (11)₂ দিয়ে ভাগ করলে ভাগফল ও ভাগশেষ কত?',
        humanAnswer: 'ভাগফল = (11)₂, ভাগশেষ = (10)₂',
        expectedDisplay: '0000000000000011',
        expectedMatch: '11',
        postNote: 'ভাগফল (11)₂। ভাগশেষ বের করতে 1011 - Ans × 11 চাপলে (10)₂ আসবে।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('1011/11'),
          { key: 'EQ', label: '=', note: 'পূর্ণ ভাগফল 11' },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 3 (PART 2): DIGITAL DEVICE & LOGIC GATES
  // =========================================================================
  {
    id: 'ch3-logic-gates',
    chapterId: 'ch3-p2',
    order: 1,
    title: 'লজিক গেট ও বিটওয়াইজ অপারেশন (AND, OR, XOR, XNOR, NAND, NOR)',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'SHIFT+3 (BASE) মেনু ব্যবহার করে সব মৌলিক ও যৌগিক গেটের আউটপুট সাথে সাথে যাচাই করো।',
    howItWorks: [
      'MODE → 4 → BIN মোডে যাও।',
      '১ম ইনপুট দিয়ে SHIFT → 3 চাপলে ১:and, ২:or, ৩:xor, ৪:xnor, ৫:Not(, ৬:Neg( দেখা যাবে।',
      'NAND গেট বের করতে: Not(A and B) চাপো এবং সর্বশেষ (ডানদিকের ১ম) বিটটি দেখো!',
      'NOR গেট বের করতে: Not(A or B) চাপো এবং ডানদিকের সর্বশেষ বিটটি দেখো!',
    ],
    warning: 'Not(0) দিলে ১৬-বিট `1111111111111111` আসে। এক-বিট লজিক গেট (0/1) যাচাইয়ের সময় শুধু একদম ডানের শেষ বিটটি (LSB) আউটপুট হিসেবে ধরবে!',
    generatorKind: 'logic_gate',
    examples: [
      {
        id: 'ch3-gate-xor',
        source: 'যৌগিক গেট (XOR অপারেশন)',
        problem: 'A = 1010 এবং B = 1100 হলে A ⊕ B (XOR) এর মান কত?',
        humanAnswer: '0110 (বা 110)',
        expectedDisplay: '0000000000000110',
        expectedMatch: '110',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('1010'),
          ...logicOpSteps('xor'),
          ...numberToSteps('1100'),
          { key: 'EQ', label: '=' },
        ],
      },
      {
        id: 'ch3-gate-nand',
        source: 'বোর্ড MCQ: সার্বজনীন NAND গেট যাচাই',
        problem: 'A = 1, B = 0 ইনপুটে NAND গেট (Not(1 and 0)) এর আউটপুট কত?',
        humanAnswer: '1 (শেষ বিট)',
        expectedDisplay: '1111111111111111',
        expectedMatch: '1',
        postNote: 'একদম ডানের শেষ বিট 1 — অর্থাৎ NAND আউটপুট 1।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...logicOpSteps('Not('),
          ...numberToSteps('1'),
          ...logicOpSteps('and'),
          ...numberToSteps('0)'),
          { key: 'EQ', label: '=' },
        ],
      },
    ],
  },
  {
    id: 'ch3-truth-table-4row',
    chapterId: 'ch3-p2',
    order: 2,
    title: 'সুপার হ্যাক: এক ক্লিকে ৪-রো সত্যক সারণি (Truth Table) যাচাই!',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'বুলিয়ান ফাংশন বা লজিক সার্কিটের চারটি সারির (00, 01, 10, 11) আউটপুট আলাদা আলাদা না করে একবারেই ৪-বিটে বের করো!',
    howItWorks: [
      '২-ইনপুটের ৪টি সারি হলো: (0,0), (0,1), (1,0), (1,1)।',
      'এগুলোকে কলাম ভেক্টর হিসেবে ধরো: A = 0011 এবং B = 0101 (বাম থেকে ডানে ৪টি সারি)।',
      'এবার BIN মোডে A-এর জায়গায় `0011` আর B-এর জায়গায় `0101` বসিয়ে সমীকরণটি লিখো!',
      'ফলাফলের ডানের শেষ ৪ বিটই হলো যথাক্রমে (0,0), (0,1), (1,0), (1,1) ইনপুটের সম্পূর্ণ সত্যক সারণি!',
    ],
    generatorKind: 'truth_table_4row',
    examples: [
      {
        id: 'ch3-tt-q71',
        source: 'বই পৃষ্ঠা ২১১ (প্রশ্ন ৭১ ও ৭২: সত্যক সারণি 1, 0, 0, 1)',
        problem: 'A=0011, B=0101 ধরে XNOR (A ⊙ B) এবং (A̅B̅ + AB) এর ৪-রো সত্যক সারণি মিলিয়ে দেখো।',
        humanAnswer: '1001 (অর্থাৎ X-NOR গেট!)',
        expectedDisplay: '1111111111111001',
        expectedMatch: '1001',
        postNote: 'শেষ ৪ বিট = 1, 0, 0, 1 — যা বইয়ের পৃষ্ঠা ২১১-এর সারণির সাথে হুবহু মিলে যায়!',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('0011'),
          ...logicOpSteps('xnor'),
          ...numberToSteps('0101'),
          { key: 'EQ', label: '=', note: 'শেষ ৪ বিট = 1001 (পুরো সত্যক সারণি!)' },
        ],
      },
      {
        id: 'ch3-tt-q68',
        source: 'বই পৃষ্ঠা ২১১ (প্রশ্ন ৬৮: লজিক সার্কিট যাচাই)',
        problem: 'চিত্রে X = AB̅ + A̅B (অর্থাৎ A xor B) হলে A=0011, B=0101-এ (A and Not(B)) or (Not(A) and B) এর সত্যক সারণি কত?',
        humanAnswer: '0110 (A=0,B=1 এবং A=1,B=0 এ আউটপুট 1)',
        expectedDisplay: '0000000000000110',
        expectedMatch: '0110',
        postNote: 'ডানের ৪ বিট = 0, 1, 1, 0। অর্থাৎ (0,1) এবং (1,0) ইনপুটের জন্য X = 1।',
        steps: [
          ...enterBaseNSteps('BIN'),
          ...numberToSteps('(0011'),
          ...logicOpSteps('and'),
          ...logicOpSteps('Not('),
          ...numberToSteps('0101))'),
          ...logicOpSteps('or'),
          ...numberToSteps('('),
          ...logicOpSteps('Not('),
          ...numberToSteps('0011)'),
          ...logicOpSteps('and'),
          ...numberToSteps('0101)'),
          { key: 'EQ', label: '=', note: '৪-রো সারণি: 0110' },
        ],
      },
    ],
  },
  {
    id: 'ch3-encoder-adder',
    chapterId: 'ch3-p2',
    order: 3,
    title: 'এনকোডার, ডিকোডার ও অ্যাডার বিট হিসাব',
    modeBadge: 'MODE 1 & 4',
    summary: 'এনকোডারের আউটপুট লাইন সংখ্যা log₂(N) এবং ডিকোডারের আউটপুট 2ⁿ হিসাব করো COMP মোডে।',
    howItWorks: [
      'N ইনপুট লাইন বিশিষ্ট এনকোডারের আউটপুট লাইন = log₂(N) (ক্যালকুলেটরে `log□■` বাটন দিয়ে `log₂(N)` চাপো)।',
      'n ইনপুট বিশিষ্ট ডিকোডারের আউটপুট লাইন = 2ⁿ।',
      'Half Adder: Sum = A ⊕ B (`xor`), Carry = A · B (`and`) — BASE-N মোডে যাচাই করো।',
    ],
    generatorKind: 'encoder_bits',
    examples: [
      {
        id: 'ch3-enc-16',
        source: 'বই পৃষ্ঠা ২১১ (অনুশীলনী ৬৪)',
        problem: '১৬ লাইন Encoder এর ক্ষেত্রে আউটপুট লাইন কয়টি হবে?',
        humanAnswer: '৪টি (log₂(16) = 4)',
        expectedDisplay: '4',
        steps: [
          ...enterCompSteps(),
          { key: 'LOG2', label: 'log□■', note: 'লগ বেস ফাংশন' },
          ...numberToSteps('2,16)'),
          { key: 'EQ', label: '=' },
        ],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 5: C PROGRAMMING
  // =========================================================================
  {
    id: 'ch5-bitwise',
    chapterId: 'ch5',
    order: 1,
    title: 'C প্রোগ্রামের বিটওয়াইজ অপারেটর (&, |, ^, ~) যাচাই',
    modeBadge: 'MODE 4: BASE-N',
    summary: 'C-এর printf("%d", a & b) বা a ^ b ধরনের MCQ সরাসরি BASE-N মোডের DEC রেখেই সলভ করো!',
    howItWorks: [
      'MODE → 4 (BASE-N) → DEC মোডে থাকো।',
      'C-এর `&` মানে `and`, `|` মানে `or`, `^` মানে `xor`, `~` মানে `Not(`।',
      'সরাসরি DEC মোডেই `12 and 10 =` চাপলে ডেসিমাল আউটপুট দেখাবে!',
    ],
    examples: [
      {
        id: 'ch5-bw-and',
        source: 'C প্রোগ্রাম আউটপুট নির্ণয়',
        problem: 'int a = 12, b = 10; printf("%d", a & b); এর আউটপুট কত?',
        humanAnswer: '8',
        expectedDisplay: '8',
        steps: [
          ...enterBaseNSteps('DEC'),
          ...numberToSteps('12'),
          ...logicOpSteps('and'),
          ...numberToSteps('10'),
          { key: 'EQ', label: '=' },
        ],
      },
    ],
  },
  {
    id: 'ch5-series-fact',
    chapterId: 'ch5',
    order: 2,
    title: 'C লুপ ধারার যোগফল (Σ), ফ্যাক্টরিয়াল (x!) ও মডুলাস (%)',
    modeBadge: 'MODE 1: COMP',
    summary: 'বইয়ের for/while লুপের ধারার যোগফল, ফ্যাক্টরিয়াল এবং `%` ভাগশেষ অপারেটর ক্যালকুলেটরেই যাচাই করো।',
    howItWorks: [
      'ধারার যোগফল (যেমন 2²+4²+...+N²): COMP মোডে `SHIFT + log□■` দিয়ে `Σ(` আনো, ভেতরে রাশি লিখে (যেমন `(2X)²`, X=1 থেকে ৪) হিসাব করো।',
      'ফ্যাক্টরিয়াল (N!): সংখ্যা লিখে `SHIFT + x⁻¹ (x!)` চাপো।',
      'মডুলাস (A % B): BASE-N মোডে `A - (A ÷ B) × B` চাপলেই নির্ভুল ভাগশেষ পাবে!',
    ],
    generatorKind: 'c_series_fact',
    examples: [
      {
        id: 'ch5-book-sq',
        source: 'বই পৃষ্ঠা ৩৩২ (প্রশ্ন ২৫: 2²+4²+6²+...+N²)',
        problem: 'N = 8 হলে 2² + 4² + 6² + 8² ধারার যোগফল কত? [Σ((2X)², X=1..4)]',
        humanAnswer: '120',
        expectedDisplay: '120',
        steps: [
          ...enterCompSteps(),
          { key: 'SHIFT', label: 'SHIFT' },
          { key: 'LOG2', label: 'Σ(' },
          ...numberToSteps('(2X)'),
          { key: 'X2', label: 'x²' },
          ...numberToSteps(',1,4)'),
          { key: 'EQ', label: '=' },
        ],
      },
      {
        id: 'ch5-book-fact',
        source: 'বই পৃষ্ঠা ৩৩২ (প্রশ্ন ২৬: ফ্যাক্টরিয়াল)',
        problem: 'n = 6 এর জন্য ফ্যাক্টরিয়াল প্রোগ্রামের আউটপুট (6!) কত?',
        humanAnswer: '720',
        expectedDisplay: '720',
        steps: [
          ...enterCompSteps(),
          ...numberToSteps('6'),
          { key: 'SHIFT', label: 'SHIFT' },
          { key: 'X_INV', label: 'x! (x⁻¹)' },
          { key: 'EQ', label: '=' },
        ],
      },
      {
        id: 'ch5-mod-hack',
        source: 'বই পৃষ্ঠা ৩৩২ (প্রশ্ন ২৭: n % 2 জোড়-বিজোড় ও % হ্যাক)',
        problem: 'C-তে 29 % 6 এর মান (ভাগশেষ) ক্যালকুলেটরে কীভাবে বের করবে? [29 - (29 ÷ 6) × 6]',
        humanAnswer: '5',
        expectedDisplay: '5',
        steps: [
          ...enterBaseNSteps('DEC'),
          ...numberToSteps('29-(29/6)*6'),
          { key: 'EQ', label: '=' },
        ],
      },
    ],
  },
];

// =========================================================================
// Book & Board MCQ Practice Bank
// =========================================================================
export const MCQ_BANK: McqQuestion[] = [
  {
    id: 'mcq-1',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬২, প্রশ্ন ১',
    question: '(4C)₁₆ এর বাইনারি সংখ্যা হলো—',
    options: ['11001100', '01001100', '01001010', '01001101'],
    correctIndex: 1,
    hackHint: 'BASE-N → HEX মোডে 4C = লিখে BIN বাটন চাপো।',
    expectedDisplay: '0000000001001100',
    steps: [...enterBaseNSteps('HEX'), ...numberToSteps('4C'), { key: 'EQ', label: '=' }, baseToKey('BIN')],
  },
  {
    id: 'mcq-2',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬২, প্রশ্ন ২',
    question: 'বাইনারিতে একটি বইয়ের দাম (1001011)₂ হলে ডেসিমালে কত?',
    options: ['70', '75', '78', '80'],
    correctIndex: 1,
    hackHint: 'BASE-N → BIN মোডে 1001011 = লিখে DEC বাটন চাপো।',
    expectedDisplay: '75',
    steps: [...enterBaseNSteps('BIN'), ...numberToSteps('1001011'), { key: 'EQ', label: '=' }, baseToKey('DEC')],
  },
  {
    id: 'mcq-3',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬২, প্রশ্ন ৩',
    question: 'দশমিকে 94 হলে হেক্সাডেসিমালে হবে—',
    options: ['5E', '5F', '6E', '6F'],
    correctIndex: 0,
    hackHint: 'BASE-N → DEC মোডে 94 = লিখে HEX বাটন চাপো।',
    expectedDisplay: '0000005E',
    steps: [...enterBaseNSteps('DEC'), ...numberToSteps('94'), { key: 'EQ', label: '=' }, baseToKey('HEX')],
  },
  {
    id: 'mcq-4',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬২, প্রশ্ন ৮',
    question: '(1100)₂ + (1000)₂ এর বাইনারি সংখ্যার যোগফল কত?',
    options: ['10110', '10100', '1100', '10101'],
    correctIndex: 1,
    hackHint: 'BASE-N → BIN মোডে সরাসরি 1100 + 1000 = চাপো।',
    expectedDisplay: '0000000000010100',
    steps: [...enterBaseNSteps('BIN'), ...numberToSteps('1100+1000'), { key: 'EQ', label: '=' }],
  },
  {
    id: 'mcq-5',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬২, প্রশ্ন ১৫',
    question: 'অক্টাল সংখ্যা পদ্ধতিতে 177 এর পরবর্তী সংখ্যা কোনটি?',
    options: ['100', '170', '200', '270'],
    correctIndex: 2,
    hackHint: 'BASE-N → OCT মোডে 177 + 1 = চাপো।',
    expectedDisplay: '00000000200',
    steps: [...enterBaseNSteps('OCT'), ...numberToSteps('177+1'), { key: 'EQ', label: '=' }],
  },
  {
    id: 'mcq-6',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬৩, প্রশ্ন ৩৫',
    question: '৮-বিট রেজিস্টারে "9" এর ২-এর পরিপূরক হলো—',
    options: ['00101111', '11111000', '11010011', '11110111'],
    correctIndex: 3,
    hackHint: 'BASE-N → DEC মোডে -9 = লিখে BIN চাপো এবং শেষ ৮ বিট দেখো (সঠিক উত্তর 11110111)।',
    expectedDisplay: '1111111111110111',
    steps: [...enterBaseNSteps('DEC'), { key: 'SUB', label: '-' }, ...numberToSteps('9'), { key: 'EQ', label: '=' }, baseToKey('BIN')],
  },
  {
    id: 'mcq-7',
    chapterId: 'ch3-p2',
    source: 'বই পৃষ্ঠা ২১১, প্রশ্ন ৬৪',
    question: '১৬ লাইন Encoder এর ক্ষেত্রে আউটপুট লাইন কয়টি হবে?',
    options: ['২টি', '৩টি', '৪টি', '৮টি'],
    correctIndex: 2,
    hackHint: 'COMP মোডে logbase(2, 16) = চাপো।',
    expectedDisplay: '4',
    steps: [...enterCompSteps(), { key: 'LOG2', label: 'log□■' }, ...numberToSteps('2,16)'), { key: 'EQ', label: '=' }],
  },
  {
    id: 'mcq-8',
    chapterId: 'ch3-p2',
    source: 'বই পৃষ্ঠা ২১১, প্রশ্ন ৭১',
    question: 'সত্যক সারণির আউটপুট (1, 0, 0, 1) হলে এটি কোন গেইটের?',
    options: ['AND', 'OR', 'Ex-OR', 'Ex-NOR'],
    correctIndex: 3,
    hackHint: 'BIN মোডে A=0011, B=0101 দিয়ে xnor চেক করলে শেষ ৪ বিট 1001 পাওয়া যায়!',
    expectedDisplay: '1111111111111001',
    steps: [...enterBaseNSteps('BIN'), ...numberToSteps('0011'), ...logicOpSteps('xnor'), ...numberToSteps('0101'), { key: 'EQ', label: '=' }],
  },
  {
    id: 'mcq-9',
    chapterId: 'ch3-p1',
    source: 'বই পৃষ্ঠা ১৬৩, প্রশ্ন ২৬',
    question: 'সিগমার রোল হেক্সাডেসিমালে 3D হলে দশমিক পদ্ধতিতে কত হবে?',
    options: ['61', '71', '81', '91'],
    correctIndex: 0,
    hackHint: 'BASE-N → HEX মোডে 3D = লিখে DEC চাপো।',
    expectedDisplay: '61',
    steps: [...enterBaseNSteps('HEX'), ...numberToSteps('3D'), { key: 'EQ', label: '=' }, baseToKey('DEC')],
  },
];

// =========================================================================
// Dynamic Custom Problem Keystroke Builders
// =========================================================================

export function buildIntConvertSteps(value: string, fromBase: BaseMode, toBase: BaseMode): SimStep[] {
  const steps: SimStep[] = [
    ...enterBaseNSteps(fromBase),
    ...numberToSteps(value, `${fromBase} সংখ্যা`),
    { key: 'EQ', label: '=', note: `${fromBase} মান সেট করো` },
  ];
  if (toBase !== fromBase) {
    steps.push(baseToKey(toBase));
  }
  return steps;
}

export function buildFracToDecSteps(intPart: string, fracPart: string, fromBase: BaseMode): { steps: SimStep[]; fracDigits: number } {
  const combined = `${intPart.trim()}${fracPart.trim()}`;
  const n = fracPart.trim().length;
  const radix = fromBase === 'BIN' ? '2' : fromBase === 'OCT' ? '8' : '16';
  const steps: SimStep[] = [
    ...enterBaseNSteps(fromBase),
    ...numberToSteps(combined, 'পয়েন্ট ছাড়া ডিজিট'),
    { key: 'EQ', label: '=', note: 'পয়েন্ট ছাড়া ইনপুট দাও' },
    baseToKey('DEC'),
    ...enterCompSteps(),
    { key: 'ANS', label: 'Ans', note: 'পূর্বের ডেসিমাল মান আনো' },
    { key: 'DIV', label: '÷' },
    ...numberToSteps(`${radix}^${n}`),
    { key: 'EQ', label: '=', note: `পয়েন্টের পর ${n} ঘর তাই ${radix}^${n} দিয়ে ভাগ` },
  ];
  return { steps, fracDigits: n };
}

export function buildMixedBaseSteps(
  aVal: string,
  aBase: BaseMode,
  op: '+' | '-',
  bVal: string,
  bBase: BaseMode,
  outBase: BaseMode
): SimStep[] {
  return [
    ...enterBaseNSteps(outBase),
    ...basePrefixSteps(aBase),
    ...numberToSteps(aVal),
    { key: op === '+' ? 'ADD' : 'SUB', label: op },
    ...basePrefixSteps(bBase),
    ...numberToSteps(bVal),
    { key: 'EQ', label: '=', note: `ফলাফল ${outBase}-এ দেখাও` },
  ];
}

export function buildFracAddSubSteps(
  aStr: string,
  bStr: string,
  op: '+' | '-',
  base: BaseMode
): { steps: SimStep[]; fracDigits: number; paddedA: string; paddedB: string } {
  const [aInt = '0', aFrac = ''] = aStr.trim().toUpperCase().split('.');
  const [bInt = '0', bFrac = ''] = bStr.trim().toUpperCase().split('.');
  const fracDigits = Math.max(aFrac.length, bFrac.length);
  const padAFrac = aFrac.padEnd(fracDigits, '0');
  const padBFrac = bFrac.padEnd(fracDigits, '0');
  const rawA = `${aInt}${padAFrac}`;
  const rawB = `${bInt}${padBFrac}`;
  return {
    fracDigits,
    paddedA: `${aInt}.${padAFrac}`,
    paddedB: `${bInt}.${padBFrac}`,
    steps: [
      ...enterBaseNSteps(base),
      ...numberToSteps(rawA),
      { key: op === '+' ? 'ADD' : 'SUB', label: op },
      ...numberToSteps(rawB),
      { key: 'EQ', label: '=', note: `পয়েন্ট ছাড়া হিসাব (শেষে ডান থেকে ${fracDigits} ঘর আগে পয়েন্ট বসাবে)` },
    ],
  };
}

export function buildTwosCompSteps(decValue: number): SimStep[] {
  const abs = Math.abs(Math.trunc(decValue));
  return [
    ...enterBaseNSteps('DEC'),
    ...(decValue >= 0 ? [{ key: 'SUB' as KeyId, label: '-', note: '২-এর পরিপূরক মানে নেগেটিভ মান' }] : []),
    ...numberToSteps(String(abs)),
    { key: 'EQ', label: '=' },
    baseToKey('BIN'),
  ];
}

export function buildOnesCompSteps(decOrBin: string, inputBase: 'DEC' | 'BIN'): SimStep[] {
  return [
    ...enterBaseNSteps('BIN'),
    ...logicOpSteps('Not('),
    ...(inputBase === 'DEC' ? basePrefixSteps('DEC') : []),
    ...numberToSteps(decOrBin),
    { key: 'RPAREN', label: ')' },
    { key: 'EQ', label: '=', note: 'ডানের ৮/১৬ বিট লক্ষ্য করো' },
  ];
}

export function buildPrevNextSteps(val: string, base: BaseMode, dir: 'prev' | 'next'): SimStep[] {
  return [
    ...enterBaseNSteps(base),
    ...numberToSteps(val),
    { key: dir === 'next' ? 'ADD' : 'SUB', label: dir === 'next' ? '+' : '-' },
    { key: '1', label: '1' },
    { key: 'EQ', label: '=' },
  ];
}

export function buildSeriesNextSteps(t1: string, t2: string, t3: string, base: BaseMode): SimStep[] {
  return [
    ...enterBaseNSteps(base),
    ...numberToSteps(t2),
    { key: 'SUB', label: '-' },
    ...numberToSteps(t1),
    { key: 'EQ', label: '=', note: 'সাধারণ অন্তর বের করো' },
    ...numberToSteps(t3),
    { key: 'ADD', label: '+' },
    { key: 'ANS', label: 'Ans', note: '৩য় পদ + সাধারণ অন্তর' },
    { key: 'EQ', label: '=', note: '৪র্থ পদ (পরবর্তী সংখ্যা)' },
  ];
}

export function buildLogicGateSteps(a: string, b: string, gate: 'AND' | 'OR' | 'XOR' | 'XNOR' | 'NAND' | 'NOR'): SimStep[] {
  if (gate === 'NAND' || gate === 'NOR') {
    return [
      ...enterBaseNSteps('BIN'),
      ...logicOpSteps('Not('),
      ...numberToSteps(a),
      ...logicOpSteps(gate === 'NAND' ? 'and' : 'or'),
      ...numberToSteps(b),
      { key: 'RPAREN', label: ')' },
      { key: 'EQ', label: '=', note: 'এক-বিট হলে ডানের শেষ বিটটি উত্তর' },
    ];
  }
  const map: Record<'AND' | 'OR' | 'XOR' | 'XNOR', 'and' | 'or' | 'xor' | 'xnor'> = {
    AND: 'and',
    OR: 'or',
    XOR: 'xor',
    XNOR: 'xnor',
  };
  return [
    ...enterBaseNSteps('BIN'),
    ...numberToSteps(a),
    ...logicOpSteps(map[gate]),
    ...numberToSteps(b),
    { key: 'EQ', label: '=' },
  ];
}

export function buildTruthTable4RowSteps(gate: 'AND' | 'OR' | 'XOR' | 'XNOR' | 'NAND' | 'NOR'): SimStep[] {
  return buildLogicGateSteps('0011', '0101', gate);
}
