import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Mail } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildMailtoUrl,
  buildWhatsAppBookingMessage,
  buildWhatsAppUrl,
  generateDocId,
} from '../lib/helpers';
import { FIELD_LIMITS } from '../types';

const OCCASIONS = [
  'Family Dinner',
  'Birthday',
  'Friends Gathering',
  'Office Lunch',
  'Private Event',
  'Casual Dining',
];

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const ReservationsPage: React.FC = () => {
  const { t, settings } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(4);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ whatsappUrl: string; mailtoUrl: string } | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (honeypot.trim()) return;

    const cleanName = customerName.trim().slice(0, FIELD_LIMITS.customerName);
    const cleanPhone = phone.trim().slice(0, FIELD_LIMITS.phone);
    const cleanEmail = email.trim().slice(0, FIELD_LIMITS.email);
    const cleanNotes = notes.trim().slice(0, FIELD_LIMITS.notes);
    const cleanGuests = Math.max(1, Math.min(FIELD_LIMITS.maxGuests, Number(guests) || 1));

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      setErrorMsg('Please choose a valid date and time.');
      return;
    }

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'bookings', generateDocId('bk')), {
        customerName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        date,
        time,
        guests: cleanGuests,
        occasion: occasion.slice(0, FIELD_LIMITS.occasion),
        notes: cleanNotes,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'bookings');
      } catch {
        // Still allow WhatsApp/email confirmation so request is never lost.
      }
    }

    const msg = buildWhatsAppBookingMessage({
      customerName: cleanName,
      phone: cleanPhone,
      date,
      time,
      guests: cleanGuests,
      occasion,
      notes: cleanNotes || undefined,
    });

    setSubmitted({
      whatsappUrl: buildWhatsAppUrl(settings.whatsappNumber, msg),
      mailtoUrl: buildMailtoUrl(settings, `Booking Request (${date}) – Maza Wok`, msg),
    });
    setSubmitting(false);
  };

  return (
    <div className="bg-canvas min-h-screen">
      <section className="bg-band-deep text-[#FAF7F0] border-b border-transparent dark:border-line py-7 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight">
            {t.reservations.heading}
          </h1>
          <p className="mt-1.5 md:mt-2.5 text-sm md:text-base text-[#D7E2E0] max-w-2xl">
            {t.reservations.subcopy}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        <div className="lg:col-span-7 bg-surface border border-line rounded-2xl md:rounded-xl p-4 sm:p-6 md:p-8">
          {submitted ? (
            <div className="py-4 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-ink-strong">
                {t.reservations.successTitle}
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                {t.reservations.successBody}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={submitted.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-flame text-white text-sm font-semibold hover:bg-flame-hover"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>{t.reservations.confirmWhatsapp}</span>
                </a>
                <a
                  href={submitted.mailtoUrl}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-line text-sm font-semibold text-ink-strong hover:bg-surface-tint"
                >
                  <Mail className="w-4 h-4" />
                  <span>{t.reservations.sendEmail}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setNotes('');
                }}
                className="text-sm font-semibold text-brand-ink hover:underline cursor-pointer pt-2"
              >
                {t.reservations.another}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="bk-company">Company</label>
                <input
                  id="bk-company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="block text-sm font-medium mb-1.5">
                    {t.reservations.name} *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.customerName}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm focus:outline-none focus:border-brand-line"
                  />
                </div>
                <div>
                  <label htmlFor="bk-phone" className="block text-sm font-medium mb-1.5">
                    {t.reservations.phone} *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    maxLength={FIELD_LIMITS.phone}
                    placeholder="03XX-XXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm font-latin focus:outline-none focus:border-brand-line"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-email" className="block text-sm font-medium mb-1.5">
                  {t.reservations.email}
                </label>
                <input
                  id="bk-email"
                  type="email"
                  maxLength={FIELD_LIMITS.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm font-latin focus:outline-none focus:border-brand-line"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="bk-date" className="block text-sm font-medium mb-1.5">
                    {t.reservations.date} *
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    required
                    min={todayIso()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm font-latin focus:outline-none focus:border-brand-line"
                  />
                </div>
                <div>
                  <label htmlFor="bk-time" className="block text-sm font-medium mb-1.5">
                    {t.reservations.time} *
                  </label>
                  <input
                    id="bk-time"
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm font-latin focus:outline-none focus:border-brand-line"
                  />
                </div>
                <div>
                  <label htmlFor="bk-guests" className="block text-sm font-medium mb-1.5">
                    {t.reservations.guests} *
                  </label>
                  <input
                    id="bk-guests"
                    type="number"
                    min={1}
                    max={FIELD_LIMITS.maxGuests}
                    required
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm font-latin tabular-nums focus:outline-none focus:border-brand-line"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-occasion" className="block text-sm font-medium mb-1.5">
                  {t.reservations.occasion}
                </label>
                <select
                  id="bk-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm focus:outline-none focus:border-brand-line"
                >
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bk-notes" className="block text-sm font-medium mb-1.5">
                  {t.reservations.notes}
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  maxLength={FIELD_LIMITS.notes}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm focus:outline-none focus:border-brand-line"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-sm font-medium text-wine-ink">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 min-h-[46px] rounded-xl sm:rounded-lg bg-flame text-white text-sm font-semibold hover:bg-flame-hover disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? t.reservations.submitting : t.reservations.submit}
              </button>
              <p className="text-xs text-ink-muted">{t.reservations.manualNote}</p>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden rounded-xl border border-line">
            <SafeImage
              src={ASSETS.interior}
              alt="Maza Wok dining seating for families and groups"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          <div className="bg-band-brand text-[#FAF7F0] border border-transparent dark:border-line rounded-xl p-6 space-y-2 text-sm">
            <p className="font-display text-lg font-semibold text-[#F2E2B6]">
              RTA Plaza, G-15 Markaz
            </p>
            <p className="text-[#E2ECEA]">
              Call directly for same-day tables or larger group menus:
            </p>
            <p className="font-latin tabular-nums font-semibold pt-1">
              {settings.phonePrimary}
              {settings.phoneSecondary ? ` · ${settings.phoneSecondary}` : ''}
            </p>
            <p className="font-latin text-xs text-[#D7E2E0]">
              {settings.emailPrimary}
              {settings.emailSecondary ? ` · ${settings.emailSecondary}` : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
