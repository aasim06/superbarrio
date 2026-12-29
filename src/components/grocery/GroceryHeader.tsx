"use client";

import React, { useState, useEffect, useRef } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import GroceryUserDropdown from "@/components/grocery/GroceryUserDropdown";
import GroceryLanguageSwitcher from "@/components/grocery/GroceryLanguageSwitcher";
import { ThemeToggleButton } from "@/components/common/ThemeToggleButton";
import { CartIcon, LeafIcon, SearchIcon } from "@/icons";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/utils/currency";
import { GROCERY_PRODUCTS, getAllProducts, getProductLocalized } from "@/data/groceryData";
import { GroceryProduct } from "@/types/grocery";
import { triggerHaptic } from "@/utils/haptics";
import { searchGroceryWithFuzzy } from "@/utils/fuzzySearch";

export const GroceryHeader: React.FC = () => {
  const pathname = usePathname();
  const isCheckoutRoute =
    pathname.includes("/checkout") || pathname.includes("/order-success");
  const t = useTranslations("grocery");
  const locale = useLocale();
  const {
    subtotal,
    discountAmount,
    setIsCartOpen,
    searchQuery,
    setSearchQuery,
    setQuickViewProduct,
  } = useGroceryCart();

  const basketAmount = Math.max(0, subtotal - discountAmount);
  const [catalogProducts, setCatalogProducts] = useState<GroceryProduct[]>(
    () => GROCERY_PRODUCTS,
  );
  const [suggestions, setSuggestions] = useState<GroceryProduct[]>([]);
  const [autoCorrection, setAutoCorrection] = useState<string | undefined>(undefined);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loaded = getAllProducts();
    if (loaded !== GROCERY_PRODUCTS) {
      setCatalogProducts(loaded);
    }
    const handleUpdate = () => {
      setCatalogProducts(getAllProducts());
    };
    window.addEventListener("grocery-products-updated", handleUpdate);
    return () =>
      window.removeEventListener("grocery-products-updated", handleUpdate);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      setAutoCorrection(undefined);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(() => {
      const { results, didYouMean } = searchGroceryWithFuzzy(
        catalogProducts,
        searchQuery,
        locale
      );

      setSuggestions(results.slice(0, 5));
      setAutoCorrection(didYouMean);
      setShowSuggestions(true);
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, locale, catalogProducts]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectSuggestion = (product: GroceryProduct) => {
    setSearchQuery(product.name);
    setShowSuggestions(false);
    setQuickViewProduct(product);
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span
          key={i}
          className="rounded bg-[#EAF8F1] px-0.5 font-semibold text-[#007D48] dark:bg-emerald-950 dark:text-emerald-300"
        >
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E9ED] bg-white dark:border-gray-800 dark:bg-gray-900 print:hidden">
      <div
        className={`mx-auto flex w-full items-center justify-between gap-3 py-3 ${
          isCheckoutRoute
            ? "max-w-[1160px] px-4 sm:px-6"
            : "max-w-[1920px] px-3 sm:px-6 lg:px-8 xl:px-10"
        }`}
      >
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#009B59] text-white">
            <LeafIcon className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base sm:text-lg font-bold tracking-tight text-[#172033] dark:text-white leading-tight">
              Super<span className="text-[#009B59]">Barrio</span>
            </span>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-[#009B59] sm:hidden leading-none">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#009B59]" />
              <span>{locale === "es" ? "Valencia · 25 min" : "Valencia · 25 min"}</span>
            </p>
            <p className="hidden sm:block text-[11px] font-normal text-[#6B7280] dark:text-gray-400">
              {t("tagline")}
            </p>
          </div>
        </Link>

        {/* Clean Centered Search Bar (Tablet & Desktop) */}
        <div
          ref={searchContainerRef}
          className="relative hidden max-w-sm lg:max-w-lg flex-1 md:block"
        >
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5 text-[#94A3B8]">
            <SearchIcon className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && autoCorrection) {
                setSearchQuery(autoCorrection);
                setShowSuggestions(false);
              }
            }}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-full border border-[#E5E9ED] bg-[#F8FAF9] pe-9 ps-10 text-sm text-[#172033] placeholder-[#94A3B8] focus:border-[#009B59] focus:bg-white focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setShowSuggestions(false);
              }}
              aria-label="Clear search"
              className="absolute inset-y-0 end-0 flex items-center pe-3 text-xs text-[#6B7280] hover:text-[#172033] dark:hover:text-white"
            >
              ✕
            </button>
          )}

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute inset-x-0 top-full mt-1.5 z-50 rounded-xl border border-[#E5E9ED] bg-white p-1.5 dark:border-gray-700 dark:bg-gray-900">
              {autoCorrection && (
                <button
                  type="button"
                  onClick={() => setSearchQuery(autoCorrection)}
                  className="mb-1 flex w-full items-center justify-between rounded-lg border border-[#E5E9ED] bg-[#EAF8F1] px-3 py-2 text-start text-xs text-[#172033] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  <span className="truncate">
                    {locale === "es" ? "¿Quisiste decir" : "Did you mean"}:{" "}
                    <strong>{autoCorrection}</strong>?
                  </span>
                  <span className="shrink-0 font-medium text-[#009B59]">
                    {locale === "es" ? "Aplicar" : "Apply"}
                  </span>
                </button>
              )}
              <div className="divide-y divide-[#E5E9ED] dark:divide-gray-800">
                {suggestions.map((item) => {
                  const loc = getProductLocalized(item, locale);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-start hover:bg-[#F8FAF9] dark:hover:bg-gray-800"
                    >
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-700">
                        <img
                          src={item.imageUrl}
                          alt={loc.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#172033] dark:text-white">
                          {highlightMatch(loc.name, searchQuery)}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
                          {loc.unit} ·{" "}
                          <span className="font-semibold text-[#009B59]">
                            {formatPrice(item.price, locale)}
                          </span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Clean Right Header Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Desktop & Tablet Only: Mobile moves Language & Dark Mode to right-edge Side Notch */}
          <div className="hidden md:flex items-center gap-2.5">
            <GroceryLanguageSwitcher minimal />
            <ThemeToggleButton minimal />
          </div>

          <button
            id="header-basket-btn"
            type="button"
            onClick={() => {
              triggerHaptic("medium");
              setIsCartOpen(true);
            }}
            className="inline-flex h-8 sm:h-9 items-center gap-1.5 sm:gap-2 rounded-full bg-[#009B59] hover:bg-[#007D48] px-2.5 sm:px-4 text-xs font-medium text-white"
          >
            <CartIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t("basket")}</span>
            <span>{formatPrice(basketAmount, locale)}</span>
          </button>

          <GroceryUserDropdown minimal />
        </div>
      </div>

      {/* Mobile Search Bar + AI Assistant Trigger */}
      <div className="flex items-center gap-2 border-t border-[#E5E9ED] px-3 py-2 md:hidden dark:border-gray-800">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchMobilePlaceholder")}
            className="h-9 w-full rounded-full border border-[#E5E9ED] bg-[#F8FAF9] pe-8 ps-9 text-xs text-[#172033] placeholder-[#94A3B8] focus:border-[#009B59] focus:bg-white focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-[#94A3B8]">
            <SearchIcon className="h-3.5 w-3.5" />
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={locale === "es" ? "Limpiar búsqueda" : "Clear search"}
              className="absolute inset-y-0 end-0 flex items-center pe-3 text-xs text-[#6B7280] hover:text-[#172033] dark:hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("open-ai-assistant"))}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-[#E5E9ED] bg-[#F8FAF9] px-2.5 text-xs font-semibold text-[#009B59] hover:border-[#009B59] dark:border-gray-700 dark:bg-gray-800 dark:text-emerald-400"
          aria-label={locale === "es" ? "Abrir Asistente IA" : "Open AI Assistant"}
          title="SuperBarrio AI"
        >
          <LeafIcon className="h-3.5 w-3.5" />
          <span>IA</span>
        </button>
      </div>
    </header>
  );
};

export default GroceryHeader;
