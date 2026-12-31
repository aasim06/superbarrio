"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { GroceryProduct } from "@/types/grocery";
import { getProductLocalized } from "@/data/groceryData";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { HeartIcon, StarIcon } from "@/icons";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/utils/currency";
import { toast } from "sonner";
import { triggerHaptic } from "@/utils/haptics";

interface ProductCardProps {
  product: GroceryProduct;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80";

export const ProductCard: React.FC<ProductCardProps> = React.memo(function ProductCard({ product }) {
  const t = useTranslations("grocery");
  const locale = useLocale();
  const {
    cart,
    addToCart,
    updateQuantity,
    toggleWishlist,
    isWishlisted,
    setQuickViewProduct,
  } = useGroceryCart();

  const cartItem = cart.find((item) => item.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;
  const wishlisted = isWishlisted(product.id);

  const imageRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);

  const isEs = locale === "es";
  const localized = getProductLocalized(product, locale);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("medium");
    addToCart(product, 1, null);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("light");
    addToCart(product, 1, null);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("light");
    updateQuantity(product.id, quantity - 1);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("selection");
    const added = toggleWishlist(product.id);
    if (added) {
      toast.success(
        isEs ? `¡Guardado en favoritos!` : `Saved to wishlist!`,
        { duration: 1800 },
      );
    } else {
      toast.info(
        isEs ? `Eliminado de favoritos.` : `Removed from wishlist.`,
        { duration: 1500 },
      );
    }
  };

  const handleCardClick = () => {
    triggerHaptic("light");
    setQuickViewProduct(product);
  };

  return (
    <div
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      aria-label={
        isEs
          ? `Ver detalles de ${localized.name}, precio ${formatPrice(product.price, locale)}`
          : `View details for ${localized.name}, price ${formatPrice(product.price, locale)}`
      }
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      className="group flex h-full flex-col justify-between rounded-[20px] sb-surface p-3 sm:p-4 hover:border-[#2C6E40] dark:border-gray-800 dark:bg-gray-900 dark:hover:border-emerald-500 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#2C6E40] transition-colors"
    >
      <div className="flex flex-1 flex-col justify-between">
        {/* Product Image Container */}
        <div
          ref={imageRef}
          className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[16px] border border-[#7E9A80]/15 bg-white dark:border-gray-800 dark:bg-gray-800"
        >
          {imageError ? (
            <div className="flex h-full w-full items-center justify-center bg-[#F8FAF9] dark:bg-gray-800">
              <svg
                className="h-10 w-10 text-[#94A3B8]"
                fill="none"
                viewBox="0 0 48 48"
                stroke="currentColor"
                strokeWidth={1.2}
              >
                <rect x="4" y="4" width="40" height="40" rx="8" />
                <circle cx="18" cy="18" r="4" />
                <path d="M4 32l10-10 8 8 6-6 10 10" />
              </svg>
            </div>
          ) : (
            <Image
              src={product.imageUrl || FALLBACK_IMAGE}
              alt={localized.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
              className="object-cover"
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
            />
          )}

          {/* Top-Left Warm Ochre / Botanical Offer Tag */}
          {localized.badge && (
            <div className="absolute start-2 top-2 z-10 max-w-[65%]">
              <span className="block truncate rounded-full border border-[#B47A1C]/20 bg-[#F5ECD9]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#B47A1C] dark:border-amber-800 dark:bg-amber-950/90 dark:text-amber-300">
                {localized.badge}
              </span>
            </div>
          )}

          {/* Top-Right Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlistClick}
            className="absolute end-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E9ED] bg-white dark:border-gray-700 dark:bg-gray-900"
            title={isEs ? "Añadir a favoritos" : "Add to Wishlist"}
            aria-label={isEs ? "Añadir a favoritos" : "Add to wishlist"}
          >
            <HeartIcon
              className={`h-3.5 w-3.5 ${
                wishlisted
                  ? "fill-[#DC2626] text-[#DC2626]"
                  : "text-[#94A3B8] hover:text-[#DC2626]"
              }`}
            />
          </button>

          {/* Bottom-Right Rating Tag */}
          <div className="absolute end-2 bottom-2 z-10 flex items-center gap-1 rounded-md border border-[#E5E9ED] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#172033] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
            <StarIcon className="h-2.5 w-2.5 text-amber-500 fill-amber-500" />
            <span>{product.rating}</span>
          </div>
        </div>

        {/* Product Info */}
        <div className="mt-2.5 sm:mt-3 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1.5 text-[11px] text-[#5A6B5C] dark:text-gray-400">
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    product.originalPrice && product.originalPrice > product.price
                      ? "bg-[#B47A1C]"
                      : "bg-[#2C6E40]"
                  }`}
                />
                <span>{localized.unit}</span>
              </span>
              {localized.origin && (
                <span className="max-w-[60%] truncate rounded-full border border-[#7E9A80]/20 bg-[#ECF1EC] px-2 py-0.5 text-[10px] text-[#5A6B5C] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {localized.origin}
                </span>
              )}
            </div>

            <h4 className="mt-1.5 line-clamp-2 min-h-[2.4rem] text-xs sm:text-sm font-semibold text-[#1B281E] group-hover:text-[#2C6E40] dark:text-white dark:group-hover:text-emerald-400 leading-snug">
              {localized.name}
            </h4>
          </div>
        </div>
      </div>

      {/* Price & Thumb-Friendly Add Control */}
      <div className="mt-2.5 sm:mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-[#7E9A80]/15 pt-2.5 sm:pt-3 dark:border-gray-800">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:flex-col sm:gap-0 min-w-0">
          <span
            className={`whitespace-nowrap text-sm sm:text-base font-bold ${
              product.originalPrice && product.originalPrice > product.price
                ? "text-[#B47A1C] dark:text-amber-400"
                : "text-[#1B281E] dark:text-white"
            }`}
          >
            {formatPrice(product.price, locale)}
          </span>
          {product.originalPrice && (
            <span className="whitespace-nowrap text-[11px] sm:text-xs text-[#94A3B8] line-through">
              {formatPrice(product.originalPrice, locale)}
            </span>
          )}
        </div>

        <div className="w-full sm:w-auto sm:shrink-0" onClick={(e) => e.stopPropagation()}>
          {quantity === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex h-9 sm:h-8 w-full sm:w-auto shrink-0 items-center justify-center gap-1 rounded-[14px] border border-[#2C6E40] bg-white px-3 text-xs font-semibold text-[#2C6E40] hover:bg-[#2C6E40] hover:text-white active:scale-[0.98] dark:border-emerald-500 dark:bg-gray-900 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white whitespace-nowrap transition-colors"
            >
              <span>+</span>
              <span>{t("addToCart")}</span>
            </button>
          ) : (
            <div className="flex sm:inline-flex h-9 sm:h-8 w-full sm:w-auto items-center justify-between rounded-[14px] bg-[#2C6E40] text-white overflow-hidden">
              <button
                type="button"
                onClick={handleDecrement}
                className="flex h-full w-10 sm:w-7 items-center justify-center text-sm sm:text-xs font-semibold hover:bg-[#215431]"
                title={isEs ? "Reducir" : "Decrease"}
                aria-label={isEs ? "Reducir cantidad" : "Decrease quantity"}
              >
                -
              </button>

              <span className="min-w-6 px-1 text-center text-xs font-bold select-none">
                {quantity}
              </span>

              <button
                type="button"
                onClick={handleIncrement}
                className="flex h-full w-10 sm:w-7 items-center justify-center text-sm sm:text-xs font-semibold hover:bg-[#215431]"
                title={isEs ? "Aumentar" : "Increase"}
                aria-label={isEs ? "Aumentar cantidad" : "Increase quantity"}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default ProductCard;
