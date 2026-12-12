import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, X } from 'lucide-react';
import type { Language, TownHallEvent } from '../data/partyData';

interface TownHallRsvpModalProps {
  event: TownHallEvent | null;
  lang: Language;
  onClose: () => void;
  onConfirmSeats: (eventId: string, count: number) => void;
}

export function TownHallRsvpModal({
  event,
  lang,
  onClose,
  onConfirmSeats,
}: TownHallRsvpModalProps) {
  const [seats, setSeats] = useState(1);
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [passCode, setPassCode] = useState<string | null>(null);

  useEffect(() => {
    setSeats(1);
    setName('');
    setPhoneOrEmail('');
    setQuestion('');
    setError('');
    setPassCode(null);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [event, onClose]);

  if (!event) return null;

  const maxSeats = Math.min(5, Math.max(1, event.seatsAvailable));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(
        lang === 'bn'
          ? 'দয়া করে আপনার পূর্ণ নাম লিখুন।'
          : 'Please enter your full name.'
      );
      return;
    }
    if (phoneOrEmail.trim().length < 5) {
      setError(
        lang === 'bn'
          ? 'বৈধ মোবাইল নম্বর অথবা ইমেইল ঠিকানা প্রদান করুন।'
          : 'Please enter a valid phone number or email address.'
      );
      return;
    }

    const code = `TH-${event.district.en.slice(0, 3).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    setError('');
    setPassCode(code);
    onConfirmSeats(event.id, seats);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rsvp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-stone-200 bg-white p-6 sm:p-8 text-[#1C1917] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-xs text-stone-500 tabular-nums">
              {event.dateLabel[lang]} · {event.timeRange} · {event.district[lang]}
            </p>
            <h3
              id="rsvp-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#1C1917]"
            >
              {event.title[lang]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close RSVP dialog"
            className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-[#1C1917] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {passCode ? (
          <div className="pt-6 space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2 className="h-5 w-5 text-[#14532D] shrink-0 mt-0.5" />
              <div className="text-sm text-[#1C1917]">
                <p className="font-semibold">
                  {lang === 'bn'
                    ? `আসন নিবন্ধন সম্পন্ন — পাস কোড: ${passCode}`
                    : `Town Hall Seat Confirmed — Pass ${passCode}`}
                </p>
                <p className="mt-1 text-stone-700">
                  {lang === 'bn'
                    ? `${name}-এর নামে ${seats}টি আসন ${event.venue.bn}-এ সংরক্ষিত হয়েছে।`
                    : `Reserved ${seats} ${seats === 1 ? 'seat' : 'seats'} for ${name} at ${event.venue.en}.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-md bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'সম্পন্ন' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-5 space-y-4" noValidate>
            <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-[#FAF9F6] px-4 py-3">
              <div>
                <div className="text-sm font-medium text-[#1C1917]">
                  {lang === 'bn' ? 'অংশগ্রহণকারী সংখ্যা' : 'Number of Attendees'}
                </div>
                <div className="text-xs text-stone-500 tabular-nums">
                  {lang === 'bn'
                    ? `${event.seatsAvailable}টি আসন অবশিষ্ট`
                    : `${event.seatsAvailable} seats remaining`}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease seats"
                  onClick={() => setSeats((s) => Math.max(1, s - 1))}
                  disabled={seats <= 1}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-stone-300 bg-white text-[#1C1917] hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-mono text-sm font-semibold tabular-nums">
                  {seats}
                </span>
                <button
                  type="button"
                  aria-label="Increase seats"
                  onClick={() => setSeats((s) => Math.min(maxSeats, s + 1))}
                  disabled={seats >= maxSeats}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-stone-300 bg-white text-[#1C1917] hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="th-name"
                className="block text-sm font-medium text-[#1C1917] mb-1"
              >
                {lang === 'bn' ? 'পূর্ণ নাম' : 'Full Name'}
              </label>
              <input
                id="th-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'bn' ? 'রাফিউল করিম' : 'Rafiul Karim'}
                className="w-full rounded-md border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="th-contact"
                className="block text-sm font-medium text-[#1C1917] mb-1"
              >
                {lang === 'bn' ? 'মোবাইল নম্বর অথবা ইমেইল' : 'Phone Number or Email'}
              </label>
              <input
                id="th-contact"
                type="text"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                placeholder="017XXXXXXXX / citizen@example.com"
                className="w-full rounded-md border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="th-question"
                className="block text-sm font-medium text-[#1C1917] mb-1"
              >
                {lang === 'bn'
                  ? 'মঞ্চে কোনো প্রশ্ন করতে চাইলে লিখুন (ঐচ্ছিক)'
                  : 'Submit a Citizen Question Ahead of Time (Optional)'}
              </label>
              <textarea
                id="th-question"
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'আপনার এলাকার শিক্ষা, স্বাস্থ্য বা যোগাযোগ বিষয়ক প্রশ্ন...'
                    : 'Your question on local schools, clinics, or civic budgets...'
                }
                className="w-full rounded-md border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#14532D] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-stone-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-stone-100 cursor-pointer"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer"
              >
                {lang === 'bn' ? 'আসন নিশ্চিত করুন' : 'Confirm Seat'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
