"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import dynamic from "next/dynamic";
import GroceryHeroBanner from "@/components/grocery/GroceryHeroBanner";
import CategoryBar from "@/components/grocery/CategoryBar";
import ProductCard from "@/components/grocery/ProductCard";
import SortFilterBar from "@/components/grocery/SortFilterBar";
import { GROCERY_PRODUCTS, getAllProducts } from "@/data/groceryData";
import { GroceryProduct } from "@/types/grocery";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useLocale, useTranslations } from "next-intl";
import { SearchIcon } from "@/icons";
import { searchGroceryWithFuzzy } from "@/utils/fuzzySearch";
import { ProductGridSkeleton } from "@/components/grocery/GrocerySkeleton";

const RecentlyViewedSection = dynamic(
  () => import("@/components/grocery/RecentlyViewedSection").then((m) => ({ default: m.RecentlyViewedSection ?? m.default })),
  { ssr: false },
);
const MarqueeStrip = dynamic(
  () => import("@/components/grocery/MarqueeStrip"),
  { ssr: false },
);
const TestimonialsSection = dynamic(
  () => import("@/components/grocery/TestimonialsSection").then((m) => ({ default: m.TestimonialsSection ?? m.default })),
  { ssr: false },
);
const NewsletterSection = dynamic(
  () => import("@/components/grocery/NewsletterSection").then((m) => ({ default: m.NewsletterSection ?? m.default })),
  { ssr: false },
);

