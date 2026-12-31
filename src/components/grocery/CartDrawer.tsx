"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useGroceryCart } from "@/context/GroceryCartContext";
import {
  CartIcon,
  CheckCircleIcon,
  LeafIcon,
  TrashBinIcon,
  WhatsAppIcon,
} from "@/icons";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/utils/currency";
import { getProductLocalized, GROCERY_PRODUCTS } from "@/data/groceryData";
import { triggerHaptic } from "@/utils/haptics";
import { toast } from "sonner";

export const CartDrawer: React.FC = () => {
  const t = useTranslations("grocery");
  const locale = useLocale();
  const isEs = locale === "es";
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    subtotal,
    deliveryFee,
    discountRate,
    discountAmount,
    promoCode,
    applyPromoCode,
    removePromoCode,
    total,
    freeDeliveryThreshold,
    amountNeededForFreeDelivery,
  } = useGroceryCart();

  const [inputCoupon, setInputCoupon] = useState("");
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 639px)").matches : false,
  );

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsCompactViewport(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const cartIds = new Set(cart.map((item) => item.id));
  const quickAddOns = GROCERY_PRODUCTS.filter(
    (p) => p.inStock && p.price <= 3.0 && !cartIds.has(p.id),
  ).slice(0, 5);

  const progressPercent = Math.min(
    100,
    Math.round((subtotal / freeDeliveryThreshold) * 100),
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const res = applyPromoCode(inputCoupon);
    if (res.success) {
      toast.success(res.message);
      setInputCoupon("");
    } else {
      toast.error(res.message);
    }
  };

  const handleRemoveCoupon = () => {
    removePromoCode();
    toast.info(isEs ? "Código promocional eliminado." : "Promo code removed.");
  };

  const getWhatsAppOrderUrl = () => {
    let msg = isEs
      ? `*Nuevo Pedido desde SuperBarrio España*\n\n`
      : `*New Order from SuperBarrio*\n\n`;
    cart.forEach((item, index) => {
      const loc = getProductLocalized(item, locale);
      msg += `${index + 1}. *${loc.name}* (${loc.unit}) x ${item.quantity} = ${formatPrice(item.price * item.quantity, locale)}\n`;
    });
    msg += `\n*Subtotal:* ${formatPrice(subtotal, locale)}`;
    if (discountAmount > 0) {
      msg += isEs
        ? `\n*Descuento (${promoCode} - ${discountRate * 100}%):* -${formatPrice(discountAmount, locale)}`
        : `\n*Discount (${promoCode} - ${discountRate * 100}%):* -${formatPrice(discountAmount, locale)}`;
    }
    msg += isEs
      ? `\n*Gastos de Envío:* ${deliveryFee === 0 ? "GRATIS" : formatPrice(deliveryFee, locale)}`
      : `\n*Delivery:* ${deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee, locale)}`;
    msg += isEs
      ? `\n*Total a Pagar:* ${formatPrice(total, locale)}\n\n`
      : `\n*Grand Total:* ${formatPrice(total, locale)}\n\n`;
    msg += isEs
      ? `¡Por favor confirmen mi pedido y detalles de la entrega en España!`
      : `Please confirm my order and share delivery details!`;
    return `https://wa.me/34632250561?text=${encodeURIComponent(msg)}`;
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 bg-[#172033]/50 backdrop-blur-[2px]"
            onClick={() => setIsCartOpen(false)}
          />

          <motion.div
            initial={isCompactViewport ? { y: "100%" } : { x: "100%" }}
            animate={{ x: 0, y: 0 }}
            exit={isCompactViewport ? { y: "100%" } : { x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-auto sm:top-0 sm:bottom-0 sm:inset-y-0 sm:end-0 sm:start-auto flex flex-col w-full h-[88dvh] max-h-[90dvh] sm:h-full sm:max-h-full sm:max-w-md z-50 pointer-events-auto will-change-transform"
          >
            <div className="flex h-full w-full flex-col bg-[#ECF1EC] border-t sm:border-t-0 sm:border-s border-white/80 rounded-t-[24px] sm:rounded-none shadow-2xl dark:bg-gray-900 dark:border-gray-800 overflow-hidden">
          <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[#7E9A80]/40 sm:hidden dark:bg-gray-700" />
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#7E9A80]/20 px-5 py-3.5 sm:py-4 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
                <CartIcon className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1B281E] dark:text-white">
                  {t("myBasket")}
                </h3>
                <p className="text-xs text-[#5A6B5C] dark:text-gray-400">
                  {totalItems} {totalItems === 1 ? (isEs ? "artículo" : "item") : (isEs ? "artículos" : "items")}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    toast.info(isEs ? "Cesta vaciada." : "Basket cleared.");
                  }}
                  className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-[#5A6B5C] hover:text-[#DC2626]"
                >
                  {t("clearAll")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/90 text-xs text-[#5A6B5C] hover:text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Free delivery tracker */}
          <div className="shrink-0 border-b border-[#7E9A80]/20 bg-[#DCE6DC]/70 px-5 py-3 dark:border-gray-800 dark:bg-emerald-950/30">
            <div className="flex items-center justify-between text-xs">
              {amountNeededForFreeDelivery === 0 ? (
                <span className="flex items-center gap-1.5 font-semibold text-[#2C6E40] dark:text-emerald-300">
                  <CheckCircleIcon className="h-4 w-4 text-[#2C6E40]" />
                  <span>{t("freeDeliveryUnlocked")}</span>
                </span>
              ) : (
                <span className="text-[#1B281E] dark:text-gray-200">
                  {isEs ? "Faltan " : "Add "}
                  <strong className="font-semibold text-[#B47A1C] dark:text-amber-300">
                    {formatPrice(amountNeededForFreeDelivery, locale)}
                  </strong>{" "}
                  {isEs ? "para envío GRATIS" : "more for FREE delivery"}
                </span>
              )}
              <span className="ms-2 shrink-0 whitespace-nowrap text-xs font-semibold text-[#2C6E40]">
                {progressPercent}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80 dark:bg-gray-800">
              <div
                className="h-full rounded-full bg-[#2C6E40]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-10">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EAF8F1] text-[#009B59] dark:bg-emerald-950/60 dark:text-emerald-400">
                  <CartIcon className="h-6 w-6" />
                </div>
                <h4 className="mt-4 text-base font-bold text-[#172033] dark:text-white">
                  {t("emptyBasketTitle")}
                </h4>
                <p className="mt-1.5 text-xs text-[#6B7280] dark:text-gray-400 max-w-xs leading-relaxed">
                  {t("emptyBasketDesc")}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-5 h-10 rounded-lg bg-[#009B59] hover:bg-[#007D48] px-5 text-xs font-medium text-white"
                >
                  ← {t("startShopping")}
                </button>
              </div>
            ) : (
              <div className="rounded-[20px] border border-white/85 bg-white/95 divide-y divide-[#7E9A80]/15 px-3.5 dark:border-gray-800 dark:bg-gray-950/40 dark:divide-gray-800">
                {cart.map((item) => {
                  const loc = getProductLocalized(item, locale);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#7E9A80]/15 bg-white dark:border-gray-700 dark:bg-gray-800">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={loc.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <LeafIcon className="h-5 w-5 text-[#2C6E40]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h5 className="truncate text-sm font-medium text-[#1B281E] dark:text-white">
                          {loc.name}
                        </h5>
                        <p className="text-xs text-[#5A6B5C] dark:text-gray-400 truncate">
                          {loc.unit} · {formatPrice(item.price, locale)}
                        </p>
                        <span className="inline-block whitespace-nowrap text-xs font-semibold text-[#2C6E40]">
                          {formatPrice(item.price * item.quantity, locale)}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <div className="flex h-8 sm:h-7 items-center rounded-xl border border-[#7E9A80]/25 bg-[#F2F6F2] dark:border-gray-700 dark:bg-gray-800">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="flex h-full w-7 sm:w-6 items-center justify-center text-xs font-semibold text-[#5A6B5C] hover:text-[#2C6E40]"
                            title={isEs ? "Reducir" : "Decrease"}
                          >
                            -
                          </button>
                          <span className="w-6 sm:w-5 text-center text-xs font-semibold text-[#1B281E] dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="flex h-full w-7 sm:w-6 items-center justify-center text-xs font-semibold text-[#5A6B5C] hover:text-[#2C6E40]"
                            title={isEs ? "Aumentar" : "Increase"}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            removeFromCart(item.id);
                            toast.info(
                              isEs ? `Eliminado ${loc.name}` : `Removed ${loc.name}`,
                            );
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#94A3B8] hover:text-[#DC2626]"
                          title={isEs ? "Eliminar de la cesta" : "Remove from basket"}
                        >
                          <TrashBinIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick 1-Tap Add-ons */}
            {cart.length > 0 && quickAddOns.length > 0 && (
              <div className="mt-4 pt-2">
                <p className="mb-2.5 text-xs font-bold text-[#1B281E] dark:text-white">
                  {isEs ? "¿Añadir también?" : "Forgot anything?"}
                </p>
                <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                  {quickAddOns.map((sug) => {
                    const loc = getProductLocalized(sug, locale);
                    return (
                      <div
                        key={sug.id}
                        className="flex w-[156px] shrink-0 items-center gap-2 rounded-[16px] border border-white/85 bg-white/95 p-2 dark:border-gray-800 dark:bg-gray-800/50"
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#7E9A80]/15 bg-white dark:border-gray-700">
                          {sug.imageUrl ? (
                            <Image
                              src={sug.imageUrl}
                              alt={loc.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <LeafIcon className="m-2 h-5 w-5 text-[#2C6E40]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold text-[#1B281E] dark:text-white">
                            {loc.name}
                          </p>
                          <p className="text-[11px] font-bold text-[#B47A1C]">
                            {formatPrice(sug.price, locale)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic("light");
                            addToCart(sug, 1, null);
                          }}
                          aria-label={isEs ? `Añadir ${loc.name}` : `Add ${loc.name}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2C6E40] text-sm font-bold text-white hover:bg-[#215431]"
                        >
                          +
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          {cart.length > 0 && (
            <div className="shrink-0 border-t border-[#7E9A80]/20 bg-white/92 backdrop-blur-md p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-3">
                {discountRate > 0 ? (
                  <div className="flex items-center justify-between rounded-xl border border-[#2C6E40]/25 bg-[#DCE6DC] px-3 py-2 text-xs text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-300">
                    <span className="font-semibold truncate">{promoCode} (20% OFF)</span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="font-medium text-[#DC2626] ms-2"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      placeholder="FRESH20"
                      className="h-9 flex-1 min-w-0 rounded-xl border border-[#7E9A80]/25 bg-[#F2F6F2] px-3 text-xs uppercase tracking-wider text-[#1B281E] placeholder-[#5A6B5C] focus:border-[#2C6E40] focus:bg-white focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="h-9 shrink-0 rounded-xl border border-[#7E9A80]/25 bg-white px-3.5 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    >
                      {isEs ? "Aplicar" : "Apply"}
                    </button>
                  </form>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-[#5A6B5C] dark:text-gray-400">
                <div className="flex items-center justify-between gap-2">
                  <span>{t("subtotal")}</span>
                  <span className="shrink-0 whitespace-nowrap font-medium text-[#1B281E] dark:text-white">
                    {formatPrice(subtotal, locale)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between gap-2 font-medium text-[#2C6E40]">
                    <span>{isEs ? "Descuento (20%)" : "Discount (20%)"}</span>
                    <span className="shrink-0 whitespace-nowrap">-{formatPrice(discountAmount, locale)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span>{t("deliveryFee")}</span>
                  <span className="shrink-0 whitespace-nowrap font-medium text-[#1B281E] dark:text-white">
                    {deliveryFee === 0 ? (
                      <span className="text-[#2C6E40]">{t("free")}</span>
                    ) : (
                      formatPrice(deliveryFee, locale)
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#7E9A80]/20 pt-2 text-sm font-bold text-[#1B281E] dark:border-gray-800 dark:text-white">
                  <span>{t("total")}</span>
                  <span className="shrink-0 whitespace-nowrap text-lg font-bold text-[#2C6E40]">
                    {formatPrice(total, locale)}
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex flex-col gap-2">
                <Link
                  href="/grocery/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="flex h-11 w-full items-center justify-between gap-2 rounded-[16px] bg-[#2C6E40] hover:bg-[#215431] px-4 text-sm font-semibold text-white transition-colors"
                >
                  <span className="truncate whitespace-nowrap">{t("proceedToCheckout")}</span>
                  <span className="shrink-0 whitespace-nowrap font-bold">{formatPrice(total, locale)} →</span>
                </Link>

                <a
                  href={getWhatsAppOrderUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-[16px] border border-[#7E9A80]/25 bg-white text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  <WhatsAppIcon className="h-4 w-4 fill-current text-[#2C6E40]" />
                  <span>{t("orderViaWhatsApp")}</span>
                </a>
              </div>
            </div>
          )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
