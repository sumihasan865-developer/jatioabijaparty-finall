export type Language = 'bn' | 'en';

export type PolicyCategoryKey = 'all' | 'economy' | 'welfare' | 'governance';

export interface BilingualText {
  bn: string;
  en: string;
}

export interface PolicyPlank {
  id: string;
  number: string;
  category: Exclude<PolicyCategoryKey, 'all'>;
  categoryLabel: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  targetMetric: BilingualText;
  timeline: BilingualText;
  keyMeasures: {
    bn: string[];
    en: string[];
  };
  fundingNote: BilingualText;
}

export interface PartyLeader {
  id: string;
  name: BilingualText;
  role: BilingualText;
  constituency: BilingualText;
  bio: BilingualText;
  fullRoleSummary: {
    bn: string[];
    en: string[];
  };
  keyResponsibilities: {
    bn: string[];
    en: string[];
  };
  officeFocus: BilingualText;
  image: string;
  imageAlt: BilingualText;
}

export interface TownHallEvent {
  id: string;
  title: BilingualText;
  dateLabel: BilingualText;
  timeRange: string;
  district: BilingualText;
  venue: BilingualText;
  speakers: BilingualText;
  topic: BilingualText;
  seatsAvailable: number;
}

export interface PressDispatch {
  id: string;
  referenceCode: string;
  date: BilingualText;
  department: BilingualText;
  readTime: BilingualText;
  headline: BilingualText;
  excerpt: BilingualText;
  fullBody: {
    bn: string[];
    en: string[];
  };
  highlights: {
    bn: string[];
    en: string[];
  };
  issuedBy: BilingualText;
}

export const PARTY_IMAGES = {
  heroAssembly: '/assets/aistudio/file_00000000ae28820b9d36fae0d0abf33a_a811de2c.png',
  civicCenter: '/src/assets/images/policy_civic_architecture_1796021136058.jpg',
};

export const UI_COPY = {
  nav: {
    manifesto: { bn: 'ইশতেহার', en: 'Manifesto' },
    leadership: { bn: 'নেতৃত্ব', en: 'Leadership' },
    townhalls: { bn: 'জনসভা', en: 'Town Halls' },
    dispatches: { bn: 'সংবাদ', en: 'Dispatches' },
    joinAction: { bn: 'সদস্য হোন', en: 'Join Party' },
  },
  hero: {
    ribbonText: {
      bn: 'আবিজা পার্টি · জাতীয় গণতান্ত্রিক ও নাগরিক জোট · নিবন্ধিত সনদ ২০২৬',
      en: 'Abiza Party · National Civic & Democratic Coalition · Charter 2026',
    },
    headline: {
      bn: 'স্বচ্ছ শাসন, জনগণের অধিকার এবং মর্যাদাপূর্ণ আগামীর অঙ্গীকার।',
      en: 'Accountable governance, citizen rights, and sustainable growth for every district.',
    },
    subcopy: {
      bn: 'আবিজা পার্টি একটি জনমুখী রাজনৈতিক দল—যেখানে নীতিনির্ধারণ, অর্থনৈতিক স্বনির্ভরতা, মানসম্মত শিক্ষা ও ডিজিটাল জবাবদিহিতা প্রতিটি নাগরিকের অংশগ্রহণে পরিচালিত হয়।',
      en: 'Abiza Party is a citizen-led democratic political movement built on audited public spending, universal skills education, rural healthcare, and local municipal autonomy.',
    },
    primaryCta: {
      bn: 'দলের সদস্যপদ নিন',
      en: 'Become a Member',
    },
    secondaryCta: {
      bn: 'মূল ইশতেহার দেখুন',
      en: 'Read 2026 Manifesto',
    },
    caption: {
      bn: 'চিত্র ১ — আবিজা পার্টির কেন্দ্রীয় জনসভা ও নাগরিক গণসমাবেশ',
      en: 'Fig. 1 — Abiza Party central public rally and citizen assembly',
    },
  },
  metrics: [
    {
      value: '৬৪ / 64',
      label: { bn: 'জেলায় সক্রিয় নাগরিক কমিটি', en: 'District civic committees active' },
    },
    {
      value: '১৮৪,২০০+',
      label: { bn: 'নিবন্ধিত প্রাথমিক সদস্য', en: 'Verified grassroots members' },
    },
    {
      value: '১২টি',
      label: { bn: 'জনস্বার্থে প্রস্তাবিত নীতিবিল', en: 'Drafted public policy bills' },
    },
    {
      value: '১০০%',
      label: { bn: 'উন্মুক্ত ও অডিটকৃত দলীয় তহবিল', en: 'Publicly audited party finances' },
    },
  ],
  manifestoSection: {
    title: {
      bn: '২০২৬ জাতীয় পুনর্গঠন ইশতেহার',
      en: '2026 National Renewal Manifesto',
    },
    subtitle: {
      bn: 'প্রতিটি প্রতিশ্রুতি সময়সীমা ও বাজেট কাঠামোসহ নির্ধারিত। বিস্তারিত প্রস্তাবনা দেখতে যেকোনো নীতিতে ক্লিক করুন।',
      en: 'Concrete policy commitments backed by measurable targets and transparent fiscal allocations. Select any plank to inspect its legislative brief.',
    },
    viewBrief: { bn: 'বিস্তারিত প্রস্তাবনা', en: 'Read Policy Brief' },
  },
  leadershipSection: {
    title: {
      bn: 'জাতীয় নির্বাহী নেতৃত্ব ও মূলনীতি',
      en: 'National Executive & Founding Charter',
    },
    subtitle: {
      bn: 'অর্থনীতিবিদ, জনস্বাস্থ্য বিশেষজ্ঞ এবং তৃণমূল সংগঠকদের সমন্বয়ে গঠিত আমাদের নীতিনির্ধারণী পরিষদ।',
      en: 'Guided by economists, community organizers, and public infrastructure specialists accountable to local ward assemblies.',
    },
    charterQuote: {
      bn: '“রাজনীতি ক্ষমতার প্রদর্শনী নয়; রাজনীতি হলো প্রতিটি পরিবারের শিক্ষা, চিকিৎসা, নিরাপত্তা ও ন্যায্য জীবিকার সাংবিধানিক নিশ্চয়তা।”',
      en: '“Politics is not a spectacle of power; it is the constitutional stewardship of every household’s education, health, dignity, and livelihood.”',
    },
    charterAttribution: {
      bn: 'আবিজা পার্টি প্রতিষ্ঠা সনদ — অনুচ্ছেদ ১, ধারা ৪',
      en: 'Abiza Party Founding Charter — Article I, Section 4',
    },
  },
  townhallSection: {
    title: {
      bn: 'আসন্ন গণসংলাপ ও জনসভা',
      en: 'Upcoming Public Town Halls',
    },
    subtitle: {
      bn: 'সরাসরি নাগরিক প্রশ্নোত্তর এবং স্থানীয় উন্নয়ন পরিকল্পনা গ্রহণের উন্মুক্ত মঞ্চ। আপনার জেলার আসন সংরক্ষণ করুন।',
      en: 'Open community dialogues where citizens directly question party nominees and shape district priorities.',
    },
    rsvpBtn: { bn: 'আসন সংরক্ষণ করুন', en: 'RSVP to Attend' },
    dispatchesTitle: { bn: 'দলীয় সংবাদ ও নীতিবিজ্ঞপ্তি', en: 'Official Dispatches & Press Releases' },
  },
  membershipSection: {
    title: {
      bn: 'আবিজা পার্টির সাথে যুক্ত হোন',
      en: 'Join the Abiza Party Movement',
    },
    subtitle: {
      bn: 'ভোটাধিকার, স্বচ্ছ প্রশাসন এবং স্থানীয় উন্নয়নে সক্রিয় ভূমিকা রাখতে প্রাথমিক সদস্য বা নীতি-স্বেচ্ছাসেবক হিসেবে নিবন্ধন করুন।',
      en: 'Register as a verified citizen member, youth wing organizer, or policy volunteer in your constituency.',
    },
  },
};

