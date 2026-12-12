import type { BilingualText } from './partyData';

export interface ChroniclePage {
  id: string;
  pageNumberLabel: BilingualText;
  chapterTag: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  highlights: {
    heading: BilingualText;
    metric: BilingualText;
    detail: BilingualText;
  }[];
  footerNote: BilingualText;
}

export const CHRONICLE_BOOK_META = {
  sectionTitle: {
    bn: 'আবিজা পার্টির সাফল্য, সুবিধা ও অবদানের প্রামাণ্য বই',
    en: 'The Abiza Party Chronicle of Achievements & Citizen Benefits',
  },
  sectionSubtitle: {
    bn: 'আঙুল দিয়ে ডান থেকে বাঁয়ে টেনে পৃষ্ঠা উল্টান অথবা আগের পৃষ্ঠায় ফিরে যান। আমাদের এ পর্যন্ত অর্জিত সাফল্য ও নাগরিক অবদানের সংক্ষিপ্ত দলিল।',
    en: 'Swipe or drag any page with your finger or cursor to turn forward and back through our verified citizen benefits, milestones, and community contributions.',
  },
  dragHint: {
    bn: 'আঙুল বা মাউস দিয়ে পৃষ্ঠা টেনে উল্টান',
    en: 'Drag or swipe page to flip',
  },
};

