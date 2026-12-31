"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { formatPrice } from "@/utils/currency";
import { getProductLocalized } from "@/data/groceryData";
import { useLocale, useTranslations } from "next-intl";
import { CartIcon, ShieldCheckIcon, HeartIcon, StarIcon } from "@/icons";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80";

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    setActiveCategory,
    setActiveSubcategory,
    setFilterOnSaleOnly,
    setSearchQuery,
    addToCart,
    cart,
    updateQuantity,
    toggleWishlist,
    isWishlisted,
  } = useGroceryCart();

  const t = useTranslations("grocery");
  const locale = useLocale();
  const isEs = locale === "es";

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <QuickViewModalDialog
          key={quickViewProduct.id}
          product={quickViewProduct}
          locale={locale}
          isEs={isEs}
          t={t}
          cart={cart}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={() => addToCart(quickViewProduct, 1, null)}
          onUpdateQty={(qty) => updateQuantity(quickViewProduct.id, qty)}
          isWishlisted={isWishlisted(quickViewProduct.id)}
          onToggleWishlist={() => toggleWishlist(quickViewProduct.id)}
          onBackToCategories={() => {
            setQuickViewProduct(null);
            setFilterOnSaleOnly(false);
            setActiveCategory("all");
            setActiveSubcategory(null);
            setSearchQuery("");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </AnimatePresence>
  );
};

