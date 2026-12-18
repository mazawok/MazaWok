import React, { useMemo, useState } from 'react';
import { Check, Copy, Mail, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { WhatsAppIcon } from '../components/BrandIcons';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildMailtoUrl,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatPkr,
  generateDocId,
  generateOrderRef,
} from '../lib/helpers';
import { Link } from '../lib/router';
import { FIELD_LIMITS, OrderType } from '../types';

interface ConfirmedOrder {
  orderRef: string;
  message: string;
  whatsappUrl: string;
  mailtoUrl: string;
  totalPkr: number;
  savedToLog: boolean;
}

export const OrderPage: React.FC = () => {
  const {
    t,
    lang,
    settings,
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useApp();

  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [zoneId, setZoneId] = useState(() => settings.deliveryZones[0]?.id ?? '');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedZone = useMemo(
    () => settings.deliveryZones.find((z) => z.id === zoneId) ?? settings.deliveryZones[0],
    [settings.deliveryZones, zoneId],
  );

  const deliveryFee = orderType === 'delivery' && selectedZone ? selectedZone.feePkr : 0;
  const totalPkr = cartSubtotal + deliveryFee;
  const belowMinOrder =
    orderType === 'delivery' &&
    Boolean(selectedZone) &&
    cart.length > 0 &&
    cartSubtotal < (selectedZone?.minOrderPkr ?? 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (honeypot.trim().length > 0) return;
    if (cart.length === 0) {
      setFormError('Please add at least one dish to your basket first.');
      return;
    }

    const name = customerName.trim().slice(0, FIELD_LIMITS.customerName);
    const phone = customerPhone.trim().slice(0, FIELD_LIMITS.phone);
    const addr = address.trim().slice(0, FIELD_LIMITS.address);
    const mark = landmark.trim().slice(0, FIELD_LIMITS.landmark);
    const note = notes.trim().slice(0, FIELD_LIMITS.notes);

    if (name.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (orderType === 'delivery') {
      if (belowMinOrder && selectedZone) {
        setFormError(
          `Minimum delivery order for ${selectedZone.name} is ${formatPkr(selectedZone.minOrderPkr)}.`,
        );
        return;
      }
      if (addr.length < 5) {
        setFormError('Please enter your house or street address for delivery.');
        return;
      }
    }

    setSubmitting(true);
    const orderRef = generateOrderRef();
    const orderLines = cart.slice(0, FIELD_LIMITS.maxCartLines).map((c) => ({
      itemId: c.itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || 'item',
      name: c.name.slice(0, FIELD_LIMITS.dishName),
      size: c.size,
      qty: Math.max(1, Math.min(FIELD_LIMITS.maxQty, Math.round(c.qty))),
      unitPrice: Math.max(0, Math.min(FIELD_LIMITS.maxPrice, Math.round(c.unitPrice))),
    }));

    const subtotal = orderLines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
    const fee = Math.round(deliveryFee);
    const total = subtotal + fee;

    const message = buildWhatsAppOrderMessage({
      orderRef,
      orderType,
      customerName: name,
      customerPhone: phone,
      deliveryZone: orderType === 'delivery' ? selectedZone?.name : undefined,
      address: orderType === 'delivery' ? addr : undefined,
      landmark: orderType === 'delivery' ? mark : undefined,
      notes: note || undefined,
      items: orderLines,
      subtotalPkr: subtotal,
      deliveryFeePkr: fee,
      totalPkr: total,
    });

    let savedToLog = false;
    try {
      const orderId = generateDocId('ord');
      await setDoc(doc(db, 'orders', orderId), {
        orderRef,
        orderType,
        customerName: name,
        customerPhone: phone,
        deliveryZone: orderType === 'delivery' && selectedZone ? selectedZone.name.slice(0, 80) : '',
        address: orderType === 'delivery' ? addr : '',
        landmark: orderType === 'delivery' ? mark : '',
        notes: note,
        items: orderLines,
        subtotalPkr: subtotal,
        deliveryFeePkr: fee,
        totalPkr: total,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      savedToLog = true;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'orders');
      } catch {
        // Structured error logged; still allow WhatsApp order so a customer order is never lost.
      }
    }

    setConfirmed({
      orderRef,
      message,
      whatsappUrl: buildWhatsAppUrl(settings.whatsappNumber, message),
      mailtoUrl: buildMailtoUrl(settings, `New Order ${orderRef} – Maza Wok`, message),
      totalPkr: total,
      savedToLog,
    });
    setSubmitting(false);
    clearCart();
  };

  const handleCopy = async () => {
    if (!confirmed) return;
    try {
      await navigator.clipboard.writeText(confirmed.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#F6F3EC] min-h-screen">
      <section className="bg-[#1B3738] text-[#FAF7F0] py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
            {t.order.heading}
          </h1>
          <p className="mt-2.5 text-base text-[#D7E2E0] max-w-2xl">{t.order.subcopy}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
        {confirmed ? (
          <div className="max-w-2xl mx-auto bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 md:p-10">
            <p className="text-sm font-semibold text-[#315D5E] font-latin tabular-nums">
              {confirmed.orderRef} · {formatPkr(confirmed.totalPkr)}
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#1B3738] mt-1">
              {t.order.confirmedHeading}
            </h2>
            <p className="mt-3 text-base text-[#4A5656] leading-relaxed">
              {t.order.confirmedSub}
            </p>
            {!confirmed.savedToLog && (
              <p className="mt-2 text-xs text-[#6E1F2A]">
                Note: The online order log could not be reached right now, so please send the WhatsApp message below to place your order directly.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={confirmed.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C24112] text-white text-sm md:text-base font-semibold hover:bg-[#A4350C] transition-colors min-h-[46px]"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>{t.order.openWhatsappBtn}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#DED8CA] bg-[#F6F3EC] text-sm font-semibold text-[#1B3738] hover:bg-[#E9F0EF] cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? t.order.copied : t.order.copyMessageBtn}</span>
              </button>
              <a
                href={confirmed.mailtoUrl}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#DED8CA] text-sm font-medium text-[#315D5E] hover:bg-[#E9F0EF]"
              >
                <Mail className="w-4 h-4" />
                <span>{t.order.emailCopyBtn}</span>
              </a>
            </div>

            <pre className="mt-6 p-4 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-xs md:text-sm text-[#1D2828] whitespace-pre-wrap font-latin leading-relaxed overflow-x-auto">
              {confirmed.message}
            </pre>

            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="text-sm font-semibold text-[#315D5E] hover:underline cursor-pointer"
              >
                {t.order.newOrderBtn}
              </button>
              <Link to="/menu" className="text-sm text-[#4A5656] hover:text-[#1B3738]">
                {t.order.browseMenu}
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="max-w-xl mx-auto text-center bg-[#FCFBF8] border border-[#DED8CA] rounded-xl py-16 px-6">
            <ShoppingBag className="w-10 h-10 text-[#315D5E]/40 mx-auto mb-3" />
            <p className="text-lg font-medium text-[#1B3738]">{t.order.emptyCart}</p>
            <Link
              to="/menu"
              className="mt-5 inline-flex items-center px-6 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] transition-colors"
            >
              {t.order.browseMenu}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Basket summary */}
            <div className="lg:col-span-5 bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#DED8CA]">
                <h2 className="font-display text-xl font-semibold text-[#1B3738]">
                  {t.order.yourOrder}
                </h2>
                <Link to="/menu" className="text-xs font-semibold text-[#315D5E] hover:underline">
                  + {t.menu.add}
                </Link>
              </div>

              <ul className="divide-y divide-[#DED8CA]">
                {cart.map((item) => (
                  <li key={`${item.itemId}-${item.size}`} className="py-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#1D2828]">
                        {lang === 'ur' && item.nameUr ? item.nameUr : item.name}
                      </p>
                      <p className="text-xs text-[#4A5656] mt-0.5">
                        {item.size === 'Family' ? t.menu.family : t.menu.single} ·{' '}
                        <span className="font-latin tabular-nums">{formatPkr(item.unitPrice)}</span>
                      </p>
                      <div className="mt-2 inline-flex items-center border border-[#DED8CA] rounded-lg bg-[#F6F3EC]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.itemId, item.size, -1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#E9F0EF] rounded-s-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold font-latin tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.itemId, item.size, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#E9F0EF] rounded-e-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-sm font-semibold text-[#1B3738] font-latin tabular-nums">
                        {formatPkr(item.qty * item.unitPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.itemId, item.size)}
                        aria-label={t.order.remove}
                        className="text-xs text-[#6E1F2A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{t.order.remove}</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 pt-4 border-t border-[#DED8CA] space-y-2 text-sm">
                <div className="flex justify-between text-[#4A5656]">
                  <dt>{t.order.subtotal}</dt>
                  <dd className="font-latin tabular-nums">{formatPkr(cartSubtotal)}</dd>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between text-[#4A5656]">
                    <dt>
                      {t.order.deliveryFee}
                      {selectedZone ? ` (${selectedZone.etaMinutes})` : ''}
                    </dt>
                    <dd className="font-latin tabular-nums">{formatPkr(deliveryFee)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold text-[#1B3738] pt-2 border-t border-[#EAE4D7]">
                  <dt>{t.order.total}</dt>
                  <dd className="font-latin tabular-nums">{formatPkr(totalPkr)}</dd>
                </div>
              </dl>

              {belowMinOrder && selectedZone && (
                <p className="mt-3 text-xs font-medium text-[#6E1F2A]">
                  {t.order.minOrderNote}{' '}
                  <span className="font-latin tabular-nums">{formatPkr(selectedZone.minOrderPkr)}</span>.
                </p>
              )}
              <p className="mt-3 text-xs text-[#4A5656]">{t.order.paymentTerm}</p>
            </div>

            {/* Customer & fulfilment form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 md:p-8 space-y-6"
              noValidate
            >
              {/* Hidden honeypot spam field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="order-website">Website</label>
                <input
                  id="order-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Order type segmented control */}
              <div>
                <span className="block text-sm font-semibold text-[#1B3738] mb-2">
                  Fulfilment
                </span>
                <div className="grid grid-cols-3 p-1 rounded-lg bg-[#ECE7DC] border border-[#DED8CA] gap-1">
                  {(['delivery', 'takeaway', 'dine-in'] as OrderType[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setOrderType(mode)}
                      className={`py-2.5 px-3 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                        orderType === mode
                          ? 'bg-[#1B3738] text-[#FAF7F0]'
                          : 'text-[#374646] hover:text-[#1B3738]'
                      }`}
                    >
                      {mode === 'delivery'
                        ? t.order.delivery
                        : mode === 'takeaway'
                          ? t.order.takeaway
                          : t.order.dineIn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ord-name" className="block text-sm font-medium text-[#1D2828] mb-1.5">
                    {t.order.nameLabel} *
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.customerName}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
                  />
                </div>
                <div>
                  <label htmlFor="ord-phone" className="block text-sm font-medium text-[#1D2828] mb-1.5">
                    {t.order.phoneLabel} *
                  </label>
                  <input
                    id="ord-phone"
                    type="tel"
                    required
                    maxLength={FIELD_LIMITS.phone}
                    placeholder="03XX-XXXXXXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm font-latin focus:outline-none focus:border-[#315D5E]"
                  />
                </div>
              </div>

              {orderType === 'delivery' && (
                <div className="space-y-4">
                  {settings.deliveryZones.length > 0 && (
                    <div>
                      <label htmlFor="ord-zone" className="block text-sm font-medium text-[#1D2828] mb-1.5">
                        {t.order.zoneLabel}
                      </label>
                      <select
                        id="ord-zone"
                        value={zoneId}
                        onChange={(e) => setZoneId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
                      >
                        {settings.deliveryZones.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.name} — {formatPkr(z.feePkr)} (min {formatPkr(z.minOrderPkr)} · {z.etaMinutes})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label htmlFor="ord-address" className="block text-sm font-medium text-[#1D2828] mb-1.5">
                      {t.order.addressLabel} *
                    </label>
                    <input
                      id="ord-address"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.address}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="ord-landmark" className="block text-sm font-medium text-[#1D2828] mb-1.5">
                      {t.order.landmarkLabel}
                    </label>
                    <input
                      id="ord-landmark"
                      type="text"
                      maxLength={FIELD_LIMITS.landmark}
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="ord-notes" className="block text-sm font-medium text-[#1D2828] mb-1.5">
                  {t.order.notesLabel}
                </label>
                <textarea
                  id="ord-notes"
                  rows={3}
                  maxLength={FIELD_LIMITS.notes}
                  placeholder={t.order.notesPlaceholder}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm font-medium text-[#6E1F2A]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || belowMinOrder}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#C24112] text-white text-base font-semibold hover:bg-[#A4350C] disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>{submitting ? t.order.submitting : t.order.submitWhatsapp}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