export const CHRONICLE_PAGES: ChroniclePage[] = [
  {
    id: 'cover-charter',
    pageNumberLabel: { bn: 'পৃষ্ঠা ০১ / ০৬', en: 'Page 01 / 06' },
    chapterTag: { bn: 'প্রারম্ভিক দলিল · ২০২৩–২০২৬', en: 'Founding Chronicle · 2023–2026' },
    title: {
      bn: 'জনগণের আস্থা, বাস্তব সাফল্য ও নাগরিক সুবিধার খতিয়ান',
      en: 'A Living Record of Citizen Benefits & Grassroots Impact',
    },
    subtitle: {
      bn: 'কথার চেয়ে কাজে বিশ্বাসী আবিজা পার্টি প্রতিষ্ঠার পর থেকেই ৬৪টি জেলায় নাগরিকদের সাথে নিয়ে বাস্তবধর্মী সেবা ও উন্নয়ন কর্মসূচি বাস্তবায়ন করে আসছে।',
      en: 'Since its founding, Abiza Party has focused on measurable grassroots service—building skills centers, health desks, and relief networks across 64 districts.',
    },
    highlights: [
      {
        heading: { bn: 'নাগরিক সেবায় যুক্ত পরিবার', en: 'Households Reached Directly' },
        metric: { bn: '১,৪০,০০০+ পরিবার', en: '140,000+ Families' },
        detail: {
          bn: 'স্বাস্থ্য পরামর্শ, শিক্ষা বৃত্তি, কৃষি সহায়তা এবং জরুরি দুর্যোগ ত্রাণ কার্যক্রমের মাধ্যমে সরাসরি উপকৃত।',
          en: 'Supported through union health camps, scholarships, farmer seed cooperatives, and flood relief.',
        },
      },
      {
        heading: { bn: 'স্বেচ্ছাসেবী নাগরিক ব্রিগেড', en: 'Active Civic Volunteers' },
        metric: { bn: '১৮,৫০০+ স্বেচ্ছাসেবক', en: '18,500+ Volunteers' },
        detail: {
          bn: 'তরুণ প্রকৌশলী, চিকিৎসক, শিক্ষক ও শিক্ষার্থীদের সমন্বয়ে গঠিত জেলা পর্যায়ের সেবাদানকারী দল।',
          en: 'Local physicians, engineers, teachers, and students leading neighborhood initiatives.',
        },
      },
    ],
    footerNote: {
      bn: 'পরের পৃষ্ঠায় নাগরিক সুবিধাসমূহ পড়তে বাঁয়ে টানুন →',
      en: 'Swipe left to explore citizen benefits →',
    },
  },
  {
    id: 'citizen-benefits',
    pageNumberLabel: { bn: 'পৃষ্ঠা ০২ / ০৬', en: 'Page 02 / 06' },
    chapterTag: { bn: 'অধ্যায় ১ · নাগরিক সুবিধাসমূহ', en: 'Chapter 1 · Citizen Benefits' },
    title: {
      bn: 'বিনামূল্যে স্বাস্থ্যসেবা ও সমবায় আর্থিক সুবিধা',
      en: 'Zero-Cost Health Desks & Cooperative Micro-Credit',
    },
    subtitle: {
      bn: 'সাধারণ মানুষের জীবনযাত্রার ব্যয় কমাতে এবং জরুরি মুহূর্তে পাশে দাঁড়াতে আমাদের চলমান সরাসরি নাগরিক সেবাসমূহ।',
      en: 'Practical everyday relief programs lowering household medical expenses and supporting small farmers.',
    },
    highlights: [
      {
        heading: {
          bn: '৪২টি উপজেলায় ভ্রাম্যমাণ ও টেলি-স্বাস্থ্য ক্লিনিক',
          en: '42 Sub-District Mobile & Tele-Health Desks',
        },
        metric: { bn: '১,১৮,০০০+ রোগী সেবা', en: '118,000+ Consultations' },
        detail: {
          bn: 'বিনামূল্যে রক্তচাপ, ডায়াবেটিস পরীক্ষা, মাতৃস্বাস্থ্য পরামর্শ এবং প্রাথমিক জেনেরিক ওষুধ বিতরণ।',
          en: 'Free maternal checkups, primary diagnostics, and essential medicines for underserved wards.',
        },
      },
      {
        heading: {
          bn: 'কৃষক ও ক্ষুদ্র ব্যবসায়ীদের জামানতবিহীন সমবায় ঋণ',
          en: 'Collateral-Free Farmer & Artisan Seed Fund',
        },
        metric: { bn: '৩,৪৫০ জন উদ্যোক্তা', en: '3,450 Local Recipients' },
        detail: {
          bn: 'মহাজনি সুদের হাত থেকে রক্ষা পেতে ৩% নামমাত্র সেবামূল্যে বীজ, সেচ ও ক্ষুদ্র ব্যবসার পুঁজি সহায়তা।',
          en: 'Low-cost seasonal cooperative capital freeing rural growers from predatory informal lenders.',
        },
      },
    ],
    footerNote: {
      bn: 'প্রতিটি সুবিধা স্থানীয় নাগরিক কমিটির তত্ত্বাবধানে পরিচালিত।',
      en: 'Administered transparently by elected local ward committees.',
    },
  },
  {
    id: 'skills-education',
    pageNumberLabel: { bn: 'পৃষ্ঠা ০৩ / ০৬', en: 'Page 03 / 06' },
    chapterTag: { bn: 'অধ্যায় ২ · অর্জিত সাফল্য', en: 'Chapter 2 · Proven Achievements' },
    title: {
      bn: 'তরুণদের কারিগরি দক্ষতা ও কর্মসংস্থান সাফল্য',
      en: 'Youth Technical Labs & Verified Job Placement',
    },
    subtitle: {
      bn: 'বেকারত্ব দূর করতে জেলা পর্যায়ে হাতে-কলমে প্রশিক্ষণ কেন্দ্র গড়ে তুলে হাজারো তরুণের আয়ের পথ তৈরি করা হয়েছে।',
      en: 'Hands-on regional training centers bridging the gap between education and dignified income.',
    },
    highlights: [
      {
        heading: {
          bn: '৩৮টি আধুনিক নাগরিক কারিগরি ও আইটি স্কিল ল্যাব',
          en: '38 Community Digital & Vocational Skill Labs',
        },
        metric: { bn: '১৬,৪০০+ প্রশিক্ষিত তরুণ', en: '16,400+ Graduates' },
        detail: {
          bn: 'ওয়েব ডেভেলপমেন্ট, সোলার টেকনোলজি, ইলেকট্রিক্যাল ও গ্রাফিক্স ডিজাইন প্রশিক্ষণে ৭৬% কর্মসংস্থান হার।',
          en: '76% job or freelance placement within 6 months across software, solar tech, and design.',
        },
      },
      {
        heading: {
          bn: 'অসচ্ছল ও মেধাবী শিক্ষার্থী বৃত্তি কর্মসূচি',
          en: 'First-Generation Scholar Stipend Program',
        },
        metric: { bn: '৪,২০০ শিক্ষার্থী', en: '4,200 Students Funded' },
        detail: {
          bn: 'প্রতি বছর স্কুল ও কলেজের শিক্ষার্থীদের পরীক্ষার ফি, বই ও বিজ্ঞান ল্যাব সামগ্রী প্রদান।',
          en: 'Annual exam fees, textbooks, and science kits for low-income families.',
        },
      },
    ],
    footerNote: {
      bn: 'তথ্য যাচাই: ২০২৬ প্রান্তিক দক্ষতা ও কর্মসংস্থান সমীক্ষা',
      en: 'Source: 2026 Quarterly Skills & Placement Audit',
    },
  },
  {
    id: 'relief-contributions',
    pageNumberLabel: { bn: 'পৃষ্ঠা ০৪ / ০৬', en: 'Page 04 / 06' },
    chapterTag: { bn: 'অধ্যায় ৩ · মানবিক ও সামাজিক অবদান', en: 'Chapter 3 · Relief & Community' },
    title: {
      bn: 'দুর্যোগ মোকাবিলা, পরিবেশ রক্ষা ও সবুজ পাঠাগার',
      en: 'Disaster Response, Solar Libraries & Clean Water',
    },
    subtitle: {
      bn: 'প্রাকৃতিক দুর্যোগের কঠিন সময়ে এবং জলবায়ু ঝুঁকিপূর্ণ অঞ্চলে আবিজা পার্টির কর্মীরা প্রথম সারিতে কাজ করেছে।',
      en: 'Rapid volunteer mobilization during floods paired with long-term climate resilience projects.',
    },
    highlights: [
      {
        heading: {
          bn: 'বন্যা ও ঘূর্ণিঝড় পরবর্তী জরুরি ত্রাণ ও পুনর্বাসন',
          en: 'Flood & Cyclone Rapid Relief Operations',
        },
        metric: { bn: '১৮,৫০০+ দুর্গত পরিবার', en: '18,500+ Families Aided' },
        detail: {
          bn: 'শুকনো খাবার, পানি বিশুদ্ধকরণ ট্যাবলেট, সোলার লণ্ঠন ও ৪২০টি ক্ষতিগ্রস্ত বসতঘর মেরামতে সরাসরি অবদান।',
          en: 'Delivered clean water kits, solar lanterns, and rebuilt 420 damaged rural homes.',
        },
      },
      {
        heading: {
          bn: 'উপকূলীয় ও চর অঞ্চলে ১৪টি সৌরচালিত পাঠাগার',
          en: '14 Solar-Powered Libraries & Clean Water Stations',
        },
        metric: { bn: '৩২,০০০+ বই ও পয়ঃনিষ্কাশন', en: '32,000+ Books & Wells' },
        detail: {
          bn: 'নদীভাঙন ও দুর্গম এলাকায় শিশুদের পড়াশোনা ও নারীদের নিরাপদ পানীয় জলের স্থায়ী ব্যবস্থা।',
          en: 'Safe study halls with solar lighting and arsenic-free water filtration in remote river islands.',
        },
      },
    ],
    footerNote: {
      bn: 'সকল ত্রাণ তহবিল নাগরিক অডিট প্যানেলে নিরীক্ষিত।',
      en: 'All relief disbursements verified by our independent audit panel.',
    },
  },
  {
    id: 'governance-milestones',
    pageNumberLabel: { bn: 'পৃষ্ঠা ০৫ / ০৬', en: 'Page 05 / 06' },
    chapterTag: { bn: 'অধ্যায় ৪ · স্বচ্ছতা ও গণতন্ত্র', en: 'Chapter 4 · Open Governance' },
    title: {
      bn: 'দলীয় অভ্যন্তরীণ গণতন্ত্র ও উন্মুক্ত হিসাবরক্ষণ',
      en: '100% Audited Finances & Participatory Town Halls',
    },
    subtitle: {
      bn: 'আমরা রাষ্ট্রে যে স্বচ্ছতা প্রতিষ্ঠা করতে চাই, তার অনুশীলন শুরু করেছি নিজের দলের ভেতর থেকেই।',
      en: 'Practicing the accountability we pledge: open books, term limits, and direct citizen assemblies.',
    },
    highlights: [
      {
        heading: {
          bn: 'টানা ১২ প্রান্তিক ধরে উন্মুক্ত অডিট প্রতিবেদন প্রকাশ',
          en: '12 Consecutive Quarters of Public Financial Audits',
        },
        metric: { bn: '৯৪% ক্ষুদ্র নাগরিক অনুদান', en: '94% Small Citizen Donors' },
        detail: {
          bn: 'কোনো গোপন কর্পোরেট তহবিল ছাড়াই সাধারণ নাগরিকদের ক্ষুদ্র অনুদানে পরিচালিত স্বচ্ছ দলীয় বাজেট।',
          en: 'Zero undisclosed corporate funding; every office expense published online quarterly.',
        },
      },
      {
        heading: {
          bn: '৬৪ জেলায় ১৪২টি উন্মুক্ত নাগরিক গণশুনানি',
          en: '142 Open Citizen Town Halls Across 64 Districts',
        },
        metric: { bn: '২৩,০০০+ নাগরিক প্রস্তাব', en: '23,000+ Citizen Inputs' },
        detail: {
          bn: '২০২৬ সালের জাতীয় পুনর্গঠন ইশতেহারের প্রতিটি দফা এই সরাসরি নাগরিক মতামতের ভিত্তিতে রচিত।',
          en: 'Every plank in our 2026 Manifesto was co-drafted from live citizen submissions.',
        },
      },
    ],
    footerNote: {
      bn: 'আবিজা পার্টি কেন্দ্রীয় স্বচ্ছতা ও ন্যায়পাল সেল',
      en: 'Abiza Party Transparency & Ombudsman Cell',
    },
  },
  {
    id: 'closing-pledge',
    pageNumberLabel: { bn: 'পৃষ্ঠা ০৬ / ০৬', en: 'Page 06 / 06' },
    chapterTag: { bn: 'সমাপনী অঙ্গীকার · একসাথে আগামী', en: 'Closing Chapter · Next Steps' },
    title: {
      bn: 'এই যাত্রায় আপনার অংশগ্রহণই আমাদের সবচেয়ে বড় শক্তি',
      en: 'Join Our Next Chapter of Civic Renewal',
    },
    subtitle: {
      bn: 'গত তিন বছরের প্রতিটি সাফল্য সম্ভব হয়েছে সাধারণ মানুষের আস্থা, শ্রম এবং সাহসী অংশগ্রহণের কারণে। আগামী দিনে প্রতিটি ওয়ার্ডে এই সেবা পৌঁছে দিতে যুক্ত হোন।',
      en: 'Every milestone in this chronicle was powered by everyday citizens stepping forward. Join a local committee or policy working group today.',
    },
    highlights: [
      {
        heading: { bn: 'আপনি যেভাবে যুক্ত হতে পারেন', en: 'Ways to Participate' },
        metric: { bn: '৪টি সক্রিয় শাখা', en: '4 Active Wings' },
        detail: {
          bn: 'প্রাথমিক সদস্য, যুব ও ছাত্র শাখা, নীতি গবেষণা স্বেচ্ছাসেবক অথবা স্থানীয় ওয়ার্ড সমন্বয়ক হিসেবে কাজ করুন।',
          en: 'Serve as a Citizen Member, Youth Wing organizer, Policy Researcher, or Ward Coordinator.',
        },
      },
      {
        heading: { bn: 'নতুন জেলায় সেবা সম্প্রসারণ লক্ষ্য ২০২৭', en: '2027 Expansion Commitment' },
        metric: { bn: '২০০টি নতুন স্কিল ও স্বাস্থ্য কেন্দ্র', en: '200 New Community Hubs' },
        detail: {
          bn: 'আগামী এক বছরে দেশের সকল ইউনিয়ন পর্যায়ে বিনামূল্যে স্বাস্থ্য ও ডিজিটাল প্রশিক্ষণ সুবিধা পৌঁছানো।',
          en: 'Scaling zero-cost clinics and technical labs to every union council nationwide.',
        },
      },
    ],
    footerNote: {
      bn: 'নিচের বাটনে ক্লিক করে সরাসরি সদস্যপদ ফর্মে যান।',
      en: 'Select the button below to enroll as a member.',
    },
  },
];
