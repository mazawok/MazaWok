import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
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
    <div className="bg-[#F6F3EC] min-h-screen">
      <section className="bg-[#1B3738] text-[#FAF7F0] py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
            {t.contact.heading}
          </h1>
          <p className="mt-2.5 text-base text-[#D7E2E0] max-w-xl">{t.contact.subcopy}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Details */}
          <div className="lg:col-span-5 space-y-6">
            <dl className="divide-y divide-[#DED8CA] border-y border-[#DED8CA]">
              <div className="py-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#6E1F2A] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-[#4A5656]">{t.contact.addressLabel}</dt>
                  <dd className="text-base text-[#1D2828] mt-0.5">
                    {lang === 'ur' ? settings.addressUr || settings.address : settings.address}
                  </dd>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#6E1F2A] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-[#4A5656]">{t.contact.phonesLabel}</dt>
                  <dd className="text-base text-[#1D2828] mt-0.5 font-latin tabular-nums flex flex-wrap gap-x-4 gap-y-1">
                    <a
                      href={formatPhoneTel(settings.phonePrimary)}
                      className="font-medium hover:text-[#315D5E] underline underline-offset-2"
                    >
                      {settings.phonePrimary}
                    </a>
                    {settings.phoneSecondary && (
                      <a
                        href={formatPhoneTel(settings.phoneSecondary)}
                        className="font-medium hover:text-[#315D5E] underline underline-offset-2"
                      >
                        {settings.phoneSecondary}
                      </a>
                    )}
                  </dd>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#6E1F2A] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-[#4A5656]">{t.contact.emailsLabel}</dt>
                  <dd className="text-sm text-[#1D2828] mt-0.5 font-latin flex flex-col gap-0.5 break-all">
                    <a href={`mailto:${settings.emailPrimary}`} className="hover:text-[#315D5E]">
                      {settings.emailPrimary}
                    </a>
                    {settings.emailSecondary && (
                      <a href={`mailto:${settings.emailSecondary}`} className="hover:text-[#315D5E]">
                        {settings.emailSecondary}
                      </a>
                    )}
                  </dd>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#6E1F2A] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-semibold text-[#4A5656]">{t.contact.hoursLabel}</dt>
                  <dd className="text-base text-[#1D2828] mt-0.5 font-latin tabular-nums">
                    {formatTime12h(settings.openTime)} – {formatTime12h(settings.closeTime)} (PKT)
                  </dd>
                  <dd className="text-xs font-medium text-[#315D5E] mt-1">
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

            <div className="flex flex-wrap gap-3">
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C]"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{t.contact.chatWhatsapp}</span>
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#315D5E]/40 text-[#1B3738] text-sm font-semibold hover:bg-[#E9F0EF]"
              >
                <span>{t.contact.directionsBtn}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Optional WhatsApp updates opt-in */}
            <div className="bg-[#315D5E] text-[#FAF7F0] rounded-xl p-5 space-y-2">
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
          <div className="lg:col-span-7 bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 md:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#1B3738]">
              {t.contact.formTitle}
            </h2>
            <p className="text-sm text-[#4A5656] mt-1 mb-6">{t.contact.formSub}</p>

            {sent ? (
              <div className="py-6 space-y-3">
                <p className="font-display text-xl font-semibold text-[#315D5E]">
                  {t.contact.sentTitle}
                </p>
                <p className="text-base text-[#4A5656]">{t.contact.sentBody}</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-sm font-semibold text-[#6E1F2A] hover:underline cursor-pointer pt-2"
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
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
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
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm font-latin focus:outline-none focus:border-[#315D5E]"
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
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
                  />
                </div>
                {errorMsg && (
                  <p role="alert" className="text-sm font-medium text-[#6E1F2A]">
                    {errorMsg}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="px-6 py-3 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {sending ? t.contact.sending : t.contact.send}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Embedded Google Map */}
        <LocationMap className="h-[380px] md:h-[440px]" onPlaceUri={setPlaceUri} />
      </div>
    </div>
  );
};
