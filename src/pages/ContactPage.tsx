import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CalendarDays, Clock, ExternalLink, Info, Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { LocationMap } from '../components/LocationMap';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildWhatsAppUrl,
  formatPhoneTel,
  formatTime12h,
  generateDocId,
  getDirectionsUrl,
  getOpenStatus,
} from '../lib/helpers';
import { Link } from '../lib/router';
import { FIELD_LIMITS } from '../types';

export const ContactPage: React.FC = () => {
  const { t, lang, settings } = useApp();
  const [placeUri, setPlaceUri] = useState<string | undefined>(undefined);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const status = getOpenStatus(settings.openTime, settings.closeTime, settings.closedDay);
  const directionsUrl = getDirectionsUrl(settings.address, placeUri);
  const chatUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum Maza Wok! I have a question.',
  );
  const broadcastUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum Maza Wok! Please add me to your WhatsApp broadcast for new dishes and seasonal offers.',
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (honeypot.trim()) return;

    const cleanName = name.trim().slice(0, FIELD_LIMITS.customerName);
    const cleanPhone = phone.trim().slice(0, FIELD_LIMITS.phone);
    const cleanMessage = message.trim().slice(0, FIELD_LIMITS.message);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (cleanMessage.length < 3) {
      setErrorMsg('Please enter a short message.');
      return;
    }

    setSending(true);
    try {
      await setDoc(doc(db, 'enquiries', generateDocId('enq')), {
        name: cleanName,
        phone: cleanPhone,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setErrorMsg('Could not submit message right now. Please reach us directly on WhatsApp or by phone.');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'enquiries');
      } catch {
        // Logged structured info.
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-canvas min-h-screen">
      <section className="bg-band-deep text-[#FAF7F0] border-b border-transparent dark:border-line py-7 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight">
            {t.contact.heading}
          </h1>
          <p className="mt-1.5 md:mt-2.5 text-sm md:text-base text-[#D7E2E0] max-w-xl">
            {t.contact.subcopy}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-16 space-y-8 md:space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* Details */}
          <div className="lg:col-span-5 space-y-6">
            <dl className="divide-y divide-line border-y border-line">
              <div className="py-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-ink-muted">{t.contact.addressLabel}</dt>
                  <dd className="text-base text-ink mt-0.5">
                    {lang === 'ur' ? settings.addressUr || settings.address : settings.address}
                  </dd>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Phone className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-ink-muted">{t.contact.phonesLabel}</dt>
                  <dd className="text-base text-ink mt-0.5 font-latin tabular-nums flex flex-wrap gap-x-4 gap-y-1">
                    <a
                      href={formatPhoneTel(settings.phonePrimary)}
                      className="font-medium hover:text-brand-ink underline underline-offset-2"
                    >
                      {settings.phonePrimary}
                    </a>
                    {settings.phoneSecondary && (
                      <a
                        href={formatPhoneTel(settings.phoneSecondary)}
                        className="font-medium hover:text-brand-ink underline underline-offset-2"
                      >
                        {settings.phoneSecondary}
                      </a>
                    )}
                  </dd>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Mail className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-ink-muted">{t.contact.emailsLabel}</dt>
                  <dd className="text-sm text-ink mt-0.5 font-latin flex flex-col gap-0.5 break-all">
                    <a href={`mailto:${settings.emailPrimary}`} className="hover:text-brand-ink">
                      {settings.emailPrimary}
                    </a>
                    {settings.emailSecondary && (
                      <a href={`mailto:${settings.emailSecondary}`} className="hover:text-brand-ink">
                        {settings.emailSecondary}
                      </a>
                    )}
                  </dd>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-ink-muted">{t.contact.hoursLabel}</dt>
                  <dd className="text-base text-ink mt-0.5 font-latin tabular-nums">
                    {formatTime12h(settings.openTime)} – {formatTime12h(settings.closeTime)} (PKT)
                  </dd>
                  <dd className="text-xs font-medium text-brand-ink mt-1">
                    {status.isClosedDay
                      ? t.status.closedToday
                      : status.isOpen
                        ? `${t.status.openNow} · ${t.status.closesAt} ${status.nextLabel}`
                        : `${t.status.closedNow} · ${t.status.opensAt} ${status.nextLabel}`}{' '}
                    ·{' '}
                    {settings.closedDay === 'None'
                      ? t.contact.daily
                      : `${t.contact.closedOn}: ${settings.closedDay}`}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 min-h-[44px] rounded-xl sm:rounded-lg bg-flame text-white text-xs sm:text-sm font-semibold hover:bg-flame-hover whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.contact.chatWhatsapp}</span>
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 min-h-[44px] rounded-xl sm:rounded-lg border border-brand-line/40 text-ink-strong text-xs sm:text-sm font-semibold hover:bg-surface-tint whitespace-nowrap"
              >
                <span className="truncate">{t.contact.directionsBtn}</span>
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </a>
            </div>

            {/* Quick app links on mobile (replaces removed mobile drawer links) */}
            <div className="md:hidden grid grid-cols-2 gap-2.5">
              <Link
                to="/reservations"
                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-surface border border-line text-xs font-semibold text-ink-strong active:bg-surface-tint transition-colors"
              >
                <CalendarDays className="w-4 h-4 text-wine-ink shrink-0" />
                <span className="truncate">{t.nav.reservations}</span>
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-surface border border-line text-xs font-semibold text-ink-strong active:bg-surface-tint transition-colors"
              >
                <Info className="w-4 h-4 text-brand-ink shrink-0" />
                <span className="truncate">{t.nav.about}</span>
              </Link>
            </div>

            {/* Optional WhatsApp updates opt-in */}
            <div className="bg-band-brand text-[#FAF7F0] border border-transparent dark:border-line rounded-2xl md:rounded-xl p-4 sm:p-5 space-y-2">
              <h2 className="font-display text-lg font-semibold text-[#F2E2B6]">
                {t.contact.broadcastTitle}
              </h2>
              <p className="text-sm text-[#E2ECEA]">{t.contact.broadcastBody}</p>
              <a
                href={broadcastUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline underline-offset-4 pt-1"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{t.contact.broadcastBtn}</span>
              </a>
            </div>
          </div>

          {/* Contact enquiry form */}
          <div className="lg:col-span-7 bg-surface border border-line rounded-2xl md:rounded-xl p-4 sm:p-6 md:p-8">
            <h2 className="font-display text-2xl font-semibold text-ink-strong">
              {t.contact.formTitle}
            </h2>
            <p className="text-sm text-ink-muted mt-1 mb-6">{t.contact.formSub}</p>

            {sent ? (
              <div className="py-6 space-y-3">
                <p className="font-display text-xl font-semibold text-brand-ink">
                  {t.contact.sentTitle}
                </p>
                <p className="text-base text-ink-muted">{t.contact.sentBody}</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-sm font-semibold text-wine-ink hover:underline cursor-pointer pt-2"
                >
                  {t.contact.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="enq-url">URL</label>
                  <input
                    id="enq-url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enq-name" className="block text-sm font-medium mb-1.5">
                      {t.contact.name} *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.customerName}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas border border-line text-sm focus:outline-none focus:border-brand-line"
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-phone" className="block text-sm font-medium mb-1.5">
                      {t.contact.phone} *
                    </label>
                    <input
                      id="enq-phone"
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
                  <label htmlFor="enq-msg" className="block text-sm font-medium mb-1.5">
                    {t.contact.message} *
                  </label>
                  <textarea
                    id="enq-msg"
                    rows={5}
                    required
                    maxLength={FIELD_LIMITS.message}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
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
                  disabled={sending}
                  className="w-full sm:w-auto px-6 py-3 min-h-[46px] rounded-xl sm:rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {sending ? t.contact.sending : t.contact.send}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Dedicated Location & Embedded Google Map section (targeted by bottom dock Location tab) */}
        <section
          id="location"
          className="scroll-mt-[calc(64px+env(safe-area-inset-top,0px))] md:scroll-mt-20 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-ink-strong flex items-center gap-2">
                <MapPin className="w-5 h-5 md:w-6 md:h-6 text-wine-ink shrink-0" />
                <span>{lang === 'ur' ? 'ہمارا مقام' : 'Our Location'}</span>
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                {lang === 'ur' ? settings.addressUr || settings.address : settings.address}
              </p>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline underline-offset-4 self-start sm:self-auto whitespace-nowrap"
            >
              <span>{t.contact.directionsBtn}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <LocationMap
            className="h-[280px] sm:h-[360px] md:h-[440px]"
            onPlaceUri={setPlaceUri}
          />
        </section>
      </div>
    </div>
  );
};
