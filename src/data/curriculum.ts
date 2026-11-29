import type { ChallengeScenario, ModuleId } from '../types/simulation';

export interface BilingualText {
  bn: string;
  en: string;
}

export interface FingerStep {
  fingerBn: string;
  fingerEn: string;
  quantityBn: string;
  quantityEn: string;
  instructionBn: string;
  instructionEn: string;
  colorHex: string;
}

export interface QuizQuestion {
  id: string;
  questionBn: string;
  questionEn: string;
  options: {
    id: string;
    labelBn: string;
    labelEn: string;
  }[];
  correctId: string;
  feedbackBn: string;
  feedbackEn: string;
}

export interface ModuleCurriculum {
  id: ModuleId;
  shortTitleBn: string;
  shortTitleEn: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  definitionBn: string;
  definitionEn: string;
  fingerSteps: FingerStep[];
  realWorldBn: string;
  realWorldEn: string;
  commonMistakeBn: string;
  commonMistakeEn: string;
  theoryVsVisualBn: string;
  theoryVsVisualEn: string;
  quizzes: QuizQuestion[];
}

export const CURRICULUM: Record<ModuleId, ModuleCurriculum> = {
  corkscrew: {
    id: 'corkscrew',
    shortTitleBn: 'A. কর্কস্ক্রু নিয়ম',
    shortTitleEn: 'A. Corkscrew Rule',
    titleBn: 'ম্যাক্সওয়েলের কর্কস্ক্রু নিয়ম (Maxwell’s Corkscrew Rule)',
    titleEn: "Maxwell's Corkscrew Rule (Right-Hand Grip Rule)",
    subtitleBn: 'সোজা পরিবাহীতে প্রচলিত বিদ্যুৎ প্রবাহ (I) এবং বৃত্তাকার চৌম্বক ক্ষেত্র (B)',
    subtitleEn: 'Conventional current (I) in a straight wire & circular magnetic field (B)',
    definitionBn:
      'একটি ডানহাতি কর্কস্ক্রুকে (Right-handed Corkscrew) যদি সোজা তারের প্রচলিত বিদ্যুৎ প্রবাহের (Conventional Current, I) দিকে সামনে এগিয়ে দেওয়া হয়, তবে স্ক্রুটির ঘূর্ণনের দিক তারটির চারপাশে সৃষ্ট বৃত্তাকার চৌম্বক ক্ষেত্রের (Magnetic Field, B) দিক নির্দেশ করে।',
    definitionEn:
      'If a right-handed corkscrew is turned so that it advances in the direction of conventional current (I), the direction of rotation of the screw gives the direction of the circular magnetic field lines (B) around the wire.',
    fingerSteps: [
      {
        fingerBn: 'ডান হাতের বৃদ্ধাঙ্গুলি / স্ক্রুর অগ্রগতি',
        fingerEn: 'Right Thumb / Screw Advance',
        quantityBn: 'বিদ্যুৎ প্রবাহ (Current, I)',
        quantityEn: 'Conventional Current (I)',
        instructionBn:
          'আপনার ডান হাতের বৃদ্ধাঙ্গুলি (Thumb) তার বরাবর প্রচলিত বিদ্যুৎ প্রবাহের (+ থেকে -) দিকে রাখুন।',
        instructionEn:
          'Point your right thumb (or advance the corkscrew) along the direction of conventional current (+ to -).',
        colorHex: '#F59E0B',
      },
      {
        fingerBn: 'বাঁকানো আঙুলসমূহ / স্ক্রুর ঘূর্ণন',
        fingerEn: 'Curled Fingers / Screw Rotation',
        quantityBn: 'চৌম্বক ক্ষেত্র (Magnetic Field, B)',
        quantityEn: 'Magnetic Field (B)',
        instructionBn:
          'বাকি চারটি আঙুল তারটিকে যেভাবে জড়িয়ে ধরে, বা ডানহাতি স্ক্রু যেদিকে ঘোরে, সেটিই চৌম্বক ক্ষেত্রের (B) দিক। প্রবাহের দিকে তাকিয়ে থাকলে এটি ঘড়ির কাঁটার দিকে (CW), আর উপর থেকে দেখলে বিপরীত দিকে (CCW) ঘোরে।',
        instructionEn:
          'The curl of your remaining fingers—matching the rotation of the advancing right-handed screw—shows the circular magnetic field (B) tangent around the wire.',
        colorHex: '#06B6D4',
      },
    ],
    realWorldBn:
      'তড়িৎচুম্বক (Electromagnet), ট্রান্সফরমারের কয়েল এবং অ্যাম্পিয়ারের সার্কিটাল ল (Ampère’s Law) ব্যবহার করে উচ্চ-প্রবাহ বাসবার (High-current busbar) থেকে সৃষ্ট চৌম্বক ক্ষেত্র নির্ণয়ে এটি ব্যবহৃত হয়।',
    realWorldEn:
      'Used in designing electromagnets, solenoid coils, current-clamp meters, and mapping magnetic fields around high-current power busbars.',
    commonMistakeBn:
      'ভুল সতর্কতা: কর্কস্ক্রু নিয়মটি চৌম্বক ক্ষেত্র (B)-এর দিক দেয়, তড়িৎ ক্ষেত্র (E)-এর নয়! এছাড়া এখানে প্রচলিত বিদ্যুৎ প্রবাহ (Conventional Current: ধনাত্মক চার্জের প্রবাহের দিক) ধরা হয়, ইলেকট্রনের প্রবাহের দিক নয়।',
    commonMistakeEn:
      'Warning: This rule gives the Magnetic Field (B), NOT the Electric Field (E)! Always align the screw with conventional current (+ to -), which is opposite to electron flow.',
    theoryVsVisualBn:
      'তাত্ত্বিক পদার্থবিজ্ঞানে চৌম্বক ক্ষেত্র স্থানজুড়ে অবিচ্ছিন্ন ভেক্টর ক্ষেত্র (B ∝ I × r̂)। ৩ডি মডেলে সহজে বোঝার জন্য কয়েকটি বিচ্ছিন্ন বৃত্তাকার বলয় (Field rings) এবং একটি দৃশ্যমান ব্রাস কর্কস্ক্রু ব্যবহার করা হয়েছে।',
    theoryVsVisualEn:
      'In theory, B is a continuous 3D vector field filling all space around the wire (Biot-Savart law). The discrete rings and brass corkscrew here are visual teaching aids representing tangent directions.',
    quizzes: [
      {
        id: 'cs-1',
        questionBn:
          'তারের মধ্য দিয়ে প্রচলিত বিদ্যুৎ প্রবাহ (I) উপরের দিকে (+Y) হলে, উপর থেকে (+Y থেকে নিচে) তাকালে চৌম্বক ক্ষেত্র (B) কোন দিকে ঘুরবে?',
        questionEn:
          'When conventional current (I) flows upward (+Y), which way does the magnetic field (B) circulate when viewed from directly above?',
        options: [
          { id: 'ccw', labelBn: 'ঘড়ির কাঁটার বিপরীতে (CCW)', labelEn: 'Counter-Clockwise (CCW)' },
          { id: 'cw', labelBn: 'ঘড়ির কাঁটার দিকে (CW)', labelEn: 'Clockwise (CW)' },
          { id: 'up', labelBn: 'তারের সমান্তরালে উপরে (+Y)', labelEn: 'Straight Up (+Y)' },
        ],
        correctId: 'ccw',
        feedbackBn:
          'সঠিক! ডান হাতের বৃদ্ধাঙ্গুলি +Y (উপরে) দিকে রাখলে আঙুলগুলো উপর থেকে দেখলে ঘড়ির কাঁটার বিপরীত (CCW) দিকে বাঁকে।',
        feedbackEn:
          'Correct! With your right thumb pointing upward (+Y), your fingers curl counter-clockwise (CCW) when viewed from above.',
      },
      {
        id: 'cs-2',
        questionBn: 'ম্যাক্সওয়েলের কর্কস্ক্রু নিয়ম কোন ভেক্টর রাশির দিক নির্ণয় করে?',
        questionEn: "Which physical field's direction does Maxwell's Corkscrew Rule determine?",
        options: [
          { id: 'E', labelBn: 'তড়িৎ ক্ষেত্র (Electric Field, E)', labelEn: 'Electric Field (E)' },
          { id: 'B', labelBn: 'চৌম্বক ক্ষেত্র (Magnetic Field, B)', labelEn: 'Magnetic Field (B)' },
          { id: 'g', labelBn: 'মহাকর্ষীয় বল (Gravity)', labelEn: 'Gravitational Force' },
        ],
        correctId: 'B',
        feedbackBn:
          'একদম ঠিক! এটি প্রবাহবাহী তারের চারপাশের চৌম্বক ক্ষেত্রের (B) দিক নির্ণয় করে, তড়িৎ ক্ষেত্র (E) নয়।',
        feedbackEn:
          'Exact! It determines the circular Magnetic Field (B) around a current-carrying conductor—never the Electric Field (E).',
      },
      {
        id: 'cs-3',
        questionBn: 'তারে বিদ্যুৎ প্রবাহের মান (Magnitude) দ্বিগুণ করলে কী ঘটে?',
        questionEn: 'What happens if you double the current magnitude in the wire?',
        options: [
          {
            id: 'rev',
            labelBn: 'চৌম্বক ক্ষেত্রের দিক উল্টে যায়',
            labelEn: 'Magnetic field direction reverses',
          },
          {
            id: 'str',
            labelBn: 'চৌম্বক ক্ষেত্রের প্রাবল্য দ্বিগুণ হয়, দিক একই থাকে',
            labelEn: 'Magnetic field strength doubles; direction stays unchanged',
          },
          {
            id: 'zero',
            labelBn: 'চৌম্বক ক্ষেত্র শূন্য হয়ে যায়',
            labelEn: 'Magnetic field becomes zero',
          },
        ],
        correctId: 'str',
        feedbackBn:
          'সঠিক! B = μ₀I / (2πr), তাই I দ্বিগুণ হলে B-এর মান দ্বিগুণ হয়; দিক তখনই উল্টায় যখন প্রবাহের অভিমুখ বদলানো হয়।',
        feedbackEn:
          'Correct! Since B = μ₀I / (2πr), doubling I doubles the field magnitude without changing its direction.',
      },
    ],
  },

  'fleming-right': {
    id: 'fleming-right',
    shortTitleBn: 'B. ডান-হাত (জেনারেটর)',
    shortTitleEn: 'B. Right-Hand (Gen)',
    titleBn: 'ফ্লেমিং-এর ডান-হাত নিয়ম — জেনারেটর নিয়ম (Second Right-Hand Rule)',
    titleEn: "Fleming's Right-Hand Rule — Generator Rule (Second Right-Hand Rule)",
    subtitleBn: 'চৌম্বক ক্ষেত্রে পরিবাহীর গতি (v) থেকে আবিষ্ট প্রচলিত তড়িৎ প্রবাহ (Induced I)',
    subtitleEn: 'Conductor motion (v) across magnetic field (B) producing induced current (I)',
    definitionBn:
      'ডান হাতের বৃদ্ধাঙ্গুলি, তর্জনী ও মধ্যমাকে পরস্পরের সাথে সমকোণে (90°) প্রসারিত করলে: তর্জনী চৌম্বক ক্ষেত্র (B: উত্তর থেকে দক্ষিণ), বৃদ্ধাঙ্গুলি পরিবাহীর গতির দিক (v) নির্দেশ করলে, মধ্যমা আবিষ্ট প্রচলিত বিদ্যুৎ প্রবাহের (Induced Current, I) দিক নির্দেশ করবে। অনেক পাঠ্যক্রমে এটি "দ্বিতীয় ডান-হাত নিয়ম" (Second Right-Hand Rule) নামেও পরিচিত।',
    definitionEn:
      'Stretch the thumb, forefinger, and middle finger of your RIGHT hand mutually perpendicular (90°): Forefinger = Magnetic Field (B, North to South), Thumb = Conductor Motion (v), then Middle Finger = Induced Conventional Current (I). Also called the "Second Right-Hand Rule" in many physics curricula.',
    fingerSteps: [
      {
        fingerBn: 'ডান হাতের বৃদ্ধাঙ্গুলি (Thumb)',
        fingerEn: 'Right Thumb',
        quantityBn: 'পরিবাহীর গতি (Motion, v)',
        quantityEn: 'Conductor Motion (v)',
        instructionBn: 'ধাপ ১: ডান হাতের বৃদ্ধাঙ্গুলিটি পরিবাহী দণ্ডটি যেদিকে নড়ছে (v), সেদিকে স্থির করুন।',
        instructionEn: 'Step 1: Point your RIGHT thumb in the direction the conducting rod moves (v).',
        colorHex: '#10B981',
      },
      {
        fingerBn: 'ডান হাতের তর্জনী (Forefinger)',
        fingerEn: 'Right Forefinger',
        quantityBn: 'চৌম্বক ক্ষেত্র (Field, B: N → S)',
        quantityEn: 'Magnetic Field (B: N → S)',
        instructionBn: 'ধাপ ২: তর্জনীকে চুম্বকের উত্তর (N) মেরু থেকে দক্ষিণ (S) মেরুর দিকে (B) প্রসারিত করুন।',
        instructionEn: 'Step 2: Point your forefinger along the magnetic field from North (N) to South (S).',
        colorHex: '#06B6D4',
      },
      {
        fingerBn: 'ডান হাতের মধ্যমা (Middle Finger)',
        fingerEn: 'Right Middle Finger',
        quantityBn: 'আবিষ্ট বিদ্যুৎ প্রবাহ (Induced I)',
        quantityEn: 'Induced Current (I)',
        instructionBn:
          'ধাপ ৩: তর্জনী ও বৃদ্ধাঙ্গুলির সাথে লম্বভাবে রাখা মধ্যমা তখন আবিষ্ট প্রচলিত প্রবাহের (I = v × B) দিক দেখাবে।',
        instructionEn:
          'Step 3: Your middle finger, perpendicular to both, automatically points along the induced conventional current (I ∝ v × B).',
        colorHex: '#F59E0B',
      },
    ],
    realWorldBn:
      'বৈদ্যুতিক জেনারেটর (AC/DC Generator), জলবিদ্যুৎ কেন্দ্রের টারবাইন, এবং সাইকেলের ডায়নামোতে যান্ত্রিক গতি থেকে বিদ্যুৎ উৎপাদনে ফ্লেমিং-এর ডান-হাত নিয়ম কাজ করে।',
    realWorldEn:
      'Powers electric generators in hydroelectric/wind turbines, automotive alternators, and bicycle dynamos where mechanical motion induces electricity.',
    commonMistakeBn:
      'ভুল সতর্কতা: জেনারেটরের (বিদ্যুৎ উৎপাদন) জন্য বাম হাত ব্যবহার করবেন না! বাম হাত মোটরের (বল/গতি বের করতে), আর ডান হাত জেনারেটরের (আবিষ্ট প্রবাহ বের করতে) জন্য। এছাড়া পরিবাহী যদি চৌম্বক ক্ষেত্রের সমান্তরালে চলে, তবে কোনো প্রবাহ আবিষ্ট হয় না।',
    commonMistakeEn:
      'Warning: Do NOT mix up Left and Right hands! Use the Right Hand for Generators (motion → induced current) and Left Hand for Motors (current → force). Also, motion parallel to B induces zero current.',
    theoryVsVisualBn:
      'তাত্ত্বিকভাবে পরিবাহীর মুক্ত চার্জগুলোর ওপর লরেঞ্জ বল q(v × B) কাজ করে তড়িচ্চালক শক্তি (EMF) সৃষ্টি করে। ৩ডি হাতের মডেলটি তিনটি লম্ব ভেক্টরের সম্পর্ককে (ভেক্টর ক্রস গুণন) মনে রাখার ভিজ্যুয়াল কৌশল।',
    theoryVsVisualEn:
      'Theoretically, motional EMF arises from magnetic Lorentz force q(v × B) pushing charges along the rod. The 3D hand triad is a mnemonic tool matching that exact cross product.',
    quizzes: [
      {
        id: 'fr-1',
        questionBn: 'জেনারেটরে আবিষ্ট বিদ্যুৎ প্রবাহের দিক নির্ণয়ে কোন নিয়ম ব্যবহৃত হয়?',
        questionEn: 'Which rule determines the direction of induced current in a generator?',
        options: [
          {
            id: 'right',
            labelBn: 'ফ্লেমিং-এর ডান-হাত নিয়ম (Second Right-Hand Rule)',
            labelEn: "Fleming's Right-Hand Rule (Second Right-Hand Rule)",
          },
          {
            id: 'left',
            labelBn: 'ফ্লেমিং-এর বাম-হাত নিয়ম',
            labelEn: "Fleming's Left-Hand Rule",
          },
          {
            id: 'cork',
            labelBn: 'কর্কস্ক্রু নিয়ম',
            labelEn: 'Corkscrew Rule',
          },
        ],
        correctId: 'right',
        feedbackBn:
          'সঠিক! ফ্লেমিং-এর ডান-হাত নিয়ম (Generator Rule / Second Right-Hand Rule) আবিষ্ট প্রবাহের দিক দেয়।',
        feedbackEn:
          "Correct! Fleming's Right-Hand Rule (Generator / Second Right-Hand Rule) finds induced current.",
      },
      {
        id: 'fr-2',
        questionBn:
          'উত্তর (N) মেরু বামে এবং দক্ষিণ (S) মেরু ডানে (B = +X) থাকলে, পরিবাহী উপরের দিকে (+Y) চললে আবিষ্ট প্রবাহ কোন দিকে হবে?',
        questionEn:
          'With N on the left and S on the right (B = +X), if the rod moves upward (+Y), which way is the induced current?',
        options: [
          { id: '-Z', labelBn: 'স্ক্রিনের ভেতরের দিকে (-Z)', labelEn: 'Into the Screen (-Z)' },
          { id: '+Z', labelBn: 'স্ক্রিনের বাইরের দিকে (+Z)', labelEn: 'Out of the Screen (+Z)' },
          { id: '+X', labelBn: 'ডানদিকে (+X)', labelEn: 'Right (+X)' },
        ],
        correctId: '-Z',
        feedbackBn:
          'সঠিক! ডান হাতের বৃদ্ধাঙ্গুলি উপরে (+Y) ও তর্জনী ডানে (+X) রাখলে মধ্যমা ভেতরের দিকে (-Z) নির্দেশ করে (v × B = +Y × +X = -Z)।',
        feedbackEn:
          'Correct! Right thumb up (+Y) and forefinger right (+X) puts your middle finger into the screen (-Z), matching v × B.',
      },
      {
        id: 'fr-3',
        questionBn: 'যদি পরিবাহী দণ্ডটি চৌম্বক ক্ষেত্রের সমান্তরালে (N থেকে S বরাবর) চলে, তবে কী হবে?',
        questionEn: 'What happens if the conductor moves parallel to the magnetic field (along N to S)?',
        options: [
          {
            id: 'max',
            labelBn: 'সর্বোচ্চ বিদ্যুৎ আবিষ্ট হবে',
            labelEn: 'Maximum current is induced',
          },
          {
            id: 'zero',
            labelBn: 'কোনো বিদ্যুৎ আবিষ্ট হবে না (শূন্য)',
            labelEn: 'Zero current is induced',
          },
          {
            id: 'rev',
            labelBn: 'চুম্বকের মেরু উল্টে যাবে',
            labelEn: 'Magnet poles flip',
          },
        ],
        correctId: 'zero',
        feedbackBn:
          'ঠিক! পরিবাহী তখনই বিদ্যুৎ আবিষ্ট করে যখন সেটি চৌম্বক ক্ষেত্র রেখাকে ছেদ করে (v × B ≠ 0)। সমান্তরালে চললে v × B = 0 হয়।',
        feedbackEn:
          'Correct! Induced EMF depends on v × B, which is zero when motion is parallel to B.',
      },
    ],
  },

  'fleming-left': {
    id: 'fleming-left',
    shortTitleBn: 'C. বাম-হাত (মোটর)',
    shortTitleEn: 'C. Left-Hand (Motor)',
    titleBn: 'ফ্লেমিং-এর বাম-হাত নিয়ম — মোটর নিয়ম (Motor Rule)',
    titleEn: "Fleming's Left-Hand Rule — Motor Rule",
    subtitleBn: 'চৌম্বক ক্ষেত্রে তড়িৎবাহী পরিবাহীর ওপর ক্রিয়াশীল বল (F = I L × B)',
    subtitleEn: 'Magnetic force (F) acting on a current-carrying conductor inside a field (B)',
    definitionBn:
      'বাম হাতের বৃদ্ধাঙ্গুলি, তর্জনী ও মধ্যমাকে পরস্পরের সাথে সমকোণে (90°) প্রসারিত করলে: তর্জনী চৌম্বক ক্ষেত্র (B: উত্তর থেকে দক্ষিণ) এবং মধ্যমা প্রচলিত বিদ্যুৎ প্রবাহ (I) নির্দেশ করলে, বৃদ্ধাঙ্গুলি পরিবাহীর ওপর ক্রিয়াশীল চৌম্বক বল বা গতির (Force/Motion, F) দিক নির্দেশ করে।',
    definitionEn:
      'Stretch the thumb, forefinger, and middle finger of your LEFT hand mutually perpendicular (90°): Forefinger = Magnetic Field (B, N to S), Middle Finger = Conventional Current (I), then Thumb = Force / Motion direction (F) on the conductor.',
    fingerSteps: [
      {
        fingerBn: 'বাম হাতের তর্জনী (Forefinger)',
        fingerEn: 'Left Forefinger',
        quantityBn: 'চৌম্বক ক্ষেত্র (Field, B: N → S)',
        quantityEn: 'Magnetic Field (B: N → S)',
        instructionBn: 'ধাপ ১: বাম হাতের তর্জনী চুম্বকের উত্তর (N) থেকে দক্ষিণ (S) মেরুর দিকে (B) রাখুন।',
        instructionEn: 'Step 1: Point your LEFT forefinger along the magnetic field from North (N) to South (S).',
        colorHex: '#06B6D4',
      },
      {
        fingerBn: 'বাম হাতের মধ্যমা (Middle Finger)',
        fingerEn: 'Left Middle Finger',
        quantityBn: 'প্রচলিত বিদ্যুৎ প্রবাহ (Current, I)',
        quantityEn: 'Conventional Current (I)',
        instructionBn: 'ধাপ ২: বাম হাতের মধ্যমা পরিবাহী দণ্ডে প্রবাহিত প্রচলিত বিদ্যুতের (I) দিকে স্থাপন করুন।',
        instructionEn: 'Step 2: Point your LEFT middle finger in the direction of conventional current (I).',
        colorHex: '#F59E0B',
      },
      {
        fingerBn: 'বাম হাতের বৃদ্ধাঙ্গুলি (Thumb)',
        fingerEn: 'Left Thumb',
        quantityBn: 'চৌম্বক বল / গতি (Force, F)',
        quantityEn: 'Force / Motion (F)',
        instructionBn:
          'ধাপ ৩: তর্জনী ও মধ্যমার সাথে সমকোণে থাকা বৃদ্ধাঙ্গুলি পরিবাহীটির ওপর ক্রিয়াশীল বলের (F = I L × B) দিক দেখাবে।',
        instructionEn:
          'Step 3: Your LEFT thumb automatically points in the direction of the magnetic force (F = I L × B) pushing the rod.',
        colorHex: '#EF4444',
      },
    ],
    realWorldBn:
      'বৈদ্যুতিক মোটর (ফ্যান, ইলেকট্রিক গাড়ি, ড্রিল মেশিন), লাউডস্পিকারের ভয়েস কয়েল (Voice Coil), এবং গ্যালভানোমিটারে তড়িৎ শক্তি থেকে যান্ত্রিক গতি সৃষ্টিতে এটি ব্যবহৃত হয়।',
    realWorldEn:
      'Drives electric motors (EV traction motors, fans, industrial pumps), loudspeaker voice coils, and analog moving-coil galvanometers.',
    commonMistakeBn:
      'ভুল সতর্কতা: বাম হাতের মধ্যমা প্রচলিত প্রবাহের (I: + থেকে -) দিকে রাখতে হবে, ইলেকট্রন প্রবাহের দিকে নয়। এবং মনে রাখবেন এটি চৌম্বক বল (I L × B), তড়িৎ ক্ষেত্রের বল (qE) নয়।',
    commonMistakeEn:
      'Warning: Align the middle finger with conventional current (+ to -), NOT electron drift. Also remember this force is magnetic (I L × B), not electric (qE).',
    theoryVsVisualBn:
      'তাত্ত্বিকভাবে পরিবাহী দণ্ডের প্রতিটি চলমান চার্জের ওপর সম্মিলিত লরেঞ্জ বল F = I(L × B) কাজ করে। ৩ডি দৃশ্যে পরিবাহী দণ্ডটি রেলের ওপর দিয়ে ঐ বলের দিকেই সরে গিয়ে গতিকে স্পষ্ট করে তোলে।',
    theoryVsVisualEn:
      'Physically, the macroscopic force F = I(L × B) is the sum of Lorentz forces on moving charges in the wire. In the 3D lab, the rod accelerates along its rails in the exact predicted force direction.',
    quizzes: [
      {
        id: 'fl-1',
        questionBn: 'বৈদ্যুতিক মোটরে পরিবাহীর ওপর ক্রিয়াশীল বলের দিক কোন নিয়ম দ্বারা নির্ণয় করা হয়?',
        questionEn: 'Which rule gives the direction of force on a current-carrying wire in a motor?',
        options: [
          {
            id: 'left',
            labelBn: 'ফ্লেমিং-এর বাম-হাত নিয়ম',
            labelEn: "Fleming's Left-Hand Rule",
          },
          {
            id: 'right',
            labelBn: 'ফ্লেমিং-এর ডান-হাত নিয়ম',
            labelEn: "Fleming's Right-Hand Rule",
          },
          {
            id: 'cork',
            labelBn: 'কর্কস্ক্রু নিয়ম',
            labelEn: 'Corkscrew Rule',
          },
        ],
        correctId: 'left',
        feedbackBn: 'সঠিক! ফ্লেমিং-এর বাম-হাত নিয়ম (Motor Rule) মোটরের বল/গতির দিক নির্ণয় করে।',
        feedbackEn: "Correct! Fleming's Left-Hand Rule (Motor Rule) predicts the force direction.",
      },
      {
        id: 'fl-2',
        questionBn:
          'চৌম্বক ক্ষেত্র B ডানদিকে (+X) এবং প্রবাহ I আপনার দিকে অর্থাৎ বাইরে (+Z) হলে, দণ্ডের ওপর বল (F) কোন দিকে হবে?',
        questionEn:
          'If magnetic field B points right (+X) and conventional current I points out toward you (+Z), which way is Force (F)?',
        options: [
          { id: '+Y', labelBn: 'উপরের দিকে (+Y)', labelEn: 'Upward (+Y)' },
          { id: '-Y', labelBn: 'নিচের দিকে (-Y)', labelEn: 'Downward (-Y)' },
          { id: '-X', labelBn: 'বামদিকে (-X)', labelEn: 'Left (-X)' },
        ],
        correctId: '+Y',
        feedbackBn:
          'একদম ঠিক! বাম হাতের তর্জনী ডানে (+X) এবং মধ্যমা বাইরে (+Z) রাখলে বৃদ্ধাঙ্গুলি উপরে (+Y) নির্দেশ করে। (I × B = +Z × +X = +Y)',
        feedbackEn:
          'Exact! Left forefinger right (+X) and middle finger out (+Z) points your left thumb upward (+Y), matching I × B.',
      },
      {
        id: 'fl-3',
        questionBn: 'প্রবাহের দিক এবং চুম্বকের মেরু দুটোই একসাথে উল্টে দিলে বলের (F) দিকের কী পরিবর্তন হয়?',
        questionEn: 'If BOTH the current direction AND the magnet poles are reversed, what happens to Force (F)?',
        options: [
          {
            id: 'same',
            labelBn: 'বলের দিক অপরিবর্তিত থাকে',
            labelEn: 'Force direction stays the same',
          },
          {
            id: 'flip',
            labelBn: 'বলের দিক উল্টে যায়',
            labelEn: 'Force direction reverses',
          },
          {
            id: 'zero',
            labelBn: 'বল শূন্য হয়ে যায়',
            labelEn: 'Force becomes zero',
          },
        ],
        correctId: 'same',
        feedbackBn:
          'সঠিক! (-I) × (-B) = +(I × B)। দুটি ঋণাত্মক চিহ্ন মিলে বলের দিক আগের মতোই থাকে!',
        feedbackEn: 'Correct! (-I) × (-B) = +(I × B), so reversing both keeps the force in the same direction.',
      },
    ],
  },

  'fields-lorentz': {
    id: 'fields-lorentz',
    shortTitleBn: 'D. তড়িৎ ও লরেঞ্জ বল',
    shortTitleEn: 'D. E-Field & Lorentz',
    titleBn: 'তড়িৎ ক্ষেত্র (F = qE) ও চৌম্বক লরেঞ্জ বল (F = q(v × B))',
    titleEn: 'Electric Field Force (F = qE) & Magnetic Lorentz Force (F = q(v × B))',
    subtitleBn: 'ধনাত্মক (+q) ও ঋণাত্মক (-q) চার্জের ওপর তড়িৎ বল এবং বেগের সাথে লম্ব চৌম্বক বলের পার্থক্য',
    subtitleEn: 'Comparing electric force along/opposite E with magnetic cross-product force q(v × B)',
    definitionBn:
      '১) তড়িৎ বল (F_E = qE): তড়িৎ ক্ষেত্র রেখা (+) থেকে (-) দিকে যায়। ধনাত্মক চার্জ (+q) ক্ষেত্রের দিকে (E) এবং ঋণাত্মক চার্জ (-q) বিপরীত দিকে (-E) বল অনুভব করে। ২) চৌম্বক লরেঞ্জ বল (F_B = q(v × B)): গতিশীল চার্জের ওপর বল বেগ (v) ও চৌম্বক ক্ষেত্র (B) উভয়ের সাথে লম্ব; ডান-হাত ক্রস-গুণন (v × B) নিয়ম +q এর দিক দেয় এবং -q এর জন্য তা উল্টে যায়।',
    definitionEn:
      '1) Electric Force (F_E = qE): Electric field lines run from (+) to (-); +q feels force along E, while -q feels force opposite E. 2) Magnetic Force (F_B = q(v × B)): Force on a moving charge is perpendicular to both v and B; the right-hand cross-product (v × B) gives F for +q and reverses for -q.',
    fingerSteps: [
      {
        fingerBn: 'তড়িৎ ক্ষেত্র নিয়ম (F_E = qE)',
        fingerEn: 'Electric Force Rule (F_E = qE)',
        quantityBn: 'তড়িৎ ক্ষেত্র (E: + → -)',
        quantityEn: 'Electric Field (E: + → -)',
        instructionBn:
          'তড়িৎ বলের জন্য কোনো হাতের নিয়ম বা ক্রস-গুণনের প্রয়োজন নেই! +q হলে F সর্বদা E-এর দিকে, এবং -q হলে E-এর ঠিক বিপরীত দিকে।',
        instructionEn:
          'Electric force needs NO hand rule! +q accelerates directly along E (+ to -), while -q accelerates directly opposite to E.',
        colorHex: '#8B5CF6',
      },
      {
        fingerBn: 'ডান-হাত ক্রস-গুণন (v × B): আঙুলগুলো v থেকে B',
        fingerEn: 'Right-Hand Cross Product (v × B): Fingers v → B',
        quantityBn: 'বেগ (v) ও চৌম্বক ক্ষেত্র (B)',
        quantityEn: 'Velocity (v) & Magnetic Field (B)',
        instructionBn:
          'চৌম্বক লরেঞ্জ বলের ক্ষেত্রে ডান হাতের চারটি আঙুলকে বেগ (v) থেকে চৌম্বক ক্ষেত্রের (B) দিকে ক্ষুদ্র কোণে বাঁকান।',
        instructionEn:
          'For magnetic force, curl your RIGHT-hand fingers from velocity (v) toward magnetic field (B) through the smaller angle.',
        colorHex: '#10B981',
      },
      {
        fingerBn: 'ডান হাতের বৃদ্ধাঙ্গুলি (চার্জের চিহ্নসহ)',
        fingerEn: 'Right Thumb (with Charge Sign q)',
        quantityBn: 'চৌম্বক বল (F_B = q(v × B))',
        quantityEn: 'Magnetic Lorentz Force (F_B)',
        instructionBn:
          'ধনাত্মক চার্জ (+q) হলে বৃদ্ধাঙ্গুলি (v × B) বলের (F) দিক দেখাবে। ঋণাত্মক চার্জ (-q) হলে বলটি বৃদ্ধাঙ্গুলির ঠিক বিপরীত দিকে হবে!',
        instructionEn:
          'Your right thumb gives F for a positive charge (+q). For a negative charge (-q), reverse the thumb direction!',
        colorHex: '#EF4444',
      },
    ],
    realWorldBn:
      'তড়িৎ ক্ষেত্র ক্যাপাসিটর, ইঙ্কজেট প্রিন্টার এবং কণা ত্বরকে (Particle Accelerator) চার্জকে ত্বরান্বিত করতে ব্যবহৃত হয়; আর চৌম্বক লরেঞ্জ বল সাইক্লোট্রন, ভর বর্ণালীবীক্ষণ (Mass Spectrometer) ও পৃথিবীর চৌম্বকমণ্ডলে (Aurora) কণাকে বাঁকিয়ে দিতে কাজ করে।',
    realWorldEn:
      'Electric fields accelerate particles in capacitors and particle accelerators; magnetic Lorentz forces steer beams in cyclotrons, mass spectrometers, and Earth’s magnetosphere (auroras).',
    commonMistakeBn:
      'ভুল সতর্কতা: কখনোই চৌম্বক ক্ষেত্রের ডান-হাত/বাম-হাত নিয়মকে তড়িৎ ক্ষেত্রের (E) জন্য প্রয়োগ করবেন না! তড়িৎ ক্ষেত্র স্থির চার্জের ওপরও E বরাবর বল দেয়, কিন্তু চৌম্বক ক্ষেত্র কেবল গতিশীল (v ≠ 0 এবং v ∦ B) চার্জের ওপর v ও B উভয়ের লম্ব দিকে বল প্রয়োগ করে।',
    commonMistakeEn:
      'Warning: NEVER apply magnetic cross-product/hand rules to Electric Fields (E)! Electric fields push even stationary charges along/opposite E, whereas magnetic fields only push moving charges (v ∦ B) perpendicular to v and B.',
    theoryVsVisualBn:
      'তড়িৎ ক্ষেত্রে F_E = qE কণার গতিশক্তি বাড়ায়; কিন্তু চৌম্বক বল F_B = q(v × B) সর্বদা বেগের সাথে লম্ব হওয়ায় এটি কোনো কাজ করে না, কেবল পথটিকে বৃত্তাকার বা হেলিকাল করে। ৩ডি দৃশ্যে আপনি সরাসরি বেগ ভেক্টর (v) টেনে এই পরিবর্তন দেখতে পারবেন।',
    theoryVsVisualEn:
      'Electric force does work and changes speed; magnetic force is always perpendicular to v, doing zero work and curving the path. Drag the green velocity handle in 3D to test any angle!',
    quizzes: [
      {
        id: 'flz-1',
        questionBn: 'তড়িৎ ক্ষেত্র (E) ডানদিকে (+X) থাকলে একটি ইলেকট্রন (-q) কোন দিকে বল অনুভব করবে?',
        questionEn: 'If an electric field (E) points right (+X), which way does an electron (-q) feel force?',
        options: [
          { id: '-X', labelBn: 'বামদিকে (-X), E-এর বিপরীতে', labelEn: 'Left (-X), opposite to E' },
          { id: '+X', labelBn: 'ডানদিকে (+X), E-এর দিকে', labelEn: 'Right (+X), along E' },
          { id: '+Y', labelBn: 'উপরের দিকে (+Y), E-এর লম্বে', labelEn: 'Upward (+Y), perpendicular to E' },
        ],
        correctId: '-X',
        feedbackBn:
          'সঠিক! F_E = qE, যেহেতু ইলেকট্রনের চার্জ ঋণাত্মক (q < 0), তাই বল তড়িৎ ক্ষেত্র E-এর বিপরীত দিকে (-X) কাজ করে।',
        feedbackEn: 'Correct! Since q < 0 for an electron, F_E = qE points opposite to E (-X).',
      },
      {
        id: 'flz-2',
        questionBn:
          'একটি প্রোটন (+q) বাইরের দিকে (+Z) বেগে (v) চলার সময় ডানদিকে (+X) থাকা চৌম্বক ক্ষেত্রে (B) প্রবেশ করলে বল (F_B) কোন দিকে হবে?',
        questionEn:
          'A proton (+q) moves out (+Z) into a magnetic field pointing right (+X). Which way is the magnetic force F_B?',
        options: [
          { id: '+Y', labelBn: 'উপরের দিকে (+Y)', labelEn: 'Upward (+Y)' },
          { id: '-Y', labelBn: 'নিচের দিকে (-Y)', labelEn: 'Downward (-Y)' },
          { id: '+X', labelBn: 'ডানদিকে (+X)', labelEn: 'Right (+X)' },
        ],
        correctId: '+Y',
        feedbackBn:
          'সঠিক! ডান হাতে v (+Z) থেকে B (+X) দিকে আঙুল বাঁকালে বৃদ্ধাঙ্গুলি উপরে (+Y) থাকে। যেহেতু q > 0, তাই F_B = +Y।',
        feedbackEn: 'Correct! Curling right-hand fingers from v (+Z) to B (+X) points the thumb upward (+Y).',
      },
      {
        id: 'flz-3',
        questionBn: 'কোন অবস্থায় একটি চার্জিত কণার ওপর চৌম্বক বল F_B = q(v × B) শূন্য হয়?',
        questionEn: 'When is the magnetic Lorentz force F_B = q(v × B) equal to zero on a charged particle?',
        options: [
          {
            id: 'par',
            labelBn: 'যখন কণাটি স্থির থাকে অথবা v ও B সমান্তরাল হয়',
            labelEn: 'When the charge is stationary OR v is parallel to B',
          },
          {
            id: 'perp',
            labelBn: 'যখন v এবং B পরস্পর লম্ব (90°) হয়',
            labelEn: 'When v and B are perpendicular (90°)',
          },
          {
            id: 'neg',
            labelBn: 'যখন চার্জটি ঋণাত্মক হয়',
            labelEn: 'Whenever the charge is negative',
          },
        ],
        correctId: 'par',
        feedbackBn:
          'একদম ঠিক! |F_B| = |q|vB sinθ; তাই v = 0 অথবা θ = 0° / 180° (v ∥ B) হলে চৌম্বক বল শূন্য হয়।',
        feedbackEn:
          'Exact! Since |F_B| = |q|vB sinθ, the magnetic force vanishes when v = 0 or when v is parallel/antiparallel to B.',
      },
    ],
  },
};

