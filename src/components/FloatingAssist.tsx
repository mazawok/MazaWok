import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Phone,
  RotateCcw,
  Send,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { buildWhatsAppUrl, formatPhoneTel, getDirectionsUrl } from '../lib/helpers';
import { useRouter } from '../lib/router';
import { AssistantBadgeIcon, WhatsAppBadgeIcon, WhatsAppIcon } from './BrandIcons';

type ActionKind = 'map' | 'whatsapp' | 'call' | 'menu';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: ActionKind[];
  isError?: boolean;
}

const TOKEN_MAP: Array<{ token: string; action: ActionKind }> = [
  { token: '[[MAP_LINK]]', action: 'map' },
  { token: '[[WHATSAPP_LINK]]', action: 'whatsapp' },
  { token: '[[CALL_LINK]]', action: 'call' },
  { token: '[[MENU_LINK]]', action: 'menu' },
];

const LOCATION_RE =
  /\b(map|maps|google\s*map|location|address|direction|directions|where|kidhar|kahan|kaha|rasta|route|plaza|g-?15|sector|find\s*you)\b|لوکیشن|پتہ|پتا|نقشہ|راستہ|کہاں|کدھر/i;
const PHONE_RE =
  /\b(call|phone|number|num|no\.|contact|rabta|mobile|tel)\b|نمبر|فون|کال|رابطہ/i;
const ORDER_WA_RE =
  /\b(whatsapp|order|delivery|takeaway|book|reserve|reservation|table)\b|واٹس\s*ایپ|آرڈر|ڈیلیوری|ٹیبل|بکنگ/i;
const MENU_RE =
  /\b(full\s*menu|all\s*menu|menu|prices|price\s*list|rate\s*list|dishes|items|products|categories)\b|مینو|قیمتیں|ریٹ|فہرست|ڈشز/i;

function parseAssistantReply(
  rawReply: string,
  userPrompt: string,
): { cleanText: string; actions: ActionKind[] } {
  let cleanText = rawReply;
  const actions: ActionKind[] = [];
  const addAction = (kind: ActionKind) => {
    if (!actions.includes(kind)) actions.push(kind);
  };

  for (const { token, action } of TOKEN_MAP) {
    if (cleanText.includes(token)) {
      addAction(action);
      cleanText = cleanText.split(token).join('');
    }
  }

  // Strip any unexpected bracketed uppercase action tags if emitted
  cleanText = cleanText.replace(/\[\[[A-Z0-9_]+\]\]/g, '').trim();

  // Reliably surface helpful verified links when the customer asked for them
  if (LOCATION_RE.test(userPrompt)) addAction('map');
  if (PHONE_RE.test(userPrompt)) addAction('call');
  if (ORDER_WA_RE.test(userPrompt)) addAction('whatsapp');
  if (MENU_RE.test(userPrompt) && actions.length < 3) addAction('menu');

  return {
    cleanText: cleanText || rawReply.trim(),
    actions: actions.slice(0, 3),
  };
}