interface QuickViewModalDialogProps {
  product: NonNullable<ReturnType<typeof useGroceryCart>["quickViewProduct"]>;
  locale: string;
  isEs: boolean;
  t: ReturnType<typeof useTranslations>;
  cart: ReturnType<typeof useGroceryCart>["cart"];
  onClose: () => void;
  onAddToCart: () => void;
  onUpdateQty: (qty: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: () => boolean;
  onBackToCategories: () => void;
}

const QuickViewModalDialog: React.FC<QuickViewModalDialogProps> = ({
  product,
  locale,
  isEs,
  t,
  cart,
  onClose,
  onAddToCart,
  onUpdateQty,
  isWishlisted: wishlisted,
  onToggleWishlist,
  onBackToCategories,
}) => {
  const [imageError, setImageError] = useState(false);

  const localized = getProductLocalized(product, locale);
  const cartItem = cart.find((item) => item.id === product.id);
  const currentQty = cartItem ? cartItem.quantity : 0;
  const displayImage = product.imageUrl || FALLBACK_IMAGE;

  const handleWishlistToggle = () => {
    const added = onToggleWishlist();
    if (added) {
      toast.success(
        isEs
          ? `¡"${localized.name}" añadido a favoritos!`
          : `Added "${localized.name}" to wishlist!`,
      );
    } else {
      toast.info(
        isEs
          ? `"${localized.name}" eliminado de favoritos.`
          : `Removed "${localized.name}" from wishlist.`,
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch md:items-center justify-center p-0 md:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="fixed inset-0 bg-[#172033]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col w-full h-full md:h-auto md:max-h-[88vh] md:max-w-2xl overflow-y-auto rounded-none md:rounded-[24px] border-0 md:border md:border-white/85 bg-[#E8EFE8] md:bg-white shadow-2xl px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] will-change-transform dark:border-gray-800 dark:bg-gray-900 md:p-7"
      >
        {/* Mobile Native Top Bar with Frosted Back Pills */}
        <div className="sticky top-0 z-20 -mx-4 mb-3 flex items-center justify-between border-b border-[#7E9A80]/20 bg-[#E8EFE8]/90 px-3.5 py-2.5 backdrop-blur-lg md:hidden dark:border-gray-800 dark:bg-gray-900/95">
          <button
            id="mobile-product-back-btn"
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/85 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#1B281E] shadow-[0_2px_8px_rgba(44,110,64,0.06)] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#2C6E40]" />
            <span>{isEs ? "Atrás" : "Back"}</span>
          </button>

          <button
            id="mobile-product-to-categories-btn"
            type="button"
            onClick={onBackToCategories}
            className="shrink-0 whitespace-nowrap rounded-full bg-[#DCE6DC] px-3.5 py-1.5 text-xs font-semibold text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            {isEs ? "Categorías" : "Categories"}
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="hidden md:flex absolute end-4 top-4 z-20 h-8 w-8 items-center justify-center rounded-full border border-[#7E9A80]/25 bg-white text-xs text-[#5A6B5C] hover:text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 gap-4 md:gap-6 md:grid-cols-2 rounded-[20px] bg-white/92 p-3.5 md:bg-transparent md:p-0 dark:bg-gray-900">
          {/* Product Image */}
          <div className="relative flex h-64 md:h-80 w-full items-center justify-center overflow-hidden rounded-[16px] border border-[#7E9A80]/15 bg-white dark:border-gray-800 dark:bg-gray-800">
            {imageError ? (
              <div className="flex h-full w-full items-center justify-center bg-[#F8FAF9] dark:bg-gray-800">
                <svg className="h-14 w-14 text-[#94A3B8]" fill="none" viewBox="0 0 48 48" stroke="currentColor" strokeWidth={1.2}>
                  <rect x="4" y="4" width="40" height="40" rx="8" />
                  <circle cx="18" cy="18" r="4" />
                  <path d="M4 32l10-10 8 8 6-6 10 10" />
                </svg>
              </div>
            ) : (
              <Image
                src={displayImage}
                alt={localized.name}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover"
                priority
                onError={() => setImageError(true)}
              />
            )}

            {localized.badge && (
              <span className="absolute start-2.5 top-2.5 inline-flex items-center rounded-full border border-[#B47A1C]/20 bg-[#F5ECD9] px-2.5 py-0.5 text-xs font-semibold text-[#B47A1C]">
                {localized.badge}
              </span>
            )}

            <button
              type="button"
              onClick={handleWishlistToggle}
              aria-label="Add to wishlist"
              className="absolute end-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E9ED] bg-white dark:border-gray-700 dark:bg-gray-900"
            >
              <HeartIcon
                className={`h-4 w-4 ${
                  wishlisted ? "fill-[#DC2626] text-[#DC2626]" : "text-[#94A3B8]"
                }`}
              />
            </button>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#2C6E40] md:pe-8">
                <span className="truncate uppercase tracking-wider">
                  {product.category.replace("-", " ")}
                </span>
                <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#7E9A80]/20 bg-[#ECF1EC] px-2.5 py-0.5 text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  <StarIcon className="h-3 w-3 shrink-0 text-[#B47A1C] fill-[#B47A1C]" />
                  <span>{product.rating} ({product.reviewsCount})</span>
                </span>
              </div>

              <h3 className="mt-2.5 text-xl font-bold text-[#1B281E] dark:text-white leading-tight">
                {localized.name}
              </h3>

              <p className="mt-1 text-xs text-[#5A6B5C] dark:text-gray-400">
                {localized.unit} {localized.origin ? `· ${isEs ? "Origen" : "Origin"}: ${localized.origin}` : ""}
              </p>

              <p className="mt-3 text-xs sm:text-sm text-[#5A6B5C] dark:text-gray-300 leading-relaxed">
                {localized.description}
              </p>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
                <span className="whitespace-nowrap text-2xl font-bold text-[#1B281E] dark:text-white">
                  {formatPrice(product.price, locale)}
                </span>
                {product.originalPrice && (
                  <span className="whitespace-nowrap text-sm text-[#94A3B8] line-through">
                    {formatPrice(product.originalPrice, locale)}
                  </span>
                )}
                {product.originalPrice && (
                  <span className="whitespace-nowrap rounded-full border border-[#B47A1C]/20 bg-[#F5ECD9] px-2.5 py-0.5 text-xs font-semibold text-[#B47A1C]">
                    {isEs ? "Ahorras " : "Save "}
                    {formatPrice(
                      product.originalPrice - product.price,
                      locale,
                    )}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#2C6E40]">
                <ShieldCheckIcon className="h-4 w-4" />
                <span>
                  {isEs
                    ? "100% Calidad Garantizada y Reparto en 25 Min"
                    : "100% Quality Guarantee & 25-Min Delivery"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              {currentQty === 0 ? (
                <button
                  type="button"
                  onClick={onAddToCart}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[16px] bg-[#2C6E40] hover:bg-[#215431] text-sm font-semibold text-white transition-colors"
                >
                  <CartIcon className="h-4 w-4" />
                  <span>{t("addToCart")}</span>
                </button>
              ) : (
                <div className="flex h-11 flex-1 items-center justify-between gap-2 rounded-[16px] bg-[#2C6E40] px-4 text-white">
                  <span className="whitespace-nowrap text-xs font-medium">{isEs ? "En la Cesta" : "In Basket"}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(currentQty - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded bg-white/20 text-sm font-semibold"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{currentQty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(currentQty + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded bg-white/20 text-sm font-semibold"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default QuickViewModal;