export const CHALLENGES: ChallengeScenario[] = [
  {
    id: 'ch-cs-1',
    module: 'corkscrew',
    targetSymbol: 'B',
    questionBn:
      'তারে প্রচলিত বিদ্যুৎ প্রবাহ (I) নিচের দিকে (-Y) যাচ্ছে। উপর থেকে তাকালে চৌম্বক ক্ষেত্র (B) কোন দিকে ঘুরবে?',
    questionEn:
      'Current (I) flows downward (-Y) in the wire. Viewed from above, which way does magnetic field (B) rotate?',
    options: ['CW_TOP', 'CCW_TOP'],
    correctDirection: 'CW_TOP',
    explanationBn:
      'প্রবাহ নিচের দিকে (-Y) হলে ডানহাতি কর্কস্ক্রুকে নিচে নামাতে ঘড়ির কাঁটার দিকে (CW) ঘোরাতে হয়।',
    explanationEn:
      'To advance a right-handed corkscrew downward (-Y), you turn it clockwise (CW) when viewed from above.',
    patchState: {
      module: 'corkscrew',
      wireCurrentDir: -1,
    },
  },
  {
    id: 'ch-cs-2',
    module: 'corkscrew',
    targetSymbol: 'B',
    questionBn:
      'তারে প্রচলিত বিদ্যুৎ প্রবাহ (I) উপরের দিকে (+Y) যাচ্ছে। উপর থেকে তাকালে চৌম্বক ক্ষেত্র (B) কোন দিকে ঘুরবে?',
    questionEn:
      'Current (I) flows upward (+Y) in the wire. Viewed from above, which way does magnetic field (B) rotate?',
    options: ['CCW_TOP', 'CW_TOP'],
    correctDirection: 'CCW_TOP',
    explanationBn:
      'বৃদ্ধাঙ্গুলি উপরের দিকে (+Y) রাখলে ডান হাতের আঙুলগুলো উপর থেকে দেখলে ঘড়ির কাঁটার বিপরীতে (CCW) ঘোরে।',
    explanationEn:
      'Pointing your right thumb upward (+Y), your fingers curl counter-clockwise (CCW) viewed from above.',
    patchState: {
      module: 'corkscrew',
      wireCurrentDir: 1,
    },
  },
  {
    id: 'ch-fr-1',
    module: 'fleming-right',
    targetSymbol: 'I',
    questionBn:
      'উত্তর (N) মেরু ডানে ও দক্ষিণ (S) মেরু বামে (B = -X)। পরিবাহী দণ্ডটি উপরের দিকে (+Y) নড়লে আবিষ্ট প্রবাহ (I) কোন দিকে হবে?',
    questionEn:
      'North pole is on the right and South on the left (B = -X). The rod moves upward (+Y). Predict induced current (I):',
    options: ['+Z', '-Z', '+X', '-X'],
    correctDirection: '+Z',
    explanationBn:
      'ডান হাতের তর্জনী বামে (-X) ও বৃদ্ধাঙ্গুলি উপরে (+Y) ধরলে মধ্যমা বাইরের দিকে (+Z) নির্দেশ করে। (v × B = +Y × -X = +Z)',
    explanationEn:
      'Right forefinger left (-X) and thumb up (+Y) aims your middle finger out of the screen (+Z).',
    patchState: {
      module: 'fleming-right',
      poleConfig: 'N-right',
      genMotionDir: 'up',
    },
  },
  {
    id: 'ch-fr-2',
    module: 'fleming-right',
    targetSymbol: 'I',
    questionBn:
      'উত্তর (N) মেরু বামে ও দক্ষিণ (S) মেরু ডানে (B = +X)। পরিবাহী দণ্ডটি নিচের দিকে (-Y) নামলে আবিষ্ট প্রবাহ (I) কোন দিকে হবে?',
    questionEn:
      'North pole is on the left and South on the right (B = +X). The rod moves downward (-Y). Predict induced current (I):',
    options: ['+Z', '-Z', '+Y', '-Y'],
    correctDirection: '+Z',
    explanationBn:
      'ডান হাতের তর্জনী ডানে (+X) ও বৃদ্ধাঙ্গুলি নিচে (-Y) রাখলে মধ্যমা বাইরের দিকে (+Z) আসে। (-Y × +X = +Z)',
    explanationEn:
      'Right forefinger right (+X) and thumb down (-Y) aims your middle finger out toward you (+Z).',
    patchState: {
      module: 'fleming-right',
      poleConfig: 'N-left',
      genMotionDir: 'down',
    },
  },
  {
    id: 'ch-fl-1',
    module: 'fleming-left',
    targetSymbol: 'F',
    questionBn:
      'উত্তর (N) মেরু বামে (B = +X) এবং প্রবাহ (I) ভেতরের দিকে (-Z)। ফ্লেমিং-এর বাম-হাত নিয়মে পরিবাহী দণ্ডে বল (F) কোন দিকে কাজ করবে?',
    questionEn:
      'North pole is on the left (B = +X) and current (I) goes into the screen (-Z). Predict magnetic force (F):',
    options: ['+Y', '-Y', '+Z', '-Z'],
    correctDirection: '-Y',
    explanationBn:
      'বাম হাতের তর্জনী ডানে (+X) ও মধ্যমা ভেতরে (-Z) রাখলে বৃদ্ধাঙ্গুলি নিচের দিকে (-Y) নির্দেশ করে।',
    explanationEn:
      'Left forefinger right (+X) and middle finger into screen (-Z) points your left thumb downward (-Y).',
    patchState: {
      module: 'fleming-left',
      poleConfig: 'N-left',
      motorCurrentDir: '-z',
    },
  },
  {
    id: 'ch-fl-2',
    module: 'fleming-left',
    targetSymbol: 'F',
    questionBn:
      'উত্তর (N) মেরু ডানে (B = -X) এবং প্রবাহ (I) বাইরের দিকে (+Z)। পরিবাহী দণ্ডে বল (F) কোন দিকে কাজ করবে?',
    questionEn:
      'North pole is on the right (B = -X) and current (I) comes out of the screen (+Z). Predict magnetic force (F):',
    options: ['+Y', '-Y', '+X', '-X'],
    correctDirection: '-Y',
    explanationBn:
      'বাম হাতের তর্জনী বামে (-X) ও মধ্যমা বাইরে (+Z) রাখলে বৃদ্ধাঙ্গুলি নিচের দিকে (-Y) নির্দেশ করে। (+Z × -X = -Y)',
    explanationEn:
      'Left forefinger left (-X) and middle finger out (+Z) points your left thumb downward (-Y).',
    patchState: {
      module: 'fleming-left',
      poleConfig: 'N-right',
      motorCurrentDir: '+z',
    },
  },
  {
    id: 'ch-el-1',
    module: 'fields-lorentz',
    targetSymbol: 'F',
    questionBn:
      'তড়িৎ ক্ষেত্র E ডানদিকে (+X) নির্দেশ করছে। একটি ঋণাত্মক চার্জ (-q) এখানে রাখলে তড়িৎ বল (F_E) কোন দিকে হবে?',
    questionEn:
      'Electric field E points right (+X). Which direction does the electric force (F_E) push a negative charge (-q)?',
    options: ['+X', '-X', '+Y', '-Y'],
    correctDirection: '-X',
    explanationBn:
      'তড়িৎ বল F_E = qE। চার্জ ঋণাত্মক (-q) হওয়ায় বলটি E-এর বিপরীত দিকে অর্থাৎ বামদিকে (-X) কাজ করবে।',
    explanationEn:
      'For F_E = qE with a negative charge (-q), the electric force points directly opposite E (-X).',
    patchState: {
      module: 'fields-lorentz',
      fieldSubMode: 'electric',
      platePolarity: 'pos-left',
      chargeSign: -1,
    },
  },
  {
    id: 'ch-lor-1',
    module: 'fields-lorentz',
    targetSymbol: 'F',
    questionBn:
      'একটি ঋণাত্মক চার্জ (-q) বাইরের দিকে (+Z) বেগে চলছে এবং চৌম্বক ক্ষেত্র B ডানদিকে (+X)। লরেঞ্জ বল F_B = q(v × B) কোন দিকে হবে?',
    questionEn:
      'A negative charge (-q) moves out (+Z) in a magnetic field pointing right (+X). Predict Lorentz force F_B = q(v × B):',
    options: ['+Y', '-Y', '+X', 'ZERO'],
    correctDirection: '-Y',
    explanationBn:
      'ডান-হাত নিয়মে v × B = (+Z) × (+X) = +Y (উপরে)। কিন্তু চার্জ ঋণাত্মক (-q) হওয়ায় লরেঞ্জ বল ঠিক উল্টে নিচে (-Y) হবে!',
    explanationEn:
      'Right-hand v × B gives +Y (upward), and multiplying by negative q flips the force downward (-Y)!',
    patchState: {
      module: 'fields-lorentz',
      fieldSubMode: 'magnetic',
      poleConfig: 'N-left',
      chargeSign: -1,
      velocityAzimuthDeg: 0,
      velocityElevationDeg: 0,
    },
  },
];
