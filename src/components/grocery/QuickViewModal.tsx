"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { formatPrice } from "@/utils/currency";
import { getProductLocalized } from "@/data/groceryData";
import { useLocale, useTranslations } from "next-intl";
import { CartIcon, ShieldCheckIcon, HeartIcon, StarIcon } from "@/icons";
import { toast } from "sonner";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80";

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    cart,
    updateQuantity,
    toggleWishlist,
    isWishlisted,
  } = useGroceryCart();

  const t = useTranslations("grocery");
  const locale = useLocale();
  const isEs = locale === "es";
  const [imageError, setImageError] = useState(false);

  if (!quickViewProduct) return null;

  const localized = getProductLocalized(quickViewProduct, locale);
  const cartItem = cart.find((item) => item.id === quickViewProduct.id);
  const currentQty = cartItem ? cartItem.quantity : 0;
  const wishlisted = isWishlisted(quickViewProduct.id);
  const displayImage = quickViewProduct.imageUrl || FALLBACK_IMAGE;

  const handleAddToCart = () => {
    addToCart(quickViewProduct, 1, null);
  };

  const handleWishlistToggle = () => {
    const added = toggleWishlist(quickViewProduct.id);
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-[#172033]/50"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-t-2xl sm:rounded-xl border border-[#E5E9ED] bg-white px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900 sm:p-7 max-h-[88vh] overflow-y-auto">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#CBD5E1] sm:hidden dark:bg-gray-700" />
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close"
          className="absolute end-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E9ED] bg-white text-xs text-[#6B7280] hover:text-[#172033] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
          {/* Product Image */}
          <div className="relative flex h-52 sm:h-80 w-full items-center justify-center overflow-hidden rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-800 dark:bg-gray-800">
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
              <span className="absolute start-2.5 top-2.5 inline-flex items-center rounded-md border border-[#009B59]/20 bg-[#EAF8F1] px-2.5 py-0.5 text-xs font-medium text-[#007D48]">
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
              <div className="flex items-center justify-between text-xs font-medium text-[#009B59] pe-8">
                <span className="uppercase tracking-wider">
                  {quickViewProduct.category.replace("-", " ")}
                </span>
                <span className="flex items-center gap-1 rounded border border-[#E5E9ED] bg-[#F8FAF9] px-2 py-0.5 text-[#172033] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  <StarIcon className="h-3 w-3 text-amber-500 fill-amber-500" />
                  <span>{quickViewProduct.rating} ({quickViewProduct.reviewsCount})</span>
                </span>
              </div>

              <h3 className="mt-2.5 text-xl font-bold text-[#172033] dark:text-white leading-tight">
                {localized.name}
              </h3>

              <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
                {localized.unit} {localized.origin ? `· ${isEs ? "Origen" : "Origin"}: ${localized.origin}` : ""}
              </p>

              <p className="mt-3 text-xs sm:text-sm text-[#6B7280] dark:text-gray-300 leading-relaxed">
                {localized.description}
              </p>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#172033] dark:text-white">
                  {formatPrice(quickViewProduct.price, locale)}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="text-sm text-[#94A3B8] line-through">
                    {formatPrice(quickViewProduct.originalPrice, locale)}
                  </span>
                )}
                {quickViewProduct.originalPrice && (
                  <span className="rounded border border-[#009B59]/20 bg-[#EAF8F1] px-2 py-0.5 text-xs font-medium text-[#007D48]">
                    {isEs ? "Ahorras " : "Save "}
                    {formatPrice(
                      quickViewProduct.originalPrice - quickViewProduct.price,
                      locale,
                    )}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#009B59]">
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
                  onClick={handleAddToCart}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#009B59] hover:bg-[#007D48] text-sm font-medium text-white"
                >
                  <CartIcon className="h-4 w-4" />
                  <span>{t("addToCart")}</span>
                </button>
              ) : (
                <div className="flex h-11 flex-1 items-center justify-between rounded-lg bg-[#009B59] px-4 text-white">
                  <span className="text-xs font-medium">{isEs ? "En la Cesta" : "In Basket"}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(quickViewProduct.id, currentQty - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded bg-white/20 text-sm font-semibold"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{currentQty}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(quickViewProduct.id, currentQty + 1)}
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
      </div>
    </div>
  );
};

export default QuickViewModal;