export const POLICY_FILTERS: { key: PolicyCategoryKey; label: BilingualText }[] = [
  { key: 'all', label: { bn: 'সকল খাত', en: 'All Pillars' } },
  { key: 'economy', label: { bn: 'শিক্ষা ও কর্মসংস্থান', en: 'Education & Jobs' } },
  { key: 'welfare', label: { bn: 'স্বাস্থ্য ও কৃষি', en: 'Health & Agriculture' } },
  { key: 'governance', label: { bn: 'সুশাসন ও ডিজিটাল সেবা', en: 'Governance & Civic Tech' } },
];

export const MANIFESTO_PLANKS: PolicyPlank[] = [
  {
    id: 'youth-skills-employment',
    number: '০১',
    category: 'economy',
    categoryLabel: { bn: 'শিক্ষা ও কর্মসংস্থান', en: 'Education & Jobs' },
    title: {
      bn: 'উপজেলা পর্যায়ে কারিগরি ও ডিজিটাল কর্মসংস্থান কেন্দ্র',
      en: 'District Technical Institutes & Youth Employment Guarantee',
    },
    summary: {
      bn: 'প্রতিটি উপজেলায় আধুনিক ভোকেশনাল ও সফটওয়্যার প্রশিক্ষণ ল্যাব স্থাপন এবং ক্ষুদ্র উদ্যোক্তাদের জন্য জামানতবিহীন ৪% সুদে স্টার্টআপ ঋণ।',
      en: 'Establish accredited vocational and digital engineering labs in every sub-district paired with collateral-free 4% micro-enterprise credit for young founders.',
    },
    targetMetric: { bn: '৫ বছরে ১৫ লক্ষ দক্ষ কর্মসংস্থান', en: '1.5M skilled jobs in 5 years' },
    timeline: { bn: 'প্রথম ১৮ মাসে বাস্তবায়ন শুরু', en: 'Rollout within 18 months' },
    keyMeasures: {
      bn: [
        '৪৯৫টি উপজেলায় আধুনিক পলিটেকনিক ও আইটি স্কিল সেন্টার',
        'প্রথমবারের উদ্যোক্তাদের জন্য ২–১০ লক্ষ টাকার সহজ ঋণ তহবিল',
        'বিশ্ববিদ্যালয় ও শিল্পখাতের সমন্বয়ে বাধ্যতামূলক বেতনভুক্ত ইন্টার্নশিপ',
      ],
      en: [
        '495 modern sub-district technical and software training labs',
        'Low-interest seed credit fund for first-time local entrepreneurs',
        'Paid industry apprenticeships linked directly to university curricula',
      ],
    },
    fundingNote: {
      bn: 'অপ্রয়োজনীয় প্রশাসনিক ব্যয় ১২% কমিয়ে এবং কারিগরি বন্ডের মাধ্যমে অর্থায়ন।',
      en: 'Financed via a 12% reduction in non-essential administrative overhead and skills bonds.',
    },
  },
  {
    id: 'universal-primary-health',
    number: '০২',
    category: 'welfare',
    categoryLabel: { bn: 'স্বাস্থ্য ও কৃষি', en: 'Health & Agriculture' },
    title: {
      bn: 'নাগরিক স্বাস্থ্য কার্ড ও ২৪ ঘণ্টা ইউনিয়ন ক্লিনিক',
      en: 'Universal Citizen Health Card & 24/7 Union Clinics',
    },
    summary: {
      bn: 'প্রাথমিক স্বাস্থ্যসেবা, মাতৃস্বাস্থ্য এবং প্রয়োজনীয় ১৬০টি জেনেরিক ওষুধ বিনামূল্যে সরবরাহ ও জেলা হাসপাতালে আধুনিক ডায়াগনস্টিক সুবিধা।',
      en: 'Free primary diagnostics, maternal care, and 160 essential medicines across round-the-clock union health centers and upgraded district hospitals.',
    },
    targetMetric: { bn: 'পরিবারপ্রতি চিকিৎসা ব্যয় ৫০% হ্রাস', en: '50% cut in household medical spend' },
    timeline: { bn: 'প্রথম ২৪ মাসে দেশব্যাপী সম্প্রসারণ', en: 'Nationwide within 24 months' },
    keyMeasures: {
      bn: [
        'প্রতিটি ইউনিয়ন স্বাস্থ্যকেন্দ্রে সার্বক্ষণিক চিকিৎসক ও নার্স পদায়ন',
        'জাতীয় পরিচয়পত্রের সাথে যুক্ত ডিজিটাল মেডিকেল হেলথ রেকর্ড',
        'ক্যান্সার ও হৃদরোগের চিকিৎসায় সরকারি ভর্তুকি ও জেলা পর্যায়ে আইসিইউ',
      ],
      en: [
        'Permanent physician and nursing staffing across all rural union clinics',
        'Unified digital patient records linked to national citizen ID',
        'District-level ICU expansion and catastrophic care subsidies',
      ],
    },
    fundingNote: {
      bn: 'স্বাস্থ্য খাতে জিডিপির ন্যূনতম ৩.৫% বরাদ্দ নিশ্চিতকরণ।',
      en: 'Backed by raising public health allocation to 3.5% of GDP.',
    },
  },
  {
    id: 'open-tender-audit',
    number: '০৩',
    category: 'governance',
    categoryLabel: { bn: 'সুশাসন ও ডিজিটাল সেবা', en: 'Governance & Civic Tech' },
    title: {
      bn: 'উন্মুক্ত ই-টেন্ডার ও রিয়েল-টাইম সরকারি বাজেট পোর্টাল',
      en: 'Open Public Procurement & Real-Time Budget Ledger',
    },
    summary: {
      bn: 'সড়ক, সেতু ও সকল সরকারি ক্রয়ের দরপত্র, ঠিকাদারের নাম এবং কাজের অগ্রগতি সাধারণ নাগরিকদের জন্য উন্মুক্ত ওয়েব পোর্টালে প্রকাশ।',
      en: 'Publish every municipal and national infrastructure contract, contractor disclosure, and milestone audit in real time on a public ledger.',
    },
    targetMetric: { bn: '১০০% সরকারি ক্রয়ে উন্মুক্ত অডিট', en: '100% open procurement audit' },
    timeline: { bn: 'প্রথম ১০০ দিনের অগ্রাধিকার আইন', en: 'First 100-day legislative bill' },
    keyMeasures: {
      bn: [
        'নাগরিকদের জন্য তাৎক্ষণিক অনলাইন অনিয়ম অভিযোগ ও ট্র্যাকিং ব্যবস্থা',
        'প্রতিটি সংসদ সদস্য ও মেয়রের বার্ষিক সম্পদ বিবরণী প্রকাশ বাধ্যতামূলক',
        'স্বাধীন দুর্নীতি দমন ও ন্যায়পাল কমিশনের পূর্ণ আর্থিক স্বাধীনতা',
      ],
      en: [
        'Public citizen grievance portal with mandatory 14-day resolution SLA',
        'Mandatory annual asset disclosures for all elected officials',
        'Financial and investigative independence for the Ombudsman Commission',
      ],
    },
    fundingNote: {
      bn: 'সরকারি ক্রয়ে দুর্নীতি ও অপচয় রোধের মাধ্যমে আনুমানিক ১৮% ব্যয় সাশ্রয়।',
      en: 'Projected 18% public procurement savings by eliminating bid inflation.',
    },
  },
  {
    id: 'farmer-cold-storage',
    number: '০৪',
    category: 'welfare',
    categoryLabel: { bn: 'স্বাস্থ্য ও কৃষি', en: 'Health & Agriculture' },
    title: {
      bn: 'কৃষকের ন্যায্যমূল্য ও সৌরচালিত কোল্ড স্টোরেজ নেটওয়ার্ক',
      en: 'Fair Harvest Pricing & Solar Cold-Storage Network',
    },
    summary: {
      bn: 'ফসলের মৌসুমে নষ্ট হওয়া রোধে কৃষি ক্লাস্টারগুলোতে সৌরচালিত হিমাগার নির্মাণ এবং মধ্যস্বত্বভোগী ছাড়াই সরাসরি সরকারি ক্রয় অ্যাপ।',
      en: 'Build solar-powered cold storage hubs at agricultural clusters and direct mobile procurement so farmers receive fair guaranteed floor prices.',
    },
    targetMetric: { bn: 'ফসল অপচয় ৩০% থেকে ৮%-এ নামানো', en: 'Reduce crop spoilage from 30% to 8%' },
    timeline: { bn: '১২–৩৬ মাসের মধ্যে ২২০টি হিমাগার', en: '220 hubs within 12–36 months' },
    keyMeasures: {
      bn: [
        'কৃষি সমবায়ের মাধ্যমে শূন্য সুদে মৌসুমী সার ও বীজ সহায়তা',
        'প্রাকৃতিক দুর্যোগে ক্ষতিগ্রস্ত কৃষকদের জন্য স্বয়ংক্রিয় শস্যবীমা',
        'নদী ও খাল খননের মাধ্যমে সারাবছর সেচ সুবিধা নিশ্চিতকরণ',
      ],
      en: [
        'Zero-interest seasonal seed and fertilizer credit via farmer cooperatives',
        'Automated weather-indexed crop insurance for flood and drought',
        'Year-round canal dredging and solar irrigation grids',
      ],
    },
    fundingNote: {
      bn: 'সবুজ কৃষি ও জলবায়ু অভিযোজন তহবিলের সাথে সরকারি-সমবায় অংশীদারিত্ব।',
      en: 'Co-financed with national climate adaptation and cooperative infrastructure bonds.',
    },
  },
  {
    id: 'public-education-modernization',
    number: '০৫',
    category: 'economy',
    categoryLabel: { bn: 'শিক্ষা ও কর্মসংস্থান', en: 'Education & Jobs' },
    title: {
      bn: 'প্রাথমিক শিক্ষকদের মর্যাদাপূর্ণ বেতন ও পুষ্টিকর স্কুল মিল',
      en: 'Educator Pay Reform & Universal School Nutrition',
    },
    summary: {
      bn: 'সরকারি প্রাথমিক ও মাধ্যমিক বিদ্যালয়ের শিক্ষকদের স্বতন্ত্র বেতন কাঠামো, আধুনিক বিজ্ঞান গবেষণাগার এবং সকল শিক্ষার্থীর জন্য দুপুরের পুষ্টিকর খাবার।',
      en: 'Establish an independent educator pay scale, modernize school science labs, and provide daily nutritious midday meals for all public primary students.',
    },
    targetMetric: { bn: 'প্রাথমিক ঝরে পড়া হার ৩%-এর নিচে', en: 'Primary dropout rate below 3%' },
    timeline: { bn: 'প্রথম অর্থবছর থেকেই কার্যকর', en: 'Effective from Year 1 budget' },
    keyMeasures: {
      bn: [
        'শিক্ষা খাতে বাজেট বরাদ্দ ধাপে ধাপে জাতীয় বাজেটের ২০%-এ উন্নীতকরণ',
        'প্রতিটি মাধ্যমিক বিদ্যালয়ে পূর্ণাঙ্গ গ্রন্থাগার ও বিজ্ঞান ক্লাব',
        'মেধাবী ও দরিদ্র শিক্ষার্থীদের জন্য উচ্চশিক্ষায় সুদমুক্ত শিক্ষাঋণ',
      ],
      en: [
        'Scale education allocation progressively toward 20% of national budget',
        'Dedicated library and science lab in every public secondary school',
        'Interest-free higher education loans for first-generation scholars',
      ],
    },
    fundingNote: {
      bn: 'জাতীয় শিক্ষা উন্নয়ন অগ্রাধিকার খাতের মাধ্যমে বার্ষিক পুনর্বণ্টন।',
      en: 'Funded through progressive fiscal reprioritization toward human capital.',
    },
  },
  {
    id: 'decentralized-municipal-power',
    number: '০৬',
    category: 'governance',
    categoryLabel: { bn: 'সুশাসন ও ডিজিটাল সেবা', en: 'Governance & Civic Tech' },
    title: {
      bn: 'শক্তিশালী স্থানীয় সরকার ও ওয়ার্ডভিত্তিক গণবাজেট',
      en: 'Decentralized Municipal Authority & Participatory Budgets',
    },
    summary: {
      bn: 'কেন্দ্রের ওপর নির্ভরতা কমিয়ে সিটি কর্পোরেশন, পৌরসভা ও ইউনিয়ন পরিষদের হাতে নিজস্ব উন্নয়ন বাজেট ও নাগরিক শুনানির ক্ষমতা হস্তান্তর।',
      en: 'Empower elected local councils with direct fiscal authority and quarterly citizen budget assemblies so local roads and drainage are decided locally.',
    },
    targetMetric: { bn: 'উন্নয়ন বাজেটের ৪০% স্থানীয় পর্যায়ে', en: '40% development funds managed locally' },
    timeline: { bn: 'দ্বিতীয় বর্ষের মধ্যে আইনি সংস্কার', en: 'Statutory reform by Year 2' },
    keyMeasures: {
      bn: [
        'প্রতি তিন মাসে প্রতিটি ওয়ার্ডে উন্মুক্ত নাগরিক বাজেট শুনানি',
        'দক্ষ নগর পরিবহন ও বর্জ্য পুনর্ব্যবহারযোগ্য (Recycling) ব্যবস্থা',
        'জন্মনিবন্ধন ও ভূমি সেবা শতভাগ দালালমুক্ত অনলাইন প্ল্যাটফর্মে',
      ],
      en: [
        'Quarterly participatory budget hearings in every municipal ward',
        'Dedicated public bus lanes and municipal waste-to-energy recycling',
        'Intermediary-free digital land registry and civil certificates',
      ],
    },
    fundingNote: {
      bn: 'স্থানীয় রাজস্ব বণ্টন সূত্রের সাংবিধানিক পুনর্গঠনের মাধ্যমে।',
      en: 'Implemented through constitutional municipal revenue-sharing formulas.',
    },
  },
];

