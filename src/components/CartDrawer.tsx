import React, { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPkr } from '../lib/helpers';
import { useRouter } from '../lib/router';

export const CartDrawer: React.FC = () => {
  const {
    t,
    lang,
    cart,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    toastMessage,
  } = useApp();
  const { navigate } = useRouter();

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  return (
    <>
      {/* Subtle non-blocking confirmation toast (bottom-start so it clears the floating dock) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-fab start-3 md:start-4 z-50 bg-band-deep text-[#FAF7F0] px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium border border-[#E6CF92]/30 max-w-[calc(100vw-11.25rem)] sm:max-w-sm"
        >
          {toastMessage}
        </div>
      )}

      {cartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.order.yourOrder}
        >
          <div
            className="fixed inset-0 bg-[#102223]/55 dark:bg-black/75"
            onClick={() => setCartDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-md bg-surface h-full flex flex-col border-s border-line pt-safe pb-safe">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-brand-ink" />
                <h2 className="font-display text-xl font-semibold text-ink-strong">
                  {t.order.yourOrder}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close basket"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-ink-muted hover:bg-canvas cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-brand-ink/40 mb-3" />
                  <p className="text-ink-muted mb-5">{t.order.emptyCart}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/menu');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover transition-colors cursor-pointer"
                  >
                    {t.order.browseMenu}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {cart.map((item) => (
                    <li
                      key={`${item.itemId}-${item.size}`}
                      className="py-4 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink text-sm leading-snug">
                          {lang === 'ur' && item.nameUr ? item.nameUr : item.name}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {item.size === 'Family' ? t.menu.family : t.menu.single} ·{' '}
                          <span className="font-latin tabular-nums">
                            {formatPkr(item.unitPrice)}
                          </span>
                        </p>
                        <div className="mt-2.5 inline-flex items-center gap-2 border border-line rounded-lg bg-canvas">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.itemId, item.size, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 inline-flex items-center justify-center text-ink-strong hover:bg-surface-tint rounded-s-lg cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold tabular-nums font-latin">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.itemId, item.size, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 inline-flex items-center justify-center text-ink-strong hover:bg-surface-tint rounded-e-lg cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-sm font-semibold text-ink-strong font-latin tabular-nums">
                          {formatPkr(item.unitPrice * item.qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.itemId, item.size)}
                          aria-label={t.order.remove}
                          className="text-xs text-wine-ink hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.order.remove}</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-line px-6 py-5 bg-canvas space-y-3">
                <div className="flex items-center justify-between text-base">
                  <span className="text-ink-muted">{t.order.subtotal}</span>
                  <span className="font-semibold text-ink-strong font-latin tabular-nums">
                    {formatPkr(cartSubtotal)}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">{t.order.paymentTerm}</p>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="px-4 py-2.5 rounded-lg border border-line bg-surface text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {t.order.clearCart}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/order');
                    }}
                    className="flex-1 px-5 py-2.5 rounded-lg bg-flame text-white text-sm font-semibold hover:bg-flame-hover transition-colors cursor-pointer"
                  >
                    {t.order.proceedCheckout}
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
