import { FormEvent, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  BANGLADESH_DISTRICTS,
  BANGLADESH_DIVISIONS,
  MAP_VIEWBOX,
  type BangladeshDistrict,
  type DivisionId,
} from '../data/bangladeshDistrictsData';
import type { Language } from '../data/partyData';

interface DistrictProposalPortalProps {
  lang: Language;
}

const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxO5ztrLDIPIcq_j48E5SbAGP9VaztMhzdCwVHyt8Xwn_EltidBD5Zs3YqK9KfiYzQ/exec';
const FORMSUBMIT_EMAIL = 'sumihasan865@gmail.com';
const FORMSUBMIT_ACTION_URL = `https://formsubmit.co/${FORMSUBMIT_EMAIL}`;
const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${FORMSUBMIT_EMAIL}`;
const FALLBACK_IFRAME_NAME = 'district_proposal_formsubmit_frame';

const MAP_FILLS = ['#DCE6F2', '#F2E4C4', '#D7EAE0', '#F0DADC', '#E4E0F0'];

const ISSUE_CATEGORIES = [
  { id: 'infrastructure', bn: 'রাস্তাঘাট/অবকাঠামো', en: 'Roads & Infrastructure' },
  { id: 'education', bn: 'শিক্ষা', en: 'Education' },
  { id: 'health', bn: 'স্বাস্থ্য', en: 'Healthcare' },
  { id: 'employment', bn: 'কর্মসংস্থান', en: 'Employment' },
  { id: 'anticorruption', bn: 'দুর্নীতি প্রতিরোধ', en: 'Anti-Corruption' },
  { id: 'other', bn: 'অন্যান্য', en: 'Other' },
] as const;

const LOCAL_PRIORITIES = [
  {
    key: 'education',
    bn: 'শিক্ষা',
    en: 'Education',
    detailBn: 'উপজেলা পর্যায়ে কারিগরি ও ডিজিটাল শিক্ষা কেন্দ্র সম্প্রসারণ',
    detailEn: 'Expanding technical & digital learning centers per upazila',
  },
  {
    key: 'health',
    bn: 'স্বাস্থ্য',
    en: 'Healthcare',
    detailBn: 'প্রতিটি ইউনিয়ন স্বাস্থ্যকেন্দ্রে সার্বক্ষণিক চিকিৎসক ও জরুরি সেবা',
    detailEn: '24/7 clinical staffing & essential medicine at union clinics',
  },
  {
    key: 'employment',
    bn: 'কর্মসংস্থান',
    en: 'Employment',
    detailBn: 'স্থানীয় কৃষি-শিল্প ও যুব দক্ষতা প্রশিক্ষণে সহজ শর্তে সহায়তা',
    detailEn: 'Agro-processing & youth skill hubs with local enterprise support',
  },
  {
    key: 'anticorruption',
    bn: 'দুর্নীতি প্রতিরোধ',
    en: 'Anti-Corruption',
    detailBn: 'উন্নয়ন প্রকল্পের দরপত্র ও ব্যয়ের তথ্য উন্মুক্ত ওয়ার্ড বোর্ডে প্রকাশ',
    detailEn: 'Open ward ledger publishing all municipal tender & spending records',
  },
];

interface ProposalSubmission {
  referenceId: string;
  districtLabel: string;
  divisionLabel: string;
  name: string;
  mobile: string;
  categoryLabel: string;
  message: string;
  formFields: Array<{ name: string; value: string }>;
  mailtoUrl: string;
}

function generateProposalRef(): string {
  const num = String(Math.floor(10000 + Math.random() * 90000));
  return `PRP-2026-${num}`;
}

function submitHtmlFormFallback(fields: Array<{ name: string; value: string }>) {
  try {
    let iframe = document.querySelector<HTMLIFrameElement>(
      `iframe[name="${FALLBACK_IFRAME_NAME}"]`
    );
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.name = FALLBACK_IFRAME_NAME;
      iframe.title = 'Proposal FormSubmit Fallback';
      iframe.setAttribute('aria-hidden', 'true');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);
    }

    const fallbackForm = document.createElement('form');
    fallbackForm.action = FORMSUBMIT_ACTION_URL;
    fallbackForm.method = 'POST';
    fallbackForm.target = FALLBACK_IFRAME_NAME;
    fallbackForm.style.display = 'none';

    for (const field of fields) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = field.name;
      input.value = field.value;
      fallbackForm.appendChild(input);
    }

    document.body.appendChild(fallbackForm);
    fallbackForm.submit();
    setTimeout(() => fallbackForm.remove(), 1000);
  } catch {
    // Keep confirmation uninterrupted
  }
}

export function DistrictProposalPortal({ lang }: DistrictProposalPortalProps) {
  const defaultDistrict = useMemo(
    () =>
      BANGLADESH_DISTRICTS.find((d) => d.en === 'Dhaka') ?? BANGLADESH_DISTRICTS[0],
    []
  );

  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(
    defaultDistrict.id
  );
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>(null);
  const [activeDivision, setActiveDivision] = useState<DivisionId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Proposal form states
  const [citizenName, setCitizenName] = useState('');
  const [mobile, setMobile] = useState('');
  const [categoryId, setCategoryId] = useState<string>(ISSUE_CATEGORIES[0].id);
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proposalSuccess, setProposalSuccess] = useState<ProposalSubmission | null>(
    null
  );

  const selectedDistrict = useMemo(
    () =>
      BANGLADESH_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      defaultDistrict,
    [selectedDistrictId, defaultDistrict]
  );

  const hoveredDistrict = useMemo(
    () =>
      hoveredDistrictId
        ? BANGLADESH_DISTRICTS.find((d) => d.id === hoveredDistrictId) ?? null
        : null,
    [hoveredDistrictId]
  );

  const filteredDistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BANGLADESH_DISTRICTS.filter((d) => {
      const matchesDivision =
        activeDivision === 'all' || d.divisionId === activeDivision;
      const matchesQuery =
        !q ||
        d.bn.toLowerCase().includes(q) ||
        d.en.toLowerCase().includes(q) ||
        d.divisionBn.toLowerCase().includes(q) ||
        d.divisionEn.toLowerCase().includes(q);
      return matchesDivision && matchesQuery;
    });
  }, [activeDivision, searchQuery]);

  const handleSelectDistrict = (district: BangladeshDistrict) => {
    setSelectedDistrictId(district.id);
    if (proposalSuccess) {
      setProposalSuccess(null);
    }
  };

  const handleSubmitProposal = async (e: FormEvent) => {
    e.preventDefault();

    if (!citizenName.trim()) {
      setValidationError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার নাম লিখুন।'
          : 'Please enter your name.'
      );
      return;
    }

    if (mobile.trim().length < 7) {
      setValidationError(
        lang === 'bn'
          ? 'অনুগ্রহ করে একটি সঠিক মোবাইল নম্বর প্রদান করুন।'
          : 'Please enter a valid mobile number.'
      );
      return;
    }

    if (message.trim().length < 8) {
      setValidationError(
        lang === 'bn'
          ? 'আপনার এলাকার সমস্যা বা প্রস্তাব বিস্তারিতভাবে লিখুন।'
          : 'Please describe your local issue or proposal in detail.'
      );
      return;
    }

    setValidationError('');
    setIsSubmitting(true);

    const referenceId = generateProposalRef();
    const trimmedName = citizenName.trim();
    const trimmedMobile = mobile.trim();
    const trimmedMessage = message.trim();
    const categoryObj =
      ISSUE_CATEGORIES.find((c) => c.id === categoryId) ?? ISSUE_CATEGORIES[0];

    const districtDisplay = `${selectedDistrict.bn} (${selectedDistrict.en})`;
    const divisionDisplay = `${selectedDistrict.divisionBn} (${selectedDistrict.divisionEn})`;
    const categoryDisplay = `${categoryObj.bn} (${categoryObj.en})`;

    const submittedAt = new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Dhaka',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const subject = `জাতীয় আবিজা পার্টি — আমার এলাকা, আমার প্রস্তাব (${selectedDistrict.bn} | ${referenceId})`;

    const formFields: Array<{ name: string; value: string }> = [
      { name: '_subject', value: subject },
      { name: '_template', value: 'table' },
      { name: '_captcha', value: 'false' },
      { name: 'ধরন (Type)', value: 'district_proposal (৬৪ জেলা জনমত ও প্রস্তাব)' },
      { name: 'রেফারেন্স নম্বর (Reference ID)', value: referenceId },
      { name: 'জেলা (District)', value: districtDisplay },
      { name: 'বিভাগ (Division)', value: divisionDisplay },
      { name: 'নাগরিকের নাম (Citizen Name)', value: trimmedName },
      { name: 'মোবাইল নম্বর (Mobile)', value: trimmedMobile },
      { name: 'সমস্যার ধরন (Category)', value: categoryDisplay },
      { name: 'বিস্তারিত প্রস্তাব (Proposal)', value: trimmedMessage },
      { name: 'জমার সময় (Submitted At)', value: submittedAt },
    ];

    const ajaxPayload: Record<string, string> = {};
    for (const field of formFields) {
      ajaxPayload[field.name] = field.value;
    }

    const mailBody = [
      `আমার এলাকা, আমার প্রস্তাব — জাতীয় আবিজা পার্টি`,
      `রেফারেন্স নম্বর: ${referenceId}`,
      `জেলা: ${districtDisplay}`,
      `বিভাগ: ${divisionDisplay}`,
      `নাগরিকের নাম: ${trimmedName}`,
      `মোবাইল নম্বর: ${trimmedMobile}`,
      `সমস্যার ধরন: ${categoryDisplay}`,
      `বিস্তারিত সমস্যা বা প্রস্তাব:\n${trimmedMessage}`,
      `জমার সময়: ${submittedAt}`,
    ].join('\n');

    const mailtoUrl = `mailto:${FORMSUBMIT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(mailBody)}`;

    const sheetPromise = (async () => {
      try {
        await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify({
            type: 'district_proposal',
            referenceId,
            district: districtDisplay,
            name: trimmedName,
            mobile: trimmedMobile,
            category: categoryDisplay,
            message: trimmedMessage,
          }),
        });
      } catch {
        // Non-blocking background write
      }
    })();

    const formSubmitPromise = (async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch(FORMSUBMIT_AJAX_URL, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(ajaxPayload),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw = await res.text();
        const parsed = JSON.parse(raw) as { success?: boolean | string };
        if (parsed.success === false || parsed.success === 'false') {
          throw new Error('FormSubmit declined');
        }
      } catch {
        submitHtmlFormFallback(formFields);
      } finally {
        clearTimeout(timeoutId);
      }
    })();

    await Promise.allSettled([sheetPromise, formSubmitPromise]);

    setProposalSuccess({
      referenceId,
      districtLabel: selectedDistrict[lang],
      divisionLabel: lang === 'bn' ? selectedDistrict.divisionBn : selectedDistrict.divisionEn,
      name: trimmedName,
      mobile: trimmedMobile,
      categoryLabel: categoryObj[lang],
      message: trimmedMessage,
      formFields,
      mailtoUrl,
    });
    setCitizenName('');
    setMobile('');
    setMessage('');
    setIsSubmitting(false);
  };

  return (
    <section
      id="district-portal"
      className="border-t border-stone-200 bg-[#F3F5F9] scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-wider uppercase text-[#7A1C24]">
              {lang === 'bn'
                ? '৬৪ জেলা ভিত্তিক জনমত ও সাংগঠনিক পোর্টাল'
                : '64-District Citizen Opinion & Organizational Portal'}
            </p>
            <h2
              className="mt-1.5 font-display text-3xl lg:text-4xl font-bold tracking-tight text-[#0B1F3A]"
              style={{ textWrap: 'balance' }}
            >
              {lang === 'bn'
                ? 'আমার এলাকা, আমার প্রস্তাব'
                : 'My Constituency, My Proposal'}
            </h2>
            <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
              {lang === 'bn'
                ? 'মানচিত্র বা তালিকা থেকে আপনার জেলা নির্বাচন করুন—জেলা কমিটির তথ্য দেখুন এবং এলাকার সমস্যা ও উন্নয়ন প্রস্তাব সরাসরি কেন্দ্রে পাঠান।'
                : 'Select any of Bangladesh’s 64 districts from the interactive map or directory to view local coordination details and submit your constituency proposal.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37] bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] self-start lg:self-auto shrink-0">
            <MapPin className="h-4 w-4 text-[#D4AF37]" />
            <span className="tabular-nums">
              {lang === 'bn'
                ? `৮ বিভাগ · ৬৪ জেলা · নির্বাচিত: ${selectedDistrict.bn}`
                : `8 Divisions · 64 Districts · Active: ${selectedDistrict.en}`}
            </span>
          </div>
        </div>

        {/* Main 2-Column Interactive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: 64-District SVG Vector Map + Search & Division Filter */}
          <div className="lg:col-span-6 rounded-2xl border-2 border-[#0B1F3A] bg-[#FFFFFF] overflow-hidden shadow-sm">
            {/* Map Card Header */}
            <div className="bg-[#0B1F3A] px-5 py-4 border-b-[3px] border-[#D4AF37] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                  {lang === 'bn'
                    ? 'বাংলাদেশের ৬৪ জেলার ইন্টারেক্টিভ মানচিত্র'
                    : 'Interactive Map of 64 Districts'}
                </h3>
                <p className="text-xs text-[#D4AF37]">
                  {lang === 'bn'
                    ? 'যেকোনো জেলায় মাউস রাখুন বা ক্লিক করে নির্বাচন করুন'
                    : 'Hover to inspect or click any district boundary to select'}
                </p>
              </div>
              <span className="rounded bg-[#7A1C24] border border-[#D4AF37]/70 px-2.5 py-1 text-xs font-semibold text-[#FFFFFF] tabular-nums">
                {selectedDistrict[lang]}
              </span>
            </div>

            {/* Interactive SVG Map Viewport */}
            <div className="relative bg-gradient-to-b from-[#F8FAFC] to-[#EEF2F7] p-4 sm:p-5 border-b border-slate-200">
              {/* Floating Tooltip on Hover */}
              {hoveredDistrict && (
                <div
                  role="status"
                  className="pointer-events-none absolute top-4 right-4 z-10 rounded-lg border border-[#D4AF37] bg-[#0B1F3A]/95 px-3.5 py-2 text-[#FFFFFF] shadow-md max-w-[220px]"
                >
                  <p className="text-xs font-bold text-[#D4AF37]">
                    {hoveredDistrict.bn} ({hoveredDistrict.en})
                  </p>
                  <p className="text-[11px] text-white/85">
                    {lang === 'bn'
                      ? `${hoveredDistrict.divisionBn} বিভাগ`
                      : `${hoveredDistrict.divisionEn} Division`}
                  </p>
                </div>
              )}

              <div className="mx-auto max-w-[440px]">
                <svg
                  viewBox={MAP_VIEWBOX}
                  className="w-full h-auto drop-shadow-xs select-none"
                  role="img"
                  aria-label={
                    lang === 'bn'
                      ? 'বাংলাদেশের ৬৪ জেলার ক্লিকেবল ভেক্টর মানচিত্র'
                      : 'Clickable 64-district vector map of Bangladesh'
                  }
                >
                  {BANGLADESH_DISTRICTS.map((dist) => {
                    const isSelected = dist.id === selectedDistrict.id;
                    const isHovered = dist.id === hoveredDistrictId;
                    const isInDivision =
                      activeDivision === 'all' || dist.divisionId === activeDivision;

                    const baseFill = MAP_FILLS[dist.colorIndex % MAP_FILLS.length];
                    const fill = isSelected
                      ? '#7A1C24'
                      : isHovered
                        ? '#D4AF37'
                        : baseFill;

                    const stroke = isSelected
                      ? '#D4AF37'
                      : isHovered
                        ? '#0B1F3A'
                        : '#1E3A5F';

                    const strokeWidth = isSelected ? 2.2 : isHovered ? 1.6 : 0.85;

                    return (
                      <path
                        key={dist.id}
                        d={dist.path}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                        opacity={isInDivision || isSelected || isHovered ? 1 : 0.42}
                        tabIndex={0}
                        role="button"
                        aria-label={`${dist.bn} (${dist.en})`}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectDistrict(dist)}
                        onKeyDown={(ev) => {
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault();
                            handleSelectDistrict(dist);
                          }
                        }}
                        onMouseEnter={() => setHoveredDistrictId(dist.id)}
                        onMouseLeave={() =>
                          setHoveredDistrictId((curr) =>
                            curr === dist.id ? null : curr
                          )
                        }
                        onFocus={() => setHoveredDistrictId(dist.id)}
                        onBlur={() =>
                          setHoveredDistrictId((curr) =>
                            curr === dist.id ? null : curr
                          )
                        }
                        className="cursor-pointer transition-colors duration-150 focus:outline-none"
                      >
                        <title>{`${dist.bn} (${dist.en}) — ${dist.divisionBn}`}</title>
                      </path>
                    );
                  })}

                  {/* Active Selected District Pin Marker */}
                  <g pointerEvents="none">
                    <circle
                      cx={selectedDistrict.cx}
                      cy={selectedDistrict.cy}
                      r={7}
                      fill="#D4AF37"
                      stroke="#0B1F3A"
                      strokeWidth={2}
                    />
                    <circle
                      cx={selectedDistrict.cx}
                      cy={selectedDistrict.cy}
                      r={2.5}
                      fill="#0B1F3A"
                    />
                  </g>
                </svg>
              </div>

              {/* Compact Map Legend */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#0B1F3A] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-xs bg-[#7A1C24] border border-[#D4AF37]" />
                  <span>{lang === 'bn' ? 'নির্বাচিত জেলা' : 'Selected District'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-xs bg-[#D4AF37] border border-[#0B1F3A]" />
                  <span>{lang === 'bn' ? 'হোভার / ট্যাপ' : 'Hovered'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-xs bg-[#DCE6F2] border border-[#1E3A5F]" />
                  <span>{lang === 'bn' ? 'প্রশাসনিক সীমানা' : 'District Boundaries'}</span>
                </span>
              </div>
            </div>

            {/* Division Tabs, Search & Clickable 64-District Directory */}
            <div className="p-4 sm:p-5 space-y-4 bg-[#FFFFFF]">
              {/* Search Box */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'জেলার নাম খুঁজুন (যেমন: সিলেট, বগুড়া, কুমিল্লা)...'
                      : 'Search any of 64 districts (e.g. Sylhet, Bogura, Cumilla)...'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] pl-9 pr-4 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                />
              </div>

              {/* 8 Division Tabs */}
              <div
                role="tablist"
                aria-label={lang === 'bn' ? 'বিভাগ ফিল্টার' : 'Filter by division'}
                className="flex flex-wrap gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDivision === 'all'}
                  onClick={() => setActiveDivision('all')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeDivision === 'all'
                      ? 'bg-[#0B1F3A] text-[#FFFFFF] border border-[#D4AF37]'
                      : 'bg-slate-100 text-[#0B1F3A] hover:bg-slate-200 border border-transparent'
                  }`}
                >
                  {lang === 'bn' ? 'সকল (৬৪)' : 'All (64)'}
                </button>
                {BANGLADESH_DIVISIONS.map((div) => {
                  const active = activeDivision === div.id;
                  return (
                    <button
                      key={div.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveDivision(div.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#7A1C24] text-[#FFFFFF] border border-[#D4AF37]'
                          : 'bg-slate-100 text-[#0B1F3A] hover:bg-slate-200 border border-transparent'
                      }`}
                    >
                      {div[lang]}
                    </button>
                  );
                })}
              </div>

              {/* Clickable District Pills / Grid */}
              <div className="max-h-48 overflow-y-auto pr-1">
                {filteredDistricts.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">
                    {lang === 'bn'
                      ? 'এই নামে কোনো জেলা খুঁজে পাওয়া যায়নি।'
                      : 'No district matched your search.'}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {filteredDistricts.map((dist) => {
                      const active = dist.id === selectedDistrict.id;
                      return (
                        <button
                          key={dist.id}
                          type="button"
                          onClick={() => handleSelectDistrict(dist)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-[#D4AF37] bg-[#7A1C24] text-[#FFFFFF] font-semibold'
                              : 'border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:border-[#0B1F3A] hover:bg-[#DCE6F2]/50'
                          }`}
                        >
                          {dist[lang]}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Dynamic District Organizational Card + Proposal Submission Form */}
          <div className="lg:col-span-6 space-y-6">
            {/* Selected District Organizational Info & Local Agenda Card */}
            <div className="rounded-2xl border-2 border-[#0B1F3A] bg-[#FFFFFF] overflow-hidden shadow-sm">
              <div className="bg-[#0B1F3A] px-6 py-5 border-b-[3px] border-[#D4AF37]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#D4AF37]">
                      {lang === 'bn'
                        ? `${selectedDistrict.divisionBn} বিভাগ`
                        : `${selectedDistrict.divisionEn} Division`}
                    </p>
                    <h3 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                      {selectedDistrict.bn}{' '}
                      <span className="text-lg font-medium text-white/75">
                        ({selectedDistrict.en})
                      </span>
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF37] bg-[#7A1C24] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] shrink-0">
                    <Building2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>
                      {lang === 'bn'
                        ? 'সাংগঠনিক তথ্য ও স্থানীয় পরিকল্পনা'
                        : 'Local Committee & Agenda'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* Coordinator & Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-[#7A1C24] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A1C24]">
                        {lang === 'bn' ? 'জেলা সমন্বয়ক' : 'District Coordinator'}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0B1F3A]">
                        {lang === 'bn'
                          ? 'জেলা আহ্বায়ক কমিটি — জাতীয় আবিজা পার্টি'
                          : 'District Convening Committee — Jatiya Abiza Party'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-[#7A1C24] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A1C24]">
                        {lang === 'bn' ? 'যোগাযোগের তথ্য' : 'Contact Desk'}
                      </p>
                      <p className="mt-0.5 text-sm font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        01717-792300
                      </p>
                      <p className="text-xs text-slate-600 break-all">
                        {FORMSUBMIT_EMAIL}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4 District Development Priorities */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A] mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#7A1C24]" />
                    <span>
                      {lang === 'bn'
                        ? `${selectedDistrict.bn} জেলার উন্নয়ন অগ্রাধিকার`
                        : `${selectedDistrict.en} Development Priorities`}
                    </span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {LOCAL_PRIORITIES.map((item) => (
                      <div
                        key={item.key}
                        className="rounded-lg border border-slate-200 bg-[#FFFFFF] p-3"
                      >
                        <p className="text-xs font-bold text-[#7A1C24]">
                          {lang === 'bn' ? item.bn : item.en}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {lang === 'bn' ? item.detailBn : item.detailEn}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Citizen Issue / Proposal Submission Form */}
            <div className="rounded-2xl border-2 border-[#0B1F3A] bg-[#FFFFFF] p-6 shadow-sm">
              {proposalSuccess ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="h-6 w-6 text-[#14532D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-mono text-xs font-bold text-[#7A1C24] tabular-nums">
                        {lang === 'bn' ? 'প্রস্তাব গৃহীত হয়েছে' : 'PROPOSAL RECEIVED'} ·{' '}
                        {proposalSuccess.referenceId}
                      </p>
                      <h4 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
                        {lang === 'bn'
                          ? `ধন্যবাদ, ${proposalSuccess.name}!`
                          : `Thank you, ${proposalSuccess.name}!`}
                      </h4>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {lang === 'bn'
                          ? `${proposalSuccess.districtLabel} (${proposalSuccess.divisionLabel}) সংক্রান্ত আপনার প্রস্তাবটি আমাদের কেন্দ্রীয় ডেটাবেসে সংরক্ষিত হয়েছে এবং নীতি সেলে পাঠানো হয়েছে।`
                          : `Your proposal for ${proposalSuccess.districtLabel} (${proposalSuccess.divisionLabel}) has been recorded and forwarded to our central policy desk.`}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-slate-200 py-4 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">
                        {lang === 'bn' ? 'রেফারেন্স নম্বর' : 'Reference No.'}
                      </dt>
                      <dd className="mt-0.5 font-mono font-bold text-[#7A1C24] tabular-nums">
                        {proposalSuccess.referenceId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">
                        {lang === 'bn' ? 'নির্বাচিত জেলা' : 'District'}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-[#0B1F3A]">
                        {proposalSuccess.districtLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">
                        {lang === 'bn' ? 'সমস্যার ধরন' : 'Category'}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-[#0B1F3A]">
                        {proposalSuccess.categoryLabel}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <form
                      action={FORMSUBMIT_ACTION_URL}
                      method="POST"
                      target="_blank"
                    >
                      {proposalSuccess.formFields.map((field) => (
                        <input
                          key={field.name}
                          type="hidden"
                          name={field.name}
                          value={field.value}
                        />
                      ))}
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-md bg-[#0B1F3A] border border-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#132E54] transition-colors cursor-pointer"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>
                          {lang === 'bn'
                            ? `${FORMSUBMIT_EMAIL}-এ কপি পাঠান`
                            : `Send Copy to ${FORMSUBMIT_EMAIL}`}
                        </span>
                        <ExternalLink className="h-3 w-3 opacity-80" />
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={() => setProposalSuccess(null)}
                      className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      {lang === 'bn' ? 'আরেকটি প্রস্তাব পাঠান' : 'Submit Another Proposal'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitProposal} noValidate className="space-y-4">
                  <div className="border-b border-slate-200 pb-3.5 flex items-center gap-2.5">
                    <MessageSquarePlus className="h-5 w-5 text-[#7A1C24] shrink-0" />
                    <div>
                      <h4 className="font-display text-xl font-bold text-[#0B1F3A]">
                        {lang === 'bn'
                          ? 'আপনার এলাকার সমস্যা বা প্রস্তাব জানান'
                          : 'Share Your Area Issue or Proposal'}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {lang === 'bn'
                          ? 'মতামত সরাসরি জাতীয় আবিজা পার্টির জেলা ও কেন্দ্রীয় নীতি সেলে পৌঁছাবে।'
                          : 'Submissions route directly to Jatiya Abiza Party’s central and district policy desk.'}
                      </p>
                    </div>
                  </div>

                  {/* Auto-Selected District */}
                  <div>
                    <label
                      htmlFor="prop-district"
                      className="block text-xs font-bold text-[#0B1F3A] mb-1.5"
                    >
                      {lang === 'bn' ? 'নির্বাচিত জেলা' : 'Selected District'}
                    </label>
                    <select
                      id="prop-district"
                      value={selectedDistrict.id}
                      onChange={(e) => setSelectedDistrictId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0B1F3A] focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                    >
                      {BANGLADESH_DISTRICTS.map((dist) => (
                        <option key={dist.id} value={dist.id}>
                          {`${dist.bn} (${dist.en}) — ${dist.divisionBn}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="prop-name"
                        className="block text-xs font-bold text-[#0B1F3A] mb-1.5"
                      >
                        {lang === 'bn' ? 'নাগরিকের নাম' : 'Citizen Name'}
                      </label>
                      <input
                        id="prop-name"
                        type="text"
                        value={citizenName}
                        onChange={(e) => setCitizenName(e.target.value)}
                        placeholder={lang === 'bn' ? 'আপনার পূর্ণ নাম' : 'Your full name'}
                        className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prop-mobile"
                        className="block text-xs font-bold text-[#0B1F3A] mb-1.5"
                      >
                        {lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
                      </label>
                      <input
                        id="prop-mobile"
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="017XX-XXXXXX"
                        className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Issue Category Selector */}
                  <div>
                    <span className="block text-xs font-bold text-[#0B1F3A] mb-2">
                      {lang === 'bn' ? 'সমস্যার ধরন' : 'Issue Category'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {ISSUE_CATEGORIES.map((cat) => {
                        const active = categoryId === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCategoryId(cat.id)}
                            aria-pressed={active}
                            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#D4AF37] bg-[#7A1C24] text-[#FFFFFF]'
                                : 'border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:border-[#0B1F3A]'
                            }`}
                          >
                            {cat[lang]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Detailed Message */}
                  <div>
                    <label
                      htmlFor="prop-message"
                      className="block text-xs font-bold text-[#0B1F3A] mb-1.5"
                    >
                      {lang === 'bn'
                        ? 'বিস্তারিত সমস্যা বা প্রস্তাব'
                        : 'Detailed Issue or Proposal'}
                    </label>
                    <textarea
                      id="prop-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        lang === 'bn'
                          ? `${selectedDistrict.bn} জেলার নির্দিষ্ট রাস্তা, বিদ্যালয়, হাসপাতাল, কর্মসংস্থান বা স্থানীয় প্রশাসনিক উন্নয়ন প্রস্তাব লিখুন...`
                          : `Describe specific roads, schools, clinics, jobs, or governance reforms needed in ${selectedDistrict.en}...`
                      }
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {validationError && (
                    <p role="alert" className="text-sm font-medium text-[#7A1C24]">
                      {validationError}
                    </p>
                  )}

                  <div className="flex items-center justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B1F3A] border border-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#132E54] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isSubmitting && (
                        <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
                      )}
                      <span>
                        {lang === 'bn'
                          ? 'প্রস্তাব পাঠান'
                          : 'Submit District Proposal'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