export const PARTY_LEADERS: PartyLeader[] = [
  {
    id: 'sheikh-rasel',
    name: { bn: 'শেখ রাসেল', en: 'Sheikh Rasel' },
    role: { bn: 'চেয়ারপারসন ও জাতীয় নীতিনির্ধারক', en: 'Party Chairperson & Chief Policy Strategist' },
    constituency: { bn: 'ঢাকা-১০ ও জাতীয় নীতি পরিষদ', en: 'Dhaka-10 · National Policy Council' },
    bio: {
      bn: 'উন্নয়ন অর্থনীতি, তরুণ নেতৃত্ব ও রাজস্ব স্বচ্ছতা নিয়ে কাজের পর আবিজা পার্টির প্রতিষ্ঠাতা নেতৃত্বে আসেন। তাঁর নেতৃত্বে দলের উন্মুক্ত বাজেট ও কারিগরি কর্মসংস্থান রূপরেখা প্রণীত হয়েছে।',
      en: 'Policy strategist in development economics, youth leadership, and fiscal transparency. He authored Abiza Party’s open-budget charter and national skills employment framework.',
    },
    fullRoleSummary: {
      bn: [
        'জাতীয় আবিজা পার্টির চেয়ারপারসন হিসেবে শেখ রাসেল দলের কেন্দ্রীয় নীতিনির্ধারণী পরিষদ, জাতীয় ইশতেহার বাস্তবায়ন সমন্বয় এবং সংসদীয় ও গণতান্ত্রিক সংস্কার এজেন্ডার নেতৃত্ব দিয়ে থাকেন।',
        'তাঁর প্রত্যক্ষ তত্ত্বাবধানে ২০২৬ সালের ‘উন্মুক্ত ই-টেন্ডার ও রিয়েল-টাইম বাজেট পোর্টাল’ এবং ‘৪৯৫ উপজেলায় কারিগরি ও ডিজিটাল কর্মসংস্থান কেন্দ্র’ কর্মসূচি প্রণীত হয়েছে। তিনি দেশের তরুণ উদ্যোক্তা, পেশাজীবী ও অর্থনীতিবিদদের সাথে নিয়মিত জাতীয় সংলাপ পরিচালনা করেন।',
      ],
      en: [
        'As Chairperson of Abiza Party, Sheikh Rasel leads the National Policy Council, oversees implementation of the 2026 Renewal Manifesto, and directs the party’s democratic and fiscal accountability agenda.',
        'He spearheaded the Open Public Procurement Ledger and the 495 Sub-District Digital & Technical Skills Initiative, holding regular policy consultations with young founders, economists, and civic leaders.',
      ],
    },
    keyResponsibilities: {
      bn: [
        'জাতীয় নির্বাহী পরিষদের সভাপতিত্ব এবং দলের দীর্ঘমেয়াদি রাষ্ট্রসংস্কার ও অর্থনৈতিক নীতি অনুমোদন।',
        'প্রতি প্রান্তিকে দলের অডিটকৃত আর্থিক প্রতিবেদন ও স্বচ্ছতা সনদ জনসমক্ষে প্রকাশ নিশ্চিত করা।',
        'তরুণদের কর্মসংস্থান, জামানতবিহীন স্টার্টআপ তহবিল ও ডিজিটাল সুশাসন সংক্রান্ত খসড়া বিল সমন্বয়।',
      ],
      en: [
        'Chair the National Executive Council and ratify long-term macroeconomic and governance reforms.',
        'Guarantee quarterly publication of the party’s independently audited financial and donor ledger.',
        'Lead legislative drafting for youth employment guarantees and collateral-free startup credit.',
      ],
    },
    officeFocus: {
      bn: 'কেন্দ্রীয় কার্যালয় · ঢাকা-১০ নাগরিক পরামর্শ ডেস্ক (প্রতি শনি ও মঙ্গলবার)',
      en: 'Central Secretariat · Dhaka-10 Citizen Consultation Desk (Sat & Tue)',
    },
    image: '/assets/aistudio/Screenshot_2026-12-02-11-13-07-020_com.facebook.katana_7787ee66.jpg',
    imageAlt: {
      bn: 'আবিজা পার্টির চেয়ারপারসন শেখ রাসেলের প্রতিকৃতি',
      en: 'Portrait of Abiza Party Chairperson Sheikh Rasel',
    },
  },
  {
    id: 'ishraq-hasan-tasin',
    name: { bn: 'ইশরাক হাসান তাসিন', en: 'Ishraq Hasan Tasin' },
    role: { bn: 'মহাসচিব ও সাংগঠনিক সম্পাদক', en: 'General Secretary & Chief Organizer' },
    constituency: { bn: 'রাজশাহী-২ ও তৃণমূল সমন্বয়', en: 'Rajshahi-2 · Grassroots Coordination' },
    bio: {
      bn: 'তৃণমূল সংগঠন ও স্থানীয় সরকার সংস্কার আন্দোলনে সক্রিয় ভূমিকা রেখে চলেছেন। দেশের ৬৪টি জেলায় আবিজা পার্টির ওয়ার্ড কমিটি ও স্বেচ্ছাসেবক নেটওয়ার্ক গড়ে তুলেছেন।',
      en: 'Grassroots organizer and municipal reform advocate who built Abiza Party’s 64-district committee network and nationwide public town hall series.',
    },
    fullRoleSummary: {
      bn: [
        'জাতীয় আবিজা পার্টির মহাসচিব ও সাংগঠনিক সম্পাদক হিসেবে ইশরাক হাসান তাসিন সারাদেশের ৬৪টি জেলা, ৪৯৫টি উপজেলা এবং ওয়ার্ড পর্যায়ের সাংগঠনিক কাঠামো পরিচালনা করেন।',
        'স্থানীয় সরকার শক্তিশালীকরণ, কৃষকের ন্যায্যমূল্য ও সৌরচালিত কোল্ড স্টোরেজ নেটওয়ার্ক এবং জেলা পর্যায়ের ‘গণসংলাপ ও জনসভা’ আয়োজনের মূল দায়িত্ব তাঁর ওপর ন্যস্ত। তৃণমূল কর্মী ও সাধারণ ভোটারদের মতামত সরাসরি কেন্দ্রীয় নীতি পরিষদে পৌঁছে দেওয়ার সেতুবন্ধন হিসেবে তিনি কাজ করেন।',
      ],
      en: [
        'As General Secretary & Chief Organizer of Abiza Party, Ishraq Hasan Tasin directs organizational operations across all 64 districts, 495 sub-districts, and municipal ward committees nationwide.',
        'He leads the Municipal Autonomy Charter, coordinates the Farmers & Solar Cold-Storage cooperative outreach, and manages the national Town Hall & Civic Dialogue calendar so local citizen priorities directly shape party legislation.',
      ],
    },
    keyResponsibilities: {
      bn: [
        '৬৪ জেলা ও সকল উপজেলা নাগরিক কমিটির সাংগঠনিক সমন্বয় এবং প্রাথমিক সদস্য নিবন্ধন তদারকি।',
        'প্রতি মাসে বিভাগীয় ও জেলা পর্যায়ে উন্মুক্ত নাগরিক গণসংলাপ ও প্রশ্নোত্তর জনসভা পরিচালনা।',
        'কৃষি সমবায়, সেচ উন্নয়ন ও ওয়ার্ডভিত্তিক গণবাজেট শুনানির মাঠ পর্যায়ের কর্মসূচি বাস্তবায়ন।',
      ],
      en: [
        'Coordinate all 64 district civic committees and oversee transparent grassroots member enrollment.',
        'Organize monthly open town halls and direct citizen Q&A assemblies across every division.',
        'Drive field execution for cooperative harvest pricing and participatory ward budget hearings.',
      ],
    },
    officeFocus: {
      bn: 'সাংগঠনিক দপ্তর · ৬৪ জেলা সমন্বয় ও মাঠ পর্যায়ের সফর সূচি',
      en: 'Organizational Secretariat · 64-District Coordination & Field Schedule',
    },
    image: '/assets/aistudio/Screenshot_2026-12-02-11-11-59-303_com.google.android.googlequicksearchbox_dad35418.jpg',
    imageAlt: {
      bn: 'আবিজা পার্টির মহাসচিব ইশরাক হাসান তাসিনের প্রতিকৃতি',
      en: 'Portrait of Abiza Party General Secretary Ishraq Hasan Tasin',
    },
  },
  {
    id: 'mahmud-hasan',
    name: { bn: 'অধ্যাপক ড. মাহমুদ হাসান', en: 'Prof. Dr. Mahmud Hasan' },
    role: {
      bn: 'সিনিয়র ভাইস চেয়ারপারসন · জনস্বাস্থ্য ও শিক্ষা নীতি',
      en: 'Senior Vice Chairperson · Health & Education Policy',
    },
    constituency: {
      bn: 'চট্টগ্রাম-৯ ও নীতিনির্ধারণী পরিষদ',
      en: 'Chattogram-9 · Policy Advisory Board',
    },
    bio: {
      bn: 'জনস্বাস্থ্য ও বিশ্ববিদ্যালয় প্রশাসনে ২২ বছরের অভিজ্ঞতাসম্পন্ন শিক্ষাবিদ। গ্রামীণ ২৪ ঘণ্টা ইউনিয়ন ক্লিনিক ও প্রাথমিক শিক্ষকদের স্বতন্ত্র বেতন কাঠামোর মূল রূপকার।',
      en: 'Public health professor and academic administrator for 22 years. He led the design of Abiza Party’s 24/7 union clinic model and independent educator pay scale.',
    },
    fullRoleSummary: {
      bn: [
        'সিনিয়র ভাইস চেয়ারপারসন হিসেবে অধ্যাপক ড. মাহমুদ হাসান আবিজা পার্টির জনস্বাস্থ্য, শিক্ষা সংস্কার ও সামাজিক সুরক্ষা বিষয়ক উপদেষ্টা প্যানেলের নেতৃত্ব দেন।',
        '২২ বছরের চিকিৎসা গবেষণা ও বিশ্ববিদ্যালয় প্রশাসনের অভিজ্ঞতা কাজে লাগিয়ে তিনি প্রতিটি ইউনিয়নে ২৪ ঘণ্টার প্রাথমিক স্বাস্থ্যকেন্দ্র, বিনামূল্যে ১৬০টি প্রয়োজনীয় ওষুধ সরবরাহ এবং প্রাথমিক শিক্ষকদের প্রথম শ্রেণির স্বতন্ত্র বেতন স্কেলের পূর্ণাঙ্গ খসড়া প্রস্তুত করেছেন।',
      ],
      en: [
        'As Senior Vice Chairperson, Prof. Dr. Mahmud Hasan chairs Abiza Party’s Advisory Board on Public Health, Education Reform, and Social Protection.',
        'Drawing on 22 years in medical research and university leadership, he engineered the party’s 24/7 Union Health Clinic staffing plan, the 160-essential-medicine guarantee, and the Independent Educator Pay Reform Bill.',
      ],
    },
    keyResponsibilities: {
      bn: [
        'নাগরিক স্বাস্থ্য কার্ড ও ইউনিয়ন পর্যায়ে ২৪ ঘণ্টার জরুরি চিকিৎসাসেবা মডেল বাস্তবায়ন তদারকি।',
        '১,২০০ শিক্ষক-শিক্ষার্থীর মতামতের ভিত্তিতে প্রাথমিক ও কারিগরি শিক্ষার মানোন্নয়ন নীতি পরিচালনা।',
        'বন্দর নগরী ও উপকূলীয় অঞ্চলের পরিবেশবান্ধব পরিবহন এবং হাসপাতাল আইসিইউ সম্প্রসারণ পরিকল্পনা।',
      ],
      en: [
        'Oversee the Universal Citizen Health Card and round-the-clock rural union clinic deployment.',
        'Direct national curriculum modernization, science lab upgrades, and teacher pay reform.',
        'Advise on coastal urban healthcare capacity, district ICU expansion, and clean municipal transit.',
      ],
    },
    officeFocus: {
      bn: 'নীতি পরামর্শ দপ্তর · চট্টগ্রাম-৯ ও জাতীয় স্বাস্থ্য-শিক্ষা কমিশন',
      en: 'Policy Advisory Desk · Chattogram-9 & Health-Education Commission',
    },
    image: '/src/assets/images/leader_portrait_three_1796124657528.jpg',
    imageAlt: {
      bn: 'আবিজা পার্টির সিনিয়র ভাইস চেয়ারপারসন অধ্যাপক ড. মাহমুদ হাসানের প্রতিকৃতি',
      en: 'Portrait of Abiza Party Senior Vice Chairperson Prof. Dr. Mahmud Hasan on a civic veranda',
    },
  },
];