export const FloatingAssist: React.FC = () => {
  const { lang, settings } = useApp();
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const whatsappHref = useMemo(
    () =>
      buildWhatsAppUrl(
        settings.whatsappNumber,
        lang === 'ur'
          ? 'السلام علیکم مزہ ووک! مجھے آرڈر یا معلومات چاہئیں۔'
          : 'Assalam-o-Alaikum Maza Wok! I would like to place an order or ask a question.',
      ),
    [settings.whatsappNumber, lang],
  );

  const directionsHref = useMemo(() => getDirectionsUrl(settings.address), [settings.address]);
  const callHref = useMemo(() => formatPhoneTel(settings.phonePrimary), [settings.phonePrimary]);

  const quickPrompts = useMemo(
    () =>
      lang === 'ur'
        ? [
            'مینو اور قیمتیں',
            'چکن موموز کی قیمت؟',
            'فون نمبر کیا ہے؟',
            'گوگل لوکیشن بھیجیں',
          ]
        : ['Menu & prices', 'Chicken momos price?', 'Phone number?', 'Google Maps location'],
    [lang],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [open, messages, sending]);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, 500);
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => !m.isError)
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text:
            lang === 'ur'
              ? 'آپ اس وقت آف لائن ہیں۔ انٹرنیٹ بحال ہونے پر دوبارہ کوشش کریں، یا براہِ راست کال / مینو دیکھیں۔'
              : 'You appear to be offline. Please try again once reconnected, or browse the saved menu or call us directly.',
          actions: ['call', 'menu'],
          isError: true,
        },
      ]);
      return;
    }

    setSending(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          lang,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };

      if (!res.ok || typeof data.reply !== 'string' || !data.reply.trim()) {
        const fallbackErr =
          lang === 'ur'
            ? 'اس وقت جواب موصول نہیں ہو سکا۔ براہِ کرم تھوڑی دیر بعد کوشش کریں یا واٹس ایپ / کال پر رابطہ کریں۔'
            : data.error ||
              'Sorry, I could not reply right now. Please try again or reach us on WhatsApp or phone.';
        setMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now()}`,
            role: 'assistant',
            text: lang === 'ur' ? fallbackErr : data.error || fallbackErr,
            actions: ['whatsapp', 'call'],
            isError: true,
          },
        ]);
        return;
      }

      const parsed = parseAssistantReply(data.reply, trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: parsed.cleanText,
          actions: parsed.actions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text:
            lang === 'ur'
              ? 'نیٹ ورک کا مسئلہ ہے۔ براہِ کرم دوبارہ کوشش کریں یا واٹس ایپ / کال پر رابطہ کریں۔'
              : 'Network error while sending your message. Please try again or reach us on WhatsApp or phone.',
          actions: ['whatsapp', 'call'],
          isError: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  const renderAction = (kind: ActionKind) => {
    const baseClass =
      'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-line bg-canvas text-xs font-medium text-ink-strong hover:bg-surface-tint transition-colors whitespace-nowrap cursor-pointer';
    if (kind === 'map') {
      return (
        <a
          key={kind}
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClass}
        >
          <MapPin className="w-3.5 h-3.5 text-flame shrink-0" />
          <span>{lang === 'ur' ? 'گوگل میپس لوکیشن' : 'Google Maps'}</span>
        </a>
      );
    }
    if (kind === 'whatsapp') {
      return (
        <a
          key={kind}
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClass}
        >
          <WhatsAppIcon className="w-3.5 h-3.5 text-[#1E9E52] shrink-0" />
          <span>{lang === 'ur' ? 'واٹس ایپ آرڈر' : 'WhatsApp'}</span>
        </a>
      );
    }
    if (kind === 'call') {
      return (
        <a key={kind} href={callHref} className={`${baseClass} font-latin tabular-nums`}>
          <Phone className="w-3.5 h-3.5 text-brand-ink shrink-0" />
          <span>{settings.phonePrimary}</span>
        </a>
      );
    }
    return (
      <button
        key={kind}
        type="button"
        onClick={() => {
          setOpen(false);
          navigate('/menu');
        }}
        className={baseClass}
      >
        <UtensilsCrossed className="w-3.5 h-3.5 text-wine-ink shrink-0" />
        <span>{lang === 'ur' ? 'مکمل مینو' : 'View Menu'}</span>
      </button>
    );
  };

  const welcomeText =
    lang === 'ur'
      ? 'السلام علیکم! میں مزہ ووک اسسٹنٹ ہوں۔ مینو، قیمتوں (سنگل/فیملی)، اوقاتِ کار، فون نمبر یا گوگل میپس لوکیشن کے بارے میں کچھ بھی پوچھیں۔'
      : 'Assalam-o-Alaikum! Ask me about our menu, Single or Family PKR prices, hours, delivery areas, phone numbers, or Google Maps location.';

  return (
    <>
      {/* Compact floating chat panel */}
      {open && (
        <section
          role="dialog"
          aria-label={lang === 'ur' ? 'مزہ ووک اسسٹنٹ' : 'Maza Wok Assistant'}
          className="fixed z-[48] bg-surface text-ink border border-line rounded-2xl shadow-2xl flex flex-col overflow-hidden max-sm:inset-x-3 max-sm:max-h-[68dvh] sm:end-4 sm:w-[370px] sm:max-h-[66dvh] md:max-h-[min(500px,calc(100dvh-11.5rem))] chat-panel-pos"
        >
          {/* Chat Header */}
          <div className="bg-band-deep text-[#FAF7F0] px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={ASSETS.logo}
                alt="Maza Wok"
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#E6CF92]/40"
              />
              <div className="min-w-0 leading-tight">
                <h2 className="text-sm font-semibold truncate">
                  {lang === 'ur' ? 'مزہ ووک اسسٹنٹ' : 'Maza Wok Assistant'}
                </h2>
                <p className="text-[11px] text-[#D1DEDC] truncate">
                  {lang === 'ur' ? 'مینو، قیمتیں اور لوکیشن' : 'Menu, prices & location'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  aria-label={lang === 'ur' ? 'نئی چیٹ شروع کریں' : 'Clear chat'}
                  title={lang === 'ur' ? 'نئی چیٹ' : 'New chat'}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#D1DEDC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={lang === 'ur' ? 'چیٹ بند کریں' : 'Close chat'}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#D1DEDC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-canvas/60 text-sm"
          >
            {/* Welcome bubble */}
            <div className="flex flex-col items-start gap-2">
              <div
                dir="auto"
                className="max-w-[88%] rounded-2xl rounded-ts-sm bg-surface border border-line px-3.5 py-2.5 text-ink leading-relaxed text-[13px]"
              >
                {welcomeText}
              </div>

              {messages.length === 0 && (
                <div className="flex flex-wrap gap-1.5 max-w-full pt-0.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="px-2.5 py-1.5 rounded-lg border border-brand-line/35 bg-surface text-xs font-medium text-ink-strong hover:bg-surface-tint transition-colors cursor-pointer text-start"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    dir="auto"
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line break-words leading-relaxed text-[13px] ${
                      isUser
                        ? 'rounded-te-sm bg-brand-btn text-white'
                        : msg.isError
                          ? 'rounded-ts-sm bg-danger-bg border border-wine-line/35 text-ink'
                          : 'rounded-ts-sm bg-surface border border-line text-ink'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.actions.map((kind) => renderAction(kind))}
                    </div>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-ts-sm bg-surface border border-line px-3.5 py-2 text-xs text-ink-muted">
                  {lang === 'ur' ? 'جواب لکھا جا رہا ہے...' : 'Replying...'}
                </div>
              </div>
            )}
          </div>

          {/* Input composer */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-surface border-t border-line flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              dir="auto"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={500}
              placeholder={
                lang === 'ur' ? 'قیمت، مینو یا لوکیشن پوچھیں...' : 'Ask about menu, prices, location...'
              }
              aria-label={lang === 'ur' ? 'پیغام لکھیں' : 'Type a message'}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-canvas border border-line text-sm text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-brand-line"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label={lang === 'ur' ? 'بھیجیں' : 'Send message'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-flame text-white hover:bg-flame-hover disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4 rtl:-scale-x-100" />
            </button>
          </form>
        </section>
      )}

      {/* Floating dock (matching compact Chatbot + WhatsApp pills) — visible on every page */}
      <div className="fixed end-3 md:end-4 z-[45] flex flex-col items-stretch gap-2 bottom-fab">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={
            open
              ? lang === 'ur'
                ? 'اسسٹنٹ چیٹ بند کریں'
                : 'Close assistant chat'
              : lang === 'ur'
                ? 'مزہ ووک اسسٹنٹ سے پوچھیں'
                : 'Ask Maza Wok Assistant'
          }
          title={lang === 'ur' ? 'مزہ ووک اسسٹنٹ' : 'Maza Wok Assistant'}
          className="inline-flex items-center gap-2 h-9 md:h-10 ps-1.5 pe-3 md:ps-[7px] md:pe-3.5 rounded-full bg-white border-[1.5px] border-[#F8A97E] text-[#9C2B09] shadow-[0_4px_14px_rgba(234,88,12,0.22)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:border-[#F27A3B] hover:shadow-[0_6px_18px_rgba(234,88,12,0.3)] active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
        >
          {open ? (
            <span className="w-6 h-6 md:w-[26px] md:h-[26px] rounded-[6px] bg-gradient-to-b from-[#FFB84D] via-[#F96B24] to-[#D63A0C] text-white inline-flex items-center justify-center shrink-0">
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          ) : (
            <AssistantBadgeIcon className="w-6 h-6 md:w-[26px] md:h-[26px] shrink-0" />
          )}
          <span
            className={
              lang === 'ur'
                ? 'text-[11px] md:text-xs font-bold leading-none'
                : 'font-latin text-[10.5px] md:text-[11.5px] font-bold tracking-[0.04em] uppercase leading-none'
            }
          >
            {open
              ? lang === 'ur'
                ? 'بند کریں'
                : 'CLOSE'
              : lang === 'ur'
                ? 'چیٹ کریں'
                : 'CHAT NOW'}
          </span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={lang === 'ur' ? 'واٹس ایپ پر رابطہ کریں' : 'Contact us on WhatsApp'}
          title="WhatsApp"
          className="inline-flex items-center gap-2 h-9 md:h-10 ps-1.5 pe-3 md:ps-[7px] md:pe-3.5 rounded-full bg-white border-[1.5px] border-[#6CE086] text-[#0B6E31] shadow-[0_4px_14px_rgba(37,211,102,0.22)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:border-[#39D35E] hover:shadow-[0_6px_18px_rgba(37,211,102,0.3)] active:scale-[0.97] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
        >
          <WhatsAppBadgeIcon className="w-6 h-6 md:w-[26px] md:h-[26px] shrink-0" />
          <span
            className={
              lang === 'ur'
                ? 'text-[11px] md:text-xs font-bold leading-none'
                : 'font-latin text-[10.5px] md:text-[11.5px] font-bold tracking-[0.04em] uppercase leading-none'
            }
          >
            {lang === 'ur' ? 'رابطہ کریں' : 'CONTACT US'}
          </span>
        </a>
      </div>
    </>
  );
};