export const GroceryCatalog: React.FC = () => {
  const t = useTranslations("grocery");
  const locale = useLocale();
  const isEs = locale === "es";
  const {
    activeCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    filterInStockOnly,
    filterOnSaleOnly,
  } = useGroceryCart();

  const [products, setProducts] = useState<GroceryProduct[]>(
    () => GROCERY_PRODUCTS,
  );
  const [isFiltering, setIsFiltering] = useState(false);

  const INITIAL_BATCH = 40;
  const BATCH_SIZE = 30;
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const loadMoreObserverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
  }, [activeCategory, searchQuery, sortBy, filterInStockOnly, filterOnSaleOnly]);

  useEffect(() => {
    setIsFiltering(true);
    const timer = setTimeout(() => {
      setIsFiltering(false);
    }, 100);
    return () => clearTimeout(timer);
  }, [activeCategory]);

  useEffect(() => {
    const loaded = getAllProducts();
    if (loaded !== GROCERY_PRODUCTS) {
      setProducts(loaded);
    }
    const handleUpdate = () => {
      setProducts(getAllProducts());
    };
    window.addEventListener("grocery-products-updated", handleUpdate);
    return () =>
      window.removeEventListener("grocery-products-updated", handleUpdate);
  }, []);

  const { filteredProducts, autoCorrection } = useMemo(() => {
    let base = products.filter((product) => {
      const matchesCategory =
        activeCategory === "all" || product.category === activeCategory;
      const matchesStock = !filterInStockOnly || product.inStock;
      const matchesSale =
        !filterOnSaleOnly ||
        Boolean(product.originalPrice && product.originalPrice > product.price);
      return matchesCategory && matchesStock && matchesSale;
    });

    let didYouMean: string | undefined = undefined;

    if (searchQuery.trim()) {
      const fuzzy = searchGroceryWithFuzzy(base, searchQuery, locale);
      base = fuzzy.results;
      didYouMean = fuzzy.didYouMean;
    }

    switch (sortBy) {
      case "price-asc":
        base = [...base].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        base = [...base].sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        base = [...base].sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        base = [...base].sort((a, b) => {
          const discountA = a.originalPrice ? a.originalPrice - a.price : 0;
          const discountB = b.originalPrice ? b.originalPrice - b.price : 0;
          return discountB - discountA;
        });
        break;
      case "featured":
      default:
        break;
    }

    return { filteredProducts: base, autoCorrection: didYouMean };
  }, [
    products,
    activeCategory,
    searchQuery,
    sortBy,
    filterInStockOnly,
    filterOnSaleOnly,
    locale,
  ]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  );
  const hasMore = visibleCount < filteredProducts.length;

  useEffect(() => {
    if (!hasMore) return;
    const target = loadMoreObserverRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + BATCH_SIZE, filteredProducts.length),
          );
        }
      },
      { rootMargin: "1000px" },
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [hasMore, visibleCount, filteredProducts.length]);

  return (
    <>
      <GroceryHeroBanner />

      <div className="mx-auto w-full max-w-[1920px] px-3 py-3 sm:px-6 md:py-6 lg:px-8 xl:px-10 pb-28 md:pb-10">
        {/* Sticky Category Bar */}
        <CategoryBar />

        {/* Calm Store Trust Highlights (Desktop/Tablet) */}
        <div className="hidden md:block">
          <MarqueeStrip />
        </div>

        {/* Products Catalog Grid */}
        <div id="grocery-catalog" className="mt-3 sm:mt-6 scroll-mt-[178px] md:scroll-mt-[130px]">
          {/* Section Heading */}
          <div className="flex items-center justify-between pb-2.5 sm:pb-3">
            <div>
              <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-[#172033] dark:text-white">
                {searchQuery
                  ? isEs
                    ? `Búsqueda: "${searchQuery}"`
                    : `Search: "${searchQuery}"`
                  : filterOnSaleOnly && activeCategory === "all"
                  ? isEs
                    ? "Ofertas Especiales"
                    : "Special Offers"
                  : activeCategory === "all"
                  ? t("popularEssentials")
                  : t("categoryItems")}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                {t("showingItems", { count: filteredProducts.length })}
              </p>
            </div>

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="h-9 rounded-lg border border-[#E5E9ED] bg-white px-3.5 text-xs font-medium text-[#172033] hover:border-[#009B59] hover:text-[#009B59] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              >
                {t("clearSearch")}
              </button>
            )}
          </div>

          {/* Typo Auto-Correction Banner */}
          {searchQuery && autoCorrection && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#009B59]/25 bg-[#EAF8F1] px-4 py-3 dark:border-emerald-900 dark:bg-emerald-950/40">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#172033] dark:text-emerald-200">
                <span>
                  {isEs ? "Mostrando resultados para" : "Showing results for"}:{" "}
                  <strong className="font-semibold text-[#007D48] dark:text-emerald-300 underline">
                    &ldquo;{autoCorrection}&rdquo;
                  </strong>
                </span>
                <span className="text-xs text-[#6B7280] dark:text-gray-400">
                  ({isEs ? `corregido de "${searchQuery}"` : `auto-corrected from "${searchQuery}"`})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery(autoCorrection)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#009B59] hover:bg-[#007D48] px-3 text-xs font-medium text-white"
              >
                <span>✓</span>
                <span>{isEs ? `Aplicar "${autoCorrection}"` : `Apply "${autoCorrection}"`}</span>
              </button>
            </div>
          )}

          {/* Filter & Sort Toolbar */}
          <SortFilterBar totalCount={filteredProducts.length} />

          {/* Catalog Grid */}
          {isFiltering ? (
            <ProductGridSkeleton count={10} />
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E9ED] bg-white p-10 sm:p-12 text-center dark:border-gray-800 dark:bg-gray-900">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EAF8F1] text-[#009B59] dark:bg-emerald-950/60 dark:text-emerald-400">
                <SearchIcon className="h-6 w-6 stroke-[1.5]" />
              </div>
              <h4 className="mt-4 text-lg font-bold text-[#172033] dark:text-white">
                {t("noItemsTitle")}
              </h4>
              <p className="mt-1 text-xs sm:text-sm text-[#6B7280] dark:text-gray-400 max-w-sm">
                {t("noItemsDesc")}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 max-w-md">
                <span className="text-xs text-[#6B7280] dark:text-gray-400 w-full mb-1">
                  {isEs ? "Prueba buscando alimentos populares:" : "Try searching popular essentials:"}
                </span>
                {["Plátanos", "Tomates", "Manzanas", "Aguacates", "Fresas", "Patatas", "Leche"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearchQuery(term)}
                    className="h-8 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] px-3 text-xs font-medium text-[#172033] hover:border-[#009B59] hover:text-[#009B59] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-5 h-10 rounded-lg bg-[#009B59] hover:bg-[#007D48] px-5 text-xs font-medium text-white"
              >
                {t("showAll")}
              </button>
            </div>
          ) : (
            <>
              <div className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {displayedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="[content-visibility:auto] [contain-intrinsic-size:auto_320px]"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>

              {hasMore && (
                <div
                  ref={loadMoreObserverRef}
                  className="mt-8 flex flex-col items-center justify-center gap-3 py-6 select-none"
                >
                  <span className="text-xs text-[#6B7280] dark:text-gray-400">
                    {isEs
                      ? `Mostrando ${displayedProducts.length} de ${filteredProducts.length} productos`
                      : `Showing ${displayedProducts.length} of ${filteredProducts.length} products`}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(prev + BATCH_SIZE * 2, filteredProducts.length),
                      )
                    }
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E9ED] bg-white px-5 text-xs font-medium text-[#172033] hover:border-[#009B59] hover:text-[#009B59] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                  >
                    <span>↓</span>
                    <span>
                      {isEs ? "Cargar más productos" : "Load more products"}
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Recently Viewed & Recommendations */}
        <RecentlyViewedSection />

        {/* Customer Testimonials */}
        <TestimonialsSection />

        {/* Newsletter */}
        <NewsletterSection />
      </div>
    </>
  );
};

export default GroceryCatalog;