export const TOWN_HALLS: TownHallEvent[] = [
  {
    id: 'dhaka-youth-forum',
    title: {
      bn: 'নাগরিক গণসংলাপ: তরুণদের কর্মসংস্থান ও প্রযুক্তি অর্থনীতি',
      en: 'Civic Town Hall: Youth Employment & Digital Economy',
    },
    dateLabel: { bn: 'শনিবার, ১২ ডিসেম্বর ২০২৬', en: 'Saturday, Dec 12, 2026' },
    timeRange: '15:30 – 18:00',
    district: { bn: 'ঢাকা', en: 'Dhaka' },
    venue: { bn: 'কেন্দ্রীয় গণগ্রন্থাগার মুক্তমঞ্চ', en: 'Central Public Library Plaza' },
    speakers: {
      bn: 'শেখ রাসেল · ছাত্র ও কারিগরি প্রতিনিধি',
      en: 'Sheikh Rasel · Technical Student Delegates',
    },
    topic: {
      bn: 'উপজেলা স্কিল ল্যাব ও জামানতবিহীন স্টার্টআপ ঋণ নীতি নিয়ে সরাসরি প্রশ্নোত্তর।',
      en: 'Live Q&A on sub-district engineering labs and collateral-free starter loans.',
    },
    seatsAvailable: 142,
  },
  {
    id: 'rajshahi-agri-summit',
    title: {
      bn: 'কৃষক ও সমবায় সংলাপ: ন্যায্যমূল্য ও হিমাগার পরিকল্পনা',
      en: 'Farmers & Cooperative Dialogue: Fair Pricing & Cold Storage',
    },
    dateLabel: { bn: 'শুক্রবার, ১৮ ডিসেম্বর ২০২৬', en: 'Friday, Dec 18, 2026' },
    timeRange: '10:30 – 13:30',
    district: { bn: 'রাজশাহী', en: 'Rajshahi' },
    venue: { bn: 'পবা কৃষি সমবায় প্রাঙ্গণ', en: 'Paba Agricultural Cooperative Grounds' },
    speakers: {
      bn: 'ইশরাক হাসান তাসিন · স্থানীয় কৃষি সমবায় নেতৃবৃন্দ',
      en: 'Ishraq Hasan Tasin · Regional Cooperative Leaders',
    },
    topic: {
      bn: 'ফসলের ন্যূনতম সহায়ক মূল্য এবং সৌরচালিত কোল্ড স্টোরেজ স্থাপন নিয়ে মতবিনিময়।',
      en: 'Reviewing floor harvest pricing and solar cold-storage placement across northern districts.',
    },
    seatsAvailable: 95,
  },
  {
    id: 'chattogram-port-civic',
    title: {
      bn: 'নগর স্বাস্থ্য ও বন্দর সংস্কার জনসভা',
      en: 'Coastal Transit, Port Efficiency & Urban Healthcare Assembly',
    },
    dateLabel: { bn: 'মঙ্গলবার, ২২ ডিসেম্বর ২০২৬', en: 'Tuesday, Dec 22, 2026' },
    timeRange: '16:00 – 18:30',
    district: { bn: 'চট্টগ্রাম', en: 'Chattogram' },
    venue: { bn: 'লালদীঘি নাগরিক প্রাঙ্গণ', en: 'Laldighi Civic Grounds' },
    speakers: {
      bn: 'জাতীয় নির্বাহী পরিষদ ও চট্টগ্রাম নাগরিক কমিটি',
      en: 'National Executive Committee & Chattogram Civic Forum',
    },
    topic: {
      bn: 'ওয়ার্ডভিত্তিক ২৪ ঘণ্টার ক্লিনিক ও পরিবেশবান্ধব নগর পরিবহন ব্যবস্থা।',
      en: 'Neighborhood 24-hour primary clinics and dedicated coastal rapid transit.',
    },
    seatsAvailable: 210,
  },
];

