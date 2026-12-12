import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  Trash2,
  User,
  UserPlus,
} from 'lucide-react';
import { DISTRICTS_LIST, type Language } from '../data/partyData';
import {
  compressImageToDataUrl,
  findMemberCardRecord,
  generateJapMemberId,
  saveMemberCardRecord,
  type MemberCardData,
} from '../utils/idCardRenderer';
import { MemberIdCard } from './MemberIdCard';

interface MembershipFormProps {
  lang: Language;
  onMemberRegistered: () => void;
}

type WingRole = 'citizen' | 'youth' | 'policy' | 'organizer';
type PanelMode = 'register' | 'retrieve';

const FORMSUBMIT_EMAIL = 'sumihasan865@gmail.com';
const FORMSUBMIT_ACTION_URL = `https://formsubmit.co/${FORMSUBMIT_EMAIL}`;
const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${FORMSUBMIT_EMAIL}`;
const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxO5ztrLDIPIcq_j48E5SbAGP9VaztMhzdCwVHyt8Xwn_EltidBD5Zs3YqK9KfiYzQ/exec';
const ADMIN_PHONE_DISPLAY = '01717792300';
const ADMIN_PHONE_SMS = '+8801717792300';
const FALLBACK_IFRAME_NAME = 'formsubmit_fallback_frame';

type DeliveryMode = 'ajax' | 'fallback';

interface SubmissionResult {
  card: MemberCardData;
  adminPhoneDisplay: string;
  confirmationText: string;
  smsNotifyUrl: string;
  mailtoUrl: string;
  deliveryMode: DeliveryMode;
  formFields: Array<{ name: string; value: string }>;
}

const ROLE_OPTIONS: { id: WingRole; bn: string; en: string }[] = [
  { id: 'citizen', bn: 'প্রাথমিক সদস্য', en: 'Citizen Member' },
  { id: 'youth', bn: 'যুব ও ছাত্র শাখা', en: 'Youth & Student Wing' },
  { id: 'policy', bn: 'নীতি গবেষণা দল', en: 'Policy Volunteer' },
  { id: 'organizer', bn: 'স্থানীয় সমন্বয়ক', en: 'Ward Organizer' },
];

const PRIORITY_ISSUES = [
  { id: 'jobs', bn: 'কর্মসংস্থান ও দক্ষতা', en: 'Jobs & Skills' },
  { id: 'health', bn: 'স্বাস্থ্যসেবা', en: 'Healthcare' },
  { id: 'education', bn: 'শিক্ষা সংস্কার', en: 'Education Reform' },
  { id: 'agri', bn: 'কৃষি ও ন্যায্যমূল্য', en: 'Agriculture' },
  { id: 'transparency', bn: 'দুর্নীতি প্রতিরোধ', en: 'Open Budgets' },
];

interface SheetPayload {
  memberId: string;
  name: string;
  district: string;
  mobile: string;
  email: string;
  topics: string;
}

async function sendToGoogleSheet(payload: SheetPayload): Promise<boolean> {
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    return true;
  } catch {
    return false;
  }
}

function submitHtmlFormFallback(fields: Array<{ name: string; value: string }>) {
  try {
    let iframe = document.querySelector<HTMLIFrameElement>(
      `iframe[name="${FALLBACK_IFRAME_NAME}"]`
    );
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.name = FALLBACK_IFRAME_NAME;
      iframe.title = 'FormSubmit Fallback';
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
    setTimeout(() => {
      fallbackForm.remove();
    }, 1000);
  } catch {
    // Keep confirmation flow uninterrupted; visible FormSubmit button remains active below
  }
}

export function MembershipForm({ lang, onMemberRegistered }: MembershipFormProps) {
  const [panelMode, setPanelMode] = useState<PanelMode>('register');

  // Registration Form State
  const [role, setRole] = useState<WingRole>('citizen');
  const [district, setDistrict] = useState(DISTRICTS_LIST[0].en);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [selectedIssues, setSelectedIssues] = useState<string[]>(['jobs', 'transparency']);
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formPostTriggered, setFormPostTriggered] = useState(false);
  const [submission, setSubmission] = useState<SubmissionResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Re-generate / Retrieve Card State
  const [lookupName, setLookupName] = useState('');
  const [lookupMemberId, setLookupMemberId] = useState('');
  const [lookupDistrict, setLookupDistrict] = useState('');
  const [lookupMobile, setLookupMobile] = useState('');
  const [lookupPhotoDataUrl, setLookupPhotoDataUrl] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [retrievedCard, setRetrievedCard] = useState<MemberCardData | null>(null);
  const [retrievedSource, setRetrievedSource] = useState<'saved' | 'regenerated' | null>(
    null
  );
  const lookupFileInputRef = useRef<HTMLInputElement | null>(null);

  const toggleIssue = (id: string) => {
    setSelectedIssues((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeRoleObj = ROLE_OPTIONS.find((r) => r.id === role) ?? ROLE_OPTIONS[0];
  const activeDistrictObj =
    DISTRICTS_LIST.find((d) => d.en === district) ?? DISTRICTS_LIST[0];

  const handlePhotoChange = async (
    e: ChangeEvent<HTMLInputElement>,
    isLookup = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      const msg =
        lang === 'bn'
          ? 'অনুগ্রহ করে একটি বৈধ ছবির ফাইল (JPG বা PNG) নির্বাচন করুন।'
          : 'Please select a valid image file (JPG or PNG).';
      if (isLookup) setLookupError(msg);
      else setValidationError(msg);
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      if (isLookup) {
        setLookupPhotoDataUrl(compressed);
        setLookupError('');
      } else {
        setPhotoDataUrl(compressed);
        setValidationError('');
      }
    } catch {
      const msg =
        lang === 'bn'
          ? 'ছবিটি লোড করা যায়নি। অনুগ্রহ করে অন্য একটি ছবি চেষ্টা করুন।'
          : 'Could not process the selected photo. Please try another image.';
      if (isLookup) setLookupError(msg);
      else setValidationError(msg);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setValidationError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।'
          : 'Please enter your full legal name.'
      );
      return;
    }
    if (phone.trim().length < 7) {
      setValidationError(
        lang === 'bn'
          ? 'একটি সক্রিয় মোবাইল নম্বর প্রদান করুন।'
          : 'Please enter a valid mobile number.'
      );
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailPattern.test(email.trim())) {
      setValidationError(
        lang === 'bn'
          ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।'
          : 'Please provide a valid email address.'
      );
      return;
    }

    setValidationError('');
    setIsSubmitting(true);
    setFormPostTriggered(false);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const memberId = generateJapMemberId();

    const issueLabels = selectedIssues
      .map((id) => {
        const found = PRIORITY_ISSUES.find((item) => item.id === id);
        return found ? `${found.bn} (${found.en})` : id;
      })
      .join(', ');

    const issuedDate = new Date().toLocaleDateString('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const submittedAt = new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Dhaka',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const districtDisplay = `${activeDistrictObj.bn} (${activeDistrictObj.en})`;

    const cardData: MemberCardData = {
      memberId,
      name: trimmedName,
      district: districtDisplay,
      mobile: trimmedPhone,
      wing: activeRoleObj[lang],
      topics:
        selectedIssues
          .map((id) => {
            const found = PRIORITY_ISSUES.find((item) => item.id === id);
            return found ? found[lang] : id;
          })
          .join(', ') || (lang === 'bn' ? 'প্রাথমিক সদস্যপদ' : 'Primary Membership'),
      issuedDate,
      photoDataUrl: photoDataUrl || undefined,
    };

    saveMemberCardRecord(cardData);

    const subject = `জাতীয় আবিজা পার্টি — নতুন সদস্য নিবন্ধন (${trimmedName} | ${memberId})`;

    const formFields: Array<{ name: string; value: string }> = [
      { name: '_subject', value: subject },
      { name: '_template', value: 'table' },
      { name: '_captcha', value: 'false' },
      { name: 'সদস্য আইডি (Member ID)', value: memberId },
      { name: 'পূর্ণ নাম (Full Name)', value: trimmedName },
      { name: 'মোবাইল নম্বর (Mobile)', value: trimmedPhone },
      {
        name: 'ইমেইল (Email)',
        value: trimmedEmail || 'প্রদান করা হয়নি (Not provided)',
      },
      { name: 'জেলা (District)', value: districtDisplay },
      {
        name: 'সদস্যপদ শাখা (Membership Wing)',
        value: `${activeRoleObj.bn} (${activeRoleObj.en})`,
      },
      {
        name: 'আগ্রহের বিষয়সমূহ (Priority Issues)',
        value: issueLabels || 'নির্বাচন করা হয়নি (None selected)',
      },
      { name: 'নিবন্ধনের সময় (Submitted At)', value: submittedAt },
    ];

    if (trimmedEmail) {
      formFields.push({ name: '_replyto', value: trimmedEmail });
    }

    const ajaxPayload: Record<string, string> = {};
    for (const field of formFields) {
      ajaxPayload[field.name] = field.value;
    }

    const mailBody = [
      `জাতীয় আবিজা পার্টি — নতুন সদস্য নিবন্ধন`,
      `সদস্য আইডি: ${memberId}`,
      `পূর্ণ নাম: ${trimmedName}`,
      `মোবাইল নম্বর: ${trimmedPhone}`,
      `ইমেইল: ${trimmedEmail || 'প্রদান করা হয়নি'}`,
      `জেলা: ${districtDisplay}`,
      `সদস্যপদ শাখা: ${activeRoleObj.bn} (${activeRoleObj.en})`,
      `আগ্রহের বিষয়সমূহ: ${issueLabels || 'নির্বাচন করা হয়নি'}`,
      `নিবন্ধনের সময়: ${submittedAt}`,
    ].join('\n');

    const mailtoUrl = `mailto:${FORMSUBMIT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(mailBody)}`;

    const confirmationText = [
      `জাতীয় আবিজা পার্টি নতুন সদস্য নিবন্ধন!`,
      `নাম: ${trimmedName}`,
      `মোবাইল: ${trimmedPhone}`,
      `জেলা: ${activeDistrictObj.bn}`,
      `শাখা: ${activeRoleObj.bn}`,
      `সদস্য আইডি: ${memberId}`,
    ].join('\n');

    const smsNotifyUrl = `sms:${ADMIN_PHONE_SMS}?body=${encodeURIComponent(
      confirmationText
    )}`;

    const sheetPayload: SheetPayload = {
      memberId,
      name: trimmedName,
      district: districtDisplay,
      mobile: trimmedPhone,
      email: trimmedEmail || 'প্রদান করা হয়নি',
      topics: issueLabels || 'নির্বাচন করা হয়নি',
    };

    let deliveryMode: DeliveryMode = 'ajax';

    const sheetPromise = sendToGoogleSheet(sheetPayload);

    const formSubmitPromise = (async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const response = await fetch(FORMSUBMIT_AJAX_URL, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(ajaxPayload),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`FormSubmit AJAX responded with status ${response.status}`);
        }

        const rawResponse = await response.text();
        const parsed = JSON.parse(rawResponse) as {
          success?: boolean | string;
          message?: string;
        };

        if (parsed.success === false || parsed.success === 'false') {
          throw new Error(parsed.message || 'FormSubmit AJAX returned unsuccessful status');
        }
      } catch {
        deliveryMode = 'fallback';
        submitHtmlFormFallback(formFields);
      } finally {
        clearTimeout(timeoutId);
      }
    })();

    await Promise.allSettled([sheetPromise, formSubmitPromise]);

    setSubmission({
      card: cardData,
      adminPhoneDisplay: ADMIN_PHONE_DISPLAY,
      confirmationText,
      smsNotifyUrl,
      mailtoUrl,
      deliveryMode,
      formFields,
    });
    onMemberRegistered();
    setIsSubmitting(false);
  };

  const handleRetrieveCard = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = lookupName.trim();
    const cleanedId = lookupMemberId.trim().toUpperCase();

    if (!cleanedName) {
      setLookupError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।'
          : 'Please enter your full name.'
      );
      return;
    }

    if (!cleanedId || cleanedId.length < 4) {
      setLookupError(
        lang === 'bn'
          ? 'আপনার সঠিক Member ID লিখুন (যেমন: JAP-2026-1234)।'
          : 'Please enter your Member ID (e.g. JAP-2026-1234).'
      );
      return;
    }

    setLookupError('');

    const stored = findMemberCardRecord(cleanedId, cleanedName);
    if (stored) {
      const merged: MemberCardData = {
        ...stored,
        name: cleanedName,
        district: lookupDistrict.trim() || stored.district,
        mobile: lookupMobile.trim() || stored.mobile,
        photoDataUrl: lookupPhotoDataUrl || stored.photoDataUrl,
      };
      setRetrievedCard(merged);
      setRetrievedSource('saved');
      return;
    }

    const fallbackDistrict =
      lookupDistrict.trim() ||
      (lang === 'bn' ? 'কেন্দ্রীয় নিবন্ধন' : 'Central Registry');
    const fallbackMobile = lookupMobile.trim() || '—';
    const issuedDate = new Date().toLocaleDateString('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const regenerated: MemberCardData = {
      memberId: cleanedId,
      name: cleanedName,
      district: fallbackDistrict,
      mobile: fallbackMobile,
      wing: lang === 'bn' ? 'প্রাথমিক সদস্য' : 'Citizen Member',
      topics: lang === 'bn' ? 'নাগরিক অধিকার ও উন্নয়ন' : 'Civic Rights & Development',
      issuedDate,
      photoDataUrl: lookupPhotoDataUrl || undefined,
    };

    setRetrievedCard(regenerated);
    setRetrievedSource('regenerated');
  };

  if (submission) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 lg:p-10 shadow-xs space-y-7">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="h-6 w-6 text-[#14532D] shrink-0 mt-1" />
          <div>
            <p className="font-mono text-xs font-medium text-[#14532D] tabular-nums">
              {lang === 'bn' ? 'নিবন্ধন সফল হয়েছে' : 'REGISTRATION CONFIRMED'} ·{' '}
              {submission.card.memberId}
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#1C1917]">
              {lang === 'bn'
                ? `স্বাগতম, ${submission.card.name}`
                : `Welcome, ${submission.card.name}`}
            </h3>
            <p className="mt-1 text-xs text-stone-600">
              {lang === 'bn'
                ? 'আপনার ইউনিক Member ID সহ ডিজিটাল সদস্য আইডি কার্ড নিচে তৈরি হয়েছে। এখনই PNG হিসেবে ডাউনলোড করতে পারেন।'
                : 'Your official Digital Member ID Card has been generated below and is ready for PNG download.'}
            </p>
          </div>
        </div>

        {/* Digital Member ID Card Preview + Download Button */}
        <MemberIdCard card={submission.card} lang={lang} />

        {/* Standard HTML FormSubmit POST + Email App & Direct Confirmation Options */}
        <div className="rounded-lg border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" />
              <p className="text-sm text-[#1C1917]">
                {submission.deliveryMode === 'ajax'
                  ? lang === 'bn'
                    ? `আপনার সদস্য নিবন্ধন সফল হয়েছে, Google Sheet-এ সংরক্ষিত হয়েছে এবং ${FORMSUBMIT_EMAIL} ঠিকানায় ইমেইল পাঠানো হয়েছে। প্রয়োজনে নিচের বাটন দিয়ে আবারও ইমেইল পাঠাতে পারেন:`
                    : `Your membership registration is complete, saved to Google Sheets, and sent to ${FORMSUBMIT_EMAIL}. You can also resend anytime using the buttons below:`
                  : lang === 'bn'
                    ? `আপনার সদস্য নিবন্ধন সফল হয়েছে এবং Google Sheet-এ সংরক্ষিত হয়েছে। নিচের বাটন ব্যবহার করে সরাসরি ${FORMSUBMIT_EMAIL} ঠিকানায় ইমেইল পাঠাতে বা নিশ্চিত করতে পারেন:`
                    : `Your membership registration is complete and saved to Google Sheets. Use the button below anytime to send or confirm via email to ${FORMSUBMIT_EMAIL}:`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <form
                action={FORMSUBMIT_ACTION_URL}
                method="POST"
                target="_blank"
                onSubmit={() => setFormPostTriggered(true)}
              >
                {submission.formFields.map((field) => (
                  <input
                    key={field.name}
                    type="hidden"
                    name={field.name}
                    value={field.value}
                  />
                ))}
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'bn'
                      ? `${FORMSUBMIT_EMAIL}-এ ইমেইল পাঠান`
                      : `Send Email to ${FORMSUBMIT_EMAIL}`}
                  </span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </button>
              </form>

              <a
                href={submission.mailtoUrl}
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors"
              >
                <Send className="h-3.5 w-3.5 text-[#14532D]" />
                <span>
                  {lang === 'bn' ? 'ইমেইল অ্যাপ দিয়ে পাঠান' : 'Send via Email App'}
                </span>
              </a>
            </div>

            {formPostTriggered && (
              <p className="text-xs font-medium text-[#14532D]">
                {lang === 'bn'
                  ? `নতুন ট্যাবে FormSubmit পেজ চালু হয়েছে — প্রয়োজনে প্রথমবার আপনার ${FORMSUBMIT_EMAIL} ইনবক্স থেকে অ্যাক্টিভেশন লিংক কনফার্ম করুন।`
                  : `FormSubmit page opened in a new tab — confirm the activation email in ${FORMSUBMIT_EMAIL} if this is your first submission.`}
              </p>
            )}
          </div>

          <div className="border-t border-stone-200 pt-3">
            <p className="text-xs text-stone-600 mb-2.5">
              {lang === 'bn'
                ? `এছাড়াও সরাসরি ${submission.adminPhoneDisplay} নম্বরে SMS কনফার্মেশন পাঠাতে পারেন:`
                : `You can also send a direct SMS confirmation to ${submission.adminPhoneDisplay}:`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={submission.smsNotifyUrl}
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors"
              >
                <Send className="h-3.5 w-3.5 text-[#14532D]" />
                <span>
                  {lang === 'bn'
                    ? `${submission.adminPhoneDisplay}-এ SMS পাঠান`
                    : `SMS ${submission.adminPhoneDisplay}`}
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmission(null);
              setFormPostTriggered(false);
              setFullName('');
              setPhone('');
              setEmail('');
              setPhotoDataUrl('');
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'আরেকজন সদস্য নিবন্ধন করুন' : 'Register Another Citizen'}
          </button>

          <button
            type="button"
            onClick={() => {
              setSubmission(null);
              setPanelMode('retrieve');
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-[#0B1F3A] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <CreditCard className="h-4 w-4" />
            <span>
              {lang === 'bn'
                ? 'অন্য আইডি কার্ড পুনরায় ডাউনলোড করুন'
                : 'Re-generate Another Card'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 lg:p-10 shadow-xs space-y-6">
      {/* Mode Switcher: New Registration vs Re-generate ID Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium text-[#14532D]">
            {panelMode === 'register'
              ? lang === 'bn'
                ? 'নাগরিক সদস্যপদ ও ডিজিটাল কার্ড'
                : 'Citizen Membership & Digital Credential'
              : lang === 'bn'
                ? 'সংরক্ষিত বা পূর্ববর্তী সদস্য আইডি'
                : 'Member Credential Recovery'}
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-[#1C1917]">
            {panelMode === 'register'
              ? lang === 'bn'
                ? 'ডিজিটাল প্রাথমিক সদস্য নিবন্ধন'
                : 'Enroll as a Primary Member'
              : lang === 'bn'
                ? 'সদস্য আইডি কার্ড পুনরায় তৈরি ও ডাউনলোড'
                : 'Re-generate & Download ID Card'}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'bn' ? 'নিবন্ধন মোড' : 'Membership mode'}
          className="inline-flex rounded-lg border border-stone-200 bg-[#F3F1EC] p-1 self-start sm:self-center shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={panelMode === 'register'}
            onClick={() => setPanelMode('register')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              panelMode === 'register'
                ? 'bg-[#14532D] text-[#FAF9F6]'
                : 'text-stone-700 hover:text-[#1C1917]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'নতুন নিবন্ধন' : 'New Member'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panelMode === 'retrieve'}
            onClick={() => setPanelMode('retrieve')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              panelMode === 'retrieve'
                ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                : 'text-stone-700 hover:text-[#1C1917]'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'কার্ড পুনরায় ডাউনলোড' : 'Retrieve ID Card'}</span>
          </button>
        </div>
      </div>

      {panelMode === 'retrieve' ? (
        <div className="space-y-6">
          <p className="text-sm text-[#44403C]">
            {lang === 'bn'
              ? 'আগে নিবন্ধন করে থাকলে আপনার পূর্ণ নাম ও Member ID (যেমন: JAP-2026-1234) লিখে যেকোনো সময় ডিজিটাল আইডি কার্ড পুনরায় জেনারেট এবং PNG ফরম্যাটে ডাউনলোড করতে পারবেন।'
              : 'Enter your full name and Member ID (e.g. JAP-2026-1234) anytime to re-generate and download your Digital Member ID Card as PNG.'}
          </p>

          <form onSubmit={handleRetrieveCard} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="lookup-name"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  {lang === 'bn' ? 'সদস্যের পূর্ণ নাম' : 'Member Full Name'}
                </label>
                <input
                  id="lookup-name"
                  type="text"
                  value={lookupName}
                  onChange={(e) => setLookupName(e.target.value)}
                  placeholder={lang === 'bn' ? 'আপনার নিবন্ধিত নাম লিখুন' : 'Your registered name'}
                  className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lookup-id"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  {lang === 'bn' ? 'Member ID (সদস্য আইডি)' : 'Member ID'}
                </label>
                <input
                  id="lookup-id"
                  type="text"
                  value={lookupMemberId}
                  onChange={(e) => setLookupMemberId(e.target.value)}
                  placeholder="JAP-2026-XXXX"
                  className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="lookup-district"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  {lang === 'bn' ? 'জেলা (ঐচ্ছিক)' : 'District (Optional)'}
                </label>
                <input
                  id="lookup-district"
                  type="text"
                  value={lookupDistrict}
                  onChange={(e) => setLookupDistrict(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: ঢাকা (সংরক্ষিত থাকলে স্বয়ংক্রিয় নেবে)' : 'Auto-filled if saved on this device'}
                  className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lookup-mobile"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  {lang === 'bn' ? 'মোবাইল নম্বর (ঐচ্ছিক)' : 'Mobile Number (Optional)'}
                </label>
                <input
                  id="lookup-mobile"
                  type="tel"
                  value={lookupMobile}
                  onChange={(e) => setLookupMobile(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Optional Photo Upload for Re-generation */}
            <div>
              <span className="block text-sm font-medium text-[#1C1917] mb-2">
                {lang === 'bn'
                  ? 'সদস্যের ছবি যুক্ত/পরিবর্তন করুন (ঐচ্ছিক)'
                  : 'Add or Update Photo (Optional)'}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-14 w-14 rounded-lg border border-stone-300 bg-[#FAF9F6] overflow-hidden flex items-center justify-center shrink-0">
                  {lookupPhotoDataUrl ? (
                    <img
                      src={lookupPhotoDataUrl}
                      alt={lang === 'bn' ? 'সদস্যের ছবি' : 'Member preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-stone-400" />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={lookupFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoChange(e, true)}
                    className="hidden"
                    id="lookup-photo-input"
                  />
                  <label
                    htmlFor="lookup-photo-input"
                    className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#0B1F3A]" />
                    <span>
                      {lookupPhotoDataUrl
                        ? lang === 'bn'
                          ? 'অন্য ছবি নির্বাচন করুন'
                          : 'Change Photo'
                        : lang === 'bn'
                          ? 'ছবি আপলোড করুন'
                          : 'Upload Photo'}
                    </span>
                  </label>

                  {lookupPhotoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLookupPhotoDataUrl('');
                        if (lookupFileInputRef.current) {
                          lookupFileInputRef.current.value = '';
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{lang === 'bn' ? 'সরান' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {lookupError && (
              <p role="alert" className="text-sm text-red-700">
                {lookupError}
              </p>
            )}

            <div className="flex items-center justify-end border-t border-stone-200 pt-5">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B1F3A] border border-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#132E54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CreditCard className="h-4 w-4 text-[#D4AF37]" />
                <span>
                  {lang === 'bn'
                    ? 'কার্ড তৈরি ও প্রিভিউ দেখুন'
                    : 'Generate & Preview Card'}
                </span>
              </button>
            </div>
          </form>

          {retrievedCard && (
            <div className="border-t border-stone-200 pt-6 space-y-4">
              <p className="text-xs font-medium text-[#14532D]">
                {retrievedSource === 'saved'
                  ? lang === 'bn'
                    ? `সংরক্ষিত রেকর্ড পাওয়া গেছে (${retrievedCard.memberId}) — আপনার পূর্ণ তথ্যসহ কার্ড তৈরি হয়েছে।`
                    : `Saved record matched (${retrievedCard.memberId}) — your full card has been restored.`
                  : lang === 'bn'
                    ? `আপনার নাম ও Member ID (${retrievedCard.memberId}) অনুযায়ী কার্ড পুনরায় তৈরি করা হয়েছে।`
                    : `Your card has been re-generated for Member ID ${retrievedCard.memberId}.`}
              </p>
              <MemberIdCard card={retrievedCard} lang={lang} />
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Membership Role Tabs */}
          <div>
            <label className="block text-sm font-medium text-[#1C1917] mb-2">
              {lang === 'bn'
                ? 'যুক্ত হওয়ার ভূমিকা নির্বাচন করুন'
                : 'Select Participation Role'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {ROLE_OPTIONS.map((opt) => {
                const active = role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#14532D] bg-[#14532D] text-[#FAF9F6]'
                        : 'border-stone-200 bg-[#FAF9F6] text-stone-700 hover:border-stone-400'
                    }`}
                  >
                    {opt[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="mem-name"
                className="block text-sm font-medium text-[#1C1917] mb-1.5"
              >
                {lang === 'bn' ? 'পূর্ণ নাম (জাতীয় পরিচয়পত্র অনুযায়ী)' : 'Full Legal Name'}
              </label>
              <input
                id="mem-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === 'bn' ? 'ফারহানা আহমেদ' : 'Farhana Ahmed'}
                className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="mem-district"
                className="block text-sm font-medium text-[#1C1917] mb-1.5"
              >
                {lang === 'bn' ? 'আপনার জেলা' : 'District / Constituency'}
              </label>
              <select
                id="mem-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#14532D] focus:bg-white focus:outline-none"
              >
                {DISTRICTS_LIST.map((d) => (
                  <option key={d.en} value={d.en}>
                    {d[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="mem-phone"
                className="block text-sm font-medium text-[#1C1917] mb-1.5"
              >
                {lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
              </label>
              <input
                id="mem-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XX-XXXXXX"
                className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:bg-white focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="mem-email"
                className="block text-sm font-medium text-[#1C1917] mb-1.5"
              >
                {lang === 'bn' ? 'ইমেইল ঠিকানা (ঐচ্ছিক)' : 'Email Address (Optional)'}
              </label>
              <input
                id="mem-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@example.com"
                className="w-full rounded-md border border-stone-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Optional Member Photo Upload */}
          <div>
            <span className="block text-sm font-medium text-[#1C1917] mb-2">
              {lang === 'bn' ? 'সদস্যের ছবি (ঐচ্ছিক)' : 'Member Photo (Optional)'}
            </span>
            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-stone-200 bg-[#FAF9F6] p-3.5">
              <div className="h-16 w-16 rounded-lg border border-stone-300 bg-white overflow-hidden flex items-center justify-center shrink-0">
                {photoDataUrl ? (
                  <img
                    src={photoDataUrl}
                    alt={lang === 'bn' ? 'সদস্যের নির্বাচিত ছবি' : 'Selected member photo'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-7 w-7 text-stone-400" />
                )}
              </div>

              <div className="flex-1 min-w-[200px] space-y-2">
                <p className="text-xs text-stone-600">
                  {lang === 'bn'
                    ? 'ডিজিটাল আইডি কার্ডের জন্য আপনার ছবি আপলোড করুন (না দিলেও ডিফল্ট অ্যাভাটারসহ ফর্ম জমা দেওয়া যাবে)।'
                    : 'Upload a portrait photo for your ID Card (optional — a clean default avatar is used if skipped).'}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoChange(e, false)}
                    className="hidden"
                    id="mem-photo-input"
                  />
                  <label
                    htmlFor="mem-photo-input"
                    className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#14532D]" />
                    <span>
                      {photoDataUrl
                        ? lang === 'bn'
                          ? 'ছবি পরিবর্তন করুন'
                          : 'Change Photo'
                        : lang === 'bn'
                          ? 'সদস্যের ছবি (Photo) আপলোড'
                          : 'Upload Member Photo'}
                    </span>
                  </label>

                  {photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{lang === 'bn' ? 'মুছুন' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Policy Priorities Selection */}
          <div>
            <span className="block text-sm font-medium text-[#1C1917] mb-2">
              {lang === 'bn'
                ? 'কোন বিষয়গুলোতে কাজ করতে আগ্রহী?'
                : 'Key Issues You Prioritize'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PRIORITY_ISSUES.map((issue) => {
                const active = selectedIssues.includes(issue.id);
                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => toggleIssue(issue.id)}
                    aria-pressed={active}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                        : 'border-stone-200 bg-[#FAF9F6] text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {issue[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-sm text-red-700">
              {validationError}
            </p>
          )}

          <div className="flex items-center justify-end border-t border-stone-200 pt-5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14532D] px-6 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{lang === 'bn' ? 'সদস্যপদ নিশ্চিত করুন' : 'Complete Membership'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
