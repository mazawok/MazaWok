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
      {/* Subtle non-blocking confirmation toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 end-4 z-50 bg-[#1B3738] text-[#FAF7F0] px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium border border-[#E6CF92]/30"
        >
          {toastMessage}
        </div>
      )}

      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.order.yourOrder}>
          <div
            className="fixed inset-0 bg-[#102223]/55"
            onClick={() => setCartDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-md bg-[#FCFBF8] h-full flex flex-col border-s border-[#DED8CA]">
            <div className="px-6 py-4 border-b border-[#DED8CA] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#315D5E]" />
                <h2 className="font-display text-xl font-semibold text-[#1B3738]">
                  {t.order.yourOrder}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close basket"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#4A5656] hover:bg-[#F6F3EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#315D5E]/40 mb-3" />
                  <p className="text-[#4A5656] mb-5">{t.order.emptyCart}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/menu');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] transition-colors cursor-pointer"
                  >
                    {t.order.browseMenu}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#DED8CA]">
                  {cart.map((item) => (
                    <li key={`${item.itemId}-${item.size}`} className="py-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1D2828] text-sm leading-snug">
                          {lang === 'ur' && item.nameUr ? item.nameUr : item.name}
                        </p>
                        <p className="text-xs text-[#4A5656] mt-0.5">
                          {item.size === 'Family' ? t.menu.family : t.menu.single} ·{' '}
                          <span className="font-latin tabular-nums">{formatPkr(item.unitPrice)}</span>
                        </p>
                        <div className="mt-2.5 inline-flex items-center gap-2 border border-[#DED8CA] rounded-lg bg-[#F6F3EC]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.itemId, item.size, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 inline-flex items-center justify-center text-[#1B3738] hover:bg-[#E9F0EF] rounded-s-lg cursor-pointer"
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
                            className="w-8 h-8 inline-flex items-center justify-center text-[#1B3738] hover:bg-[#E9F0EF] rounded-e-lg cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-sm font-semibold text-[#1B3738] font-latin tabular-nums">
                          {formatPkr(item.unitPrice * item.qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.itemId, item.size)}
                          aria-label={t.order.remove}
                          className="text-xs text-[#6E1F2A] hover:underline inline-flex items-center gap-1 cursor-pointer"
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
              <div className="border-t border-[#DED8CA] px-6 py-5 bg-[#F6F3EC] space-y-3">
                <div className="flex items-center justify-between text-base">
                  <span className="text-[#4A5656]">{t.order.subtotal}</span>
                  <span className="font-semibold text-[#1B3738] font-latin tabular-nums">
                    {formatPkr(cartSubtotal)}
                  </span>
                </div>
                <p className="text-xs text-[#4A5656]">{t.order.paymentTerm}</p>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="px-4 py-2.5 rounded-lg border border-[#DED8CA] bg-[#FCFBF8] text-sm font-medium text-[#4A5656] hover:text-[#1D2828] cursor-pointer"
                  >
                    {t.order.clearCart}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/order');
                    }}
                    className="flex-1 px-5 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] transition-colors cursor-pointer"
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