export const PRESS_DISPATCHES: PressDispatch[] = [
  {
    id: 'audit-report-q4',
    referenceCode: 'ABZ-PR-2026-041',
    date: { bn: '২৬ নভেম্বর ২০২৬', en: 'Nov 26, 2026' },
    department: { bn: 'অর্থ ও স্বচ্ছতা ডেস্ক', en: 'Treasury & Audit Desk' },
    readTime: { bn: '৩ মিনিট পাঠ', en: '3 min read' },
    headline: {
      bn: 'আবিজা পার্টির ২০২৬ সালের তৃতীয় প্রান্তিকের নিরীক্ষিত আয়-ব্যয় প্রতিবেদন উন্মুক্ত প্রকাশ',
      en: 'Abiza Party Publishes Full Q3 2026 Audited Financial & Donor Disclosure Ledger',
    },
    excerpt: {
      bn: 'দলীয় তহবিলের ৯৪% ক্ষুদ্র নাগরিক অনুদান থেকে সংগৃহীত; সকল জেলা কার্যালয়ের ব্যয় ও রশিদ ওয়েবসাইটে যাচাইযোগ্য।',
      en: '94% of party funding came from small citizen contributions; every district office expenditure is itemized and publicly verifiable.',
    },
    fullBody: {
      bn: [
        'আবিজা পার্টির জাতীয় নির্বাহী পরিষদের নির্দেশনা অনুযায়ী ২০২৬ সালের তৃতীয় প্রান্তিকের (জুলাই–সেপ্টেম্বর) পূর্ণাঙ্গ নিরীক্ষিত আয়-ব্যয় প্রতিবেদন জনসাধারণের জন্য উন্মুক্ত করা হয়েছে। স্বতন্ত্র চার্টার্ড অ্যাকাউন্ট্যান্ট ফার্মের মাধ্যমে দলের কেন্দ্রীয় ও ৬৪টি জেলা কমিটির প্রতিটি ব্যাংক হিসাব ও ভাউচার যাচাই সম্পন্ন হয়েছে।',
        'প্রতিবেদন অনুযায়ী, মোট সংগৃহীত তহবিলের ৯৪ শতাংশই এসেছে সাধারণ নাগরিক ও প্রাথমিক সদস্যদের ক্ষুদ্র অনুদান থেকে। কোনো কর্পোরেট সিন্ডিকেট বা অজ্ঞাত উৎস থেকে দলীয় তহবিলে অর্থ গ্রহণ না করার প্রতিষ্ঠা সনদের অঙ্গীকার শতভাগ অক্ষুণ্ণ রাখা হয়েছে।',
      ],
      en: [
        'In accordance with the directive of Abiza Party’s National Executive Council, the complete Q3 2026 (July–September) audited income and expenditure ledger has been released to the public. Independent chartered accountants verified every bank statement and voucher across the central secretariat and all 64 district committees.',
        'According to the audit, 94% of total funds originated from verified small contributions made by citizens and grassroots members, strictly upholding our founding charter ban on undisclosed corporate or syndicate donations.',
      ],
    },
    highlights: {
      bn: [
        'মোট ব্যয়ের ৬২% জেলা পর্যায়ের নাগরিক প্রশিক্ষণ, গ্রামীণ ক্লিনিক ক্যাম্প ও গণসংলাপ আয়োজনে ব্যবহৃত হয়েছে।',
        'প্রতিটি উপজেলা কমিটির ভাড়া, ভ্রমণ ও মুদ্রণ ব্যয় রশিদ নম্বরসহ উন্মুক্ত ডেটাশিটে সংরক্ষিত।',
        'যেকোনো নিবন্ধিত নাগরিক কেন্দ্রীয় স্বচ্ছতা সেলে লিখিতভাবে অডিট বিবরণীর অতিরিক্ত নথি যাচাইয়ের আবেদন করতে পারবেন।',
      ],
      en: [
        '62% of total expenditure went directly to district citizen training, rural health camps, and open town hall logistics.',
        'Every sub-district office lease, transit voucher, and print invoice is indexed by receipt ID in the public archive.',
        'Any registered citizen member may request line-item supporting documentation from the Central Transparency Desk.',
      ],
    },
    issuedBy: {
      bn: 'কেন্দ্রীয় অর্থ ও অডিট দপ্তর, জাতীয় আবিজা পার্টি',
      en: 'Central Treasury & Audit Office, Abiza Party',
    },
  },
  {
    id: 'education-whitepaper',
    referenceCode: 'ABZ-PR-2026-038',
    date: { bn: '১৮ নভেম্বর ২০২৬', en: 'Nov 18, 2026' },
    department: { bn: 'শিক্ষা নীতি সেল', en: 'Education Policy Cell' },
    readTime: { bn: '৫ মিনিট পাঠ', en: '5 min read' },
    headline: {
      bn: 'প্রাথমিক শিক্ষকদের স্বতন্ত্র বেতন কাঠামো ও ৪৯৫ উপজেলায় কারিগরি ল্যাব খসড়া বিল পেশ',
      en: 'Draft Bill Released for Independent Educator Pay Scale & 495 District Skill Labs',
    },
    excerpt: {
      bn: 'সারা দেশের ১,২০০ জন শিক্ষক ও শিক্ষার্থীর মতামতের ভিত্তিতে তৈরি চূড়ান্ত নীতিপত্র উন্মুক্ত পরামর্শের জন্য প্রকাশিত।',
      en: 'Co-authored after consultations with 1,200 public school teachers and polytechnic students across eight divisions.',
    },
    fullBody: {
      bn: [
        'আটটি প্রশাসনিক বিভাগের ১,২০০ জন সরকারি প্রাথমিক ও মাধ্যমিক শিক্ষক, পলিটেকনিক শিক্ষার্থী এবং অভিভাবকদের নিয়ে টানা চার মাসের কর্মশালার পর ‘জাতীয় শিক্ষা ও কারিগরি সংস্কার খসড়া বিল ২০২৬’ চূড়ান্ত করা হয়েছে।',
        'খসড়া প্রস্তাবে প্রাথমিক বিদ্যালয়ের শিক্ষকদের জন্য প্রথম শ্রেণির মর্যাদাসম্পন্ন স্বতন্ত্র বেতন স্কেল, প্রতিটি মাধ্যমিক বিদ্যালয়ে সচল বিজ্ঞান ল্যাব ও গ্রন্থাগার এবং দেশের ৪৯৫টি উপজেলায় আধুনিক সফটওয়্যার ও কারিগরি প্রশিক্ষণ কেন্দ্র স্থাপনের সুনির্দিষ্ট বাজেট সময়সূচি যুক্ত করা হয়েছে।',
      ],
      en: [
        'Following four months of regional workshops with 1,200 primary teachers, secondary educators, polytechnic students, and parents across all eight divisions, Abiza Party has published the Draft National Education & Technical Skills Bill 2026.',
        'The proposal establishes an independent professional pay scale for primary educators, equips every secondary school with active science labs and libraries, and lays out a phased budget for modern technical and software training labs in all 495 sub-districts.',
      ],
    },
    highlights: {
      bn: [
        'প্রথম অর্থবছরেই শিক্ষকদের প্রশাসনিক দায়িত্ব কমিয়ে পূর্ণাঙ্গ পাঠদানে মনোনিবেশের সুযোগ নিশ্চিত করা।',
        'প্রতিটি উপজেলা স্কিল ল্যাবে স্থানীয় শিল্পখাতের সাথে যুক্ত ৬ মাসের বেতনভুক্ত শিক্ষানবিশ (Apprenticeship) ব্যবস্থা।',
        'দরিদ্র ও প্রথম প্রজন্মের বিশ্ববিদ্যালয় শিক্ষার্থীদের জন্য শূন্য সুদে দীর্ঘমেয়াদি শিক্ষাঋণ তহবিল।',
      ],
      en: [
        'Relieve primary teachers of non-academic clerical assignments starting Year 1 so classrooms remain the priority.',
        'Guarantee paid 6-month industry apprenticeships tied directly to local employers at every sub-district skill lab.',
        'Launch a zero-interest higher education credit fund for low-income and first-generation university students.',
      ],
    },
    issuedBy: {
      bn: 'শিক্ষা ও মানবসম্পদ নীতি সেল, জাতীয় আবিজা পার্টি',
      en: 'Education & Human Capital Policy Cell, Abiza Party',
    },
  },
  {
    id: 'municipal-charter',
    referenceCode: 'ABZ-PR-2026-034',
    date: { bn: '০৯ নভেম্বর ২০২৬', en: 'Nov 09, 2026' },
    department: { bn: 'স্থানীয় সরকার বিভাগ', en: 'Municipal Governance Desk' },
    readTime: { bn: '৪ মিনিট পাঠ', en: '4 min read' },
    headline: {
      bn: 'ওয়ার্ড পর্যায়ে নাগরিক বাজেট শুনানি বাধ্যতামূলক করতে ‘স্থানীয় স্বশাসন সনদ’ ঘোষণা',
      en: 'Municipal Autonomy Charter Proposes Mandatory Quarterly Ward Budget Hearings',
    },
    excerpt: {
      bn: 'স্থানীয় রাস্তা, ড্রেনেজ ও প্রাথমিক স্বাস্থ্যকেন্দ্রের বাজেট ঠিকাদার নয়, ওয়ার্ডের ভোটারদের অগ্রাধিকার অনুযায়ী নির্ধারিত হবে।',
      en: 'Neighborhood drainage, clinic staffing, and road repairs must be prioritized directly by ward residents before tender issuance.',
    },
    fullBody: {
      bn: [
        'উন্নয়ন কর্মকাণ্ডে কেন্দ্রনির্ভরতা ও ঠিকাদারী প্রভাব দূর করতে আবিজা পার্টি ‘স্থানীয় স্বশাসন ও ওয়ার্ড গণবাজেট সনদ ২০২৬’ ঘোষণা করেছে। এই সনদের মূল লক্ষ্য হলো সিটি কর্পোরেশন, পৌরসভা ও ইউনিয়ন পরিষদের উন্নয়ন তহবিল সরাসরি স্থানীয় নাগরিকদের প্রত্যক্ষ তদারকিতে আনা।',
        'নতুন কাঠামো অনুযায়ী কোনো ওয়ার্ডে রাস্তা সংস্কার, খাল-ড্রেনেজ খনন বা প্রাথমিক ক্লিনিকের বরাদ্দ অনুমোদনের আগে প্রতি তিন মাস পরপর উন্মুক্ত ওয়ার্ড বাজেট শুনানি আয়োজন বাধ্যতামূলক করা হবে।',
      ],
      en: [
        'To end excessive centralization and contractor monopolies in local public works, Abiza Party has unveiled the Municipal Autonomy & Participatory Ward Budget Charter 2026. The framework transfers direct fiscal oversight to elected city, municipal, and union councils.',
        'Under the charter, no municipal tender for neighborhood roads, drainage maintenance, or ward health clinic upgrades may be approved without prior quarterly public hearings attended by local voters.',
      ],
    },
    highlights: {
      bn: [
        'জাতীয় উন্নয়ন বাজেটের ৪০ শতাংশ সরাসরি স্থানীয় সরকার প্রতিষ্ঠানসমূহের মাধ্যমে ব্যয়ের সাংবিধানিক নিশ্চয়তা।',
        'প্রতিটি দরপত্রের কাজের মান, ব্যয় ও সমাপ্তির তারিখ ওয়ার্ডের নোটিশ বোর্ড ও ওয়েব পোর্টালে প্রদর্শন বাধ্যতামূলক।',
        'নাগরিকদের দাখিল করা অভিযোগ ১৪ কর্মদিবসের মধ্যে নিষ্পত্তি না হলে সংশ্লিষ্ট প্রকল্পের অর্থছাড় স্বয়ংক্রিয়ভাবে স্থগিত হবে।',
      ],
      en: [
        'Constitutional guarantee allocating 40% of national development expenditure directly to local municipal bodies.',
        'Mandatory display of contract price, contractor identity, and completion deadlines on both ward notice boards and the open web ledger.',
        'Automatic disbursement hold on any project failing to resolve verified citizen grievances within 14 working days.',
      ],
    },
    issuedBy: {
      bn: 'স্থানীয় সরকার ও সুশাসন বিভাগ, জাতীয় আবিজা পার্টি',
      en: 'Municipal Governance & Accountability Desk, Abiza Party',
    },
  },
];

export const DISTRICTS_LIST = [
  { bn: 'ঢাকা', en: 'Dhaka' },
  { bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { bn: 'রাজশাহী', en: 'Rajshahi' },
  { bn: 'খুলনা', en: 'Khulna' },
  { bn: 'সিলেট', en: 'Sylhet' },
  { bn: 'বরিশাল', en: 'Barishal' },
  { bn: 'রংপুর', en: 'Rangpur' },
  { bn: 'ময়মনসিংহ', en: 'Mymensingh' },
];
