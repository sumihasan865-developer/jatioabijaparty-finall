import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, User } from 'lucide-react';
import type { Language } from '../data/partyData';
import {
  buildQrPayload,
  drawQrMatrixToCanvas,
  exportMemberIdCardPng,
  type MemberCardData,
} from '../utils/idCardRenderer';

interface MemberIdCardProps {
  card: MemberCardData;
  lang: Language;
}

export function MemberIdCard({ card, lang }: MemberIdCardProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawQrMatrixToCanvas(ctx, buildQrPayload(card), 0, 0, canvas.width, '#09182E', '#FFFFFF');
  }, [card]);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await exportMemberIdCardPng(card, lang);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Official Digital Member ID Card */}
      <div className="relative overflow-hidden rounded-2xl border-[3px] border-[#D4AF37] bg-[#FFFFFF] shadow-lg text-[#0B1F3A]">
        {/* Deep Navy Header Band (#0B1F3A) */}
        <div className="bg-[#0B1F3A] px-5 py-4 sm:px-7 sm:py-5 text-[#FFFFFF]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Official Party Crest Logo */}
              <img
                src="/assets/aistudio/1796826020317_c3d2e60a.jpg"
                alt={lang === 'bn' ? 'জাতীয় আবিজা পার্টি লোগো' : 'Jatiya Abiza Party Logo'}
                className="h-14 w-14 sm:h-16 sm:w-16 rounded-lg border-2 border-[#D4AF37] object-cover shrink-0 shadow-xs bg-[#0B1F3A]"
              />

              <div className="min-w-0">
                <h4 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#FFFFFF] leading-tight">
                  জাতীয় আবিজা পার্টি
                </h4>
                <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-[#D4AF37]">
                  JATIYA ABIZA PARTY · OFFICIAL CREDENTIAL
                </p>
                <p className="mt-0.5 text-xs text-white/80">
                  {lang === 'bn'
                    ? 'ডিজিটাল প্রাথমিক সদস্য পরিচয়পত্র'
                    : 'Digital Primary Membership Identity Card'}
                </p>
              </div>
            </div>

            {/* Member ID Official Badge */}
            <div className="self-start sm:self-center rounded-lg border-2 border-[#D4AF37] bg-[#7A1C24] px-3.5 py-2 text-left sm:text-center shrink-0">
              <p className="text-[10px] font-semibold tracking-wider text-[#D4AF37]">
                MEMBER ID · সদস্য আইডি
              </p>
              <p className="mt-0.5 font-mono text-base sm:text-lg font-bold text-[#FFFFFF] tabular-nums">
                {card.memberId}
              </p>
            </div>
          </div>
        </div>

        {/* Maroon & Gold Separator Ribbons */}
        <div className="h-2 bg-[#7A1C24]" />
        <div className="h-[3px] bg-[#D4AF37]" />

        {/* Main Card Body */}
        <div className="p-5 sm:p-7 bg-[#FFFFFF]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Portrait + Wing Column */}
            <div className="md:col-span-3 flex flex-col items-center">
              <div className="w-36 h-44 sm:w-full sm:max-w-[168px] sm:aspect-[4/5] rounded-xl border-[3px] border-[#D4AF37] bg-[#0B1F3A] p-1 overflow-hidden">
                {card.photoDataUrl ? (
                  <img
                    src={card.photoDataUrl}
                    alt={card.name}
                    className="h-full w-full rounded-lg object-cover object-center bg-white"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-slate-100 text-[#0B1F3A]">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0B1F3A]/10 text-[#0B1F3A]">
                      <User className="h-9 w-9" />
                    </div>
                    <span className="mt-2 text-[10px] font-semibold text-[#0B1F3A]/70">
                      {lang === 'bn' ? 'সদস্য ছবি' : 'MEMBER PHOTO'}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2.5 w-36 sm:w-full sm:max-w-[168px] rounded-md border border-[#D4AF37] bg-[#7A1C24] px-2.5 py-1.5 text-center">
                <p className="text-xs font-semibold text-[#FFFFFF] truncate">
                  {card.wing}
                </p>
              </div>
            </div>

            {/* Middle Details + Seal/Signature Column */}
            <div className="md:col-span-6 space-y-4 min-w-0">
              <div className="border-b-2 border-[#D4AF37] pb-2.5">
                <p className="text-[11px] font-bold tracking-wide text-[#7A1C24]">
                  {lang === 'bn' ? 'সদস্যের পূর্ণ নাম · FULL NAME' : 'FULL MEMBER NAME'}
                </p>
                <p className="mt-0.5 font-display text-2xl sm:text-[26px] font-bold text-[#0B1F3A] leading-snug break-words">
                  {card.name}
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 text-sm">
                <div>
                  <dt className="text-[11px] font-bold text-[#7A1C24]">
                    {lang === 'bn' ? 'জেলা · DISTRICT' : 'DISTRICT'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#0B1F3A]">
                    {card.district}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold text-[#7A1C24]">
                    {lang === 'bn' ? 'মোবাইল · MOBILE' : 'MOBILE'}
                  </dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {card.mobile}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold text-[#7A1C24]">
                    {lang === 'bn' ? 'নিবন্ধনের তারিখ · ISSUED' : 'ISSUED DATE'}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#0B1F3A]">
                    {card.issuedDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold text-[#7A1C24]">
                    {lang === 'bn' ? 'আগ্রহের বিষয় · TOPICS' : 'PRIORITY TOPICS'}
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#0B1F3A] leading-relaxed">
                    {card.topics}
                  </dd>
                </div>
              </dl>

              {/* Official Seal & Signature */}
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <svg
                  viewBox="0 0 96 96"
                  className="h-16 w-16 shrink-0 -rotate-6"
                  aria-label={lang === 'bn' ? 'অফিসিয়াল সিল' : 'Official Seal'}
                >
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    fill="none"
                    stroke="#7A1C24"
                    strokeOpacity="0.82"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="35"
                    fill="none"
                    stroke="#7A1C24"
                    strokeOpacity="0.72"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="48"
                    y="38"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#7A1C24"
                    fontFamily="sans-serif"
                  >
                    OFFICIAL
                  </text>
                  <text
                    x="48"
                    y="51"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill="#7A1C24"
                    fontFamily="sans-serif"
                  >
                    VERIFIED
                  </text>
                  <text
                    x="48"
                    y="64"
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="600"
                    fill="#7A1C24"
                    fontFamily="sans-serif"
                  >
                    সদস্য সিল
                  </text>
                </svg>

                <div className="min-w-[165px]">
                  <svg
                    viewBox="0 0 180 34"
                    className="h-8 w-36 text-[#0B1F3A]"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 24 C26 6, 44 30, 68 12 C88 2, 108 26, 146 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="h-[1.5px] w-44 bg-[#7A1C24]" />
                  <p className="mt-1 text-[11px] font-semibold text-[#0B1F3A]">
                    {lang === 'bn'
                      ? 'অনুমোদিত স্বাক্ষর · কেন্দ্রীয় দপ্তর'
                      : 'Authorized Signature · Central Office'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right QR Verification Corner */}
            <div className="md:col-span-3 flex flex-col items-center md:items-end justify-end">
              <div className="rounded-xl border-2 border-[#0B1F3A] bg-[#FFFFFF] p-2.5 shadow-xs">
                <div className="rounded-lg border border-[#D4AF37] p-1.5 bg-[#FFFFFF]">
                  <canvas
                    ref={qrCanvasRef}
                    width={280}
                    height={280}
                    aria-label={`QR Code ${card.memberId}`}
                    className="h-32 w-32 sm:h-36 sm:w-36 block"
                  />
                </div>
                <p className="mt-1.5 text-center font-mono text-[11px] font-bold text-[#7A1C24] tabular-nums">
                  {card.memberId}
                </p>
                <p className="text-center text-[9px] font-semibold tracking-wider text-[#0B1F3A]">
                  SCAN TO VERIFY
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navy Footer Strip */}
        <div className="border-t-[3px] border-[#D4AF37] bg-[#0B1F3A] px-5 py-2.5 sm:px-7 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#FFFFFF]">
            {lang === 'bn'
              ? 'জাতীয় আবিজা পার্টি · কেন্দ্রীয় সদস্যপদ ও শৃঙ্খলা পরিষদ'
              : 'Jatiya Abiza Party · Central Membership Registry'}
          </span>
          <span className="font-mono font-semibold text-[#D4AF37] tabular-nums">
            DIGITAL CREDENTIAL · 2026
          </span>
        </div>
      </div>

      {/* Download PNG Button Directly Beneath Card */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B1F3A] border border-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#132E54] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
          ) : (
            <Download className="h-4 w-4 text-[#D4AF37]" />
          )}
          <span>
            {lang === 'bn'
              ? 'আইডি কার্ড ডাউনলোড করুন (PNG)'
              : 'Download ID Card (PNG)'}
          </span>
        </button>
        <span className="text-xs text-stone-500">
          {lang === 'bn'
            ? 'হাই-কোয়ালিটি PNG ফরম্যাট · সরাসরি সংরক্ষণ ও প্রিন্ট উপযোগী'
            : 'High-resolution PNG · Ready to save & print'}
        </span>
      </div>
    </div>
  );
}
