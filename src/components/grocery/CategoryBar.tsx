"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useLocale, useTranslations } from "next-intl";
import { triggerHaptic } from "@/utils/haptics";
import { StoreIcon, TagIcon } from "@/icons";
import { toast } from "sonner";
import {
  CATEGORY_ICONS,
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  useVisibleCategories,
} from "@/hooks/useVisibleCategories";

export const CategoryBar: React.FC = () => {
  const {
    activeCategory,
    setActiveCategory,
    setSearchQuery,
    filterOnSaleOnly,
    setFilterOnSaleOnly,
    setIsCategoryDrawerOpen,
  } = useGroceryCart();
  const t = useTranslations("grocery");
  const locale = useLocale();
  const isEs = locale === "es";

  const { visibleCategories, departmentCount } = useVisibleCategories();

  React.useEffect(() => {
    const ids = new Set(visibleCategories.map((c) => c.id));
    if (activeCategory !== "all" && !ids.has(activeCategory)) {
      setActiveCategory("all");
    }
  }, [activeCategory, visibleCategories, setActiveCategory]);

  const handleCopyPromo = async () => {
    triggerHaptic("selection");
    try {
      await navigator.clipboard.writeText("FRESH20");
    } catch {
      // ignore clipboard errors
    }
    toast.success(
      isEs
        ? "Código FRESH20 copiado (20% DTO en tu cesta)"
        : "Copied FRESH20 (20% OFF in basket)",
    );
  };

  return (
    <>
      <div
        id="category-bar-section"
        className="scroll-mt-[122px] md:scroll-mt-[76px] flex items-center justify-between pt-1 md:pt-3 pb-2"
      >
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#172033] dark:text-white">
          {t("shopByCategory")}
        </h2>

        {/* Desktop Department Count */}
        <span className="hidden md:inline text-xs font-medium text-[#009B59] dark:text-emerald-400">
          {departmentCount}{" "}
          {departmentCount === 1
            ? isEs
              ? "Departamento"
              : "Department"
            : t("departments")}
        </span>

        {/* Mobile Quick Sidebar Trigger */}
        <button
          id="open-categories-drawer-btn"
          type="button"
          onClick={() => {
            triggerHaptic("selection");
            setIsCategoryDrawerOpen(true);
          }}
          className="md:hidden inline-flex items-center gap-0.5 rounded-full bg-[#EAF8F1] px-2.5 py-1 text-xs font-semibold text-[#007D48] hover:bg-[#D5F2E3] dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          <span>
            {isEs ? `Ver todas (${departmentCount})` : `View all (${departmentCount})`}
          </span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Slim Mobile Promo Banner */}
      <div className="md:hidden mb-2">
        <button
          type="button"
          onClick={handleCopyPromo}
          className="flex w-full items-center justify-between rounded-xl bg-[#009B59] px-3.5 py-2 text-white active:scale-[0.99]"
        >
          <span className="text-xs font-semibold">
            {isEs
              ? "Envío gratis +25 € · Código FRESH20"
              : "Free delivery +25 € · Code FRESH20"}
          </span>
          <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold">
            {isEs ? "Copiar" : "Copy"}
          </span>
        </button>
      </div>

      {/* Single Sticky Horizontal Category Pills Strip (Shared Desktop & Mobile) */}
      <div className="sticky top-[113px] md:top-[64px] z-30 -mx-3 px-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:-mx-10 xl:px-10 bg-[#F8FAF9]/95 backdrop-blur-sm py-2 border-b border-[#E5E9ED] dark:bg-[#0B1220]/95 dark:border-gray-800">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
          {visibleCategories.map((cat) => {
            const isActive = !filterOnSaleOnly && activeCategory === cat.id;
            const translatedName =
              CATEGORY_LABELS[cat.id]?.[isEs ? "es" : "en"] || cat.name;

            const CategoryIcon = CATEGORY_ICONS[cat.id] || StoreIcon;
            const thumbUrl = CATEGORY_IMAGES[cat.id];

            return (
              <React.Fragment key={cat.id}>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic("selection");
                    setFilterOnSaleOnly(false);
                    setActiveCategory(cat.id);
                    setSearchQuery("");
                  }}
                  className={`inline-flex h-9 sm:h-10 shrink-0 items-center gap-2 rounded-full border ps-1.5 pe-3 text-xs font-medium select-none transition-colors ${
                    isActive
                      ? "border-[#009B59] bg-[#009B59] text-white"
                      : "border-[#E5E9ED] bg-white text-[#172033] hover:border-[#009B59] hover:text-[#009B59] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-emerald-500"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white ${
                      isActive
                        ? "border-white/60"
                        : "border-[#E5E9ED] dark:border-gray-700"
                    }`}
                  >
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={translatedName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <CategoryIcon className="h-3.5 w-3.5 text-[#009B59]" />
                    )}
                  </span>
                  <span>{translatedName}</span>
                </button>

                {/* Mobile quick Ofertas chip right after All Items so 1-tap deals stays upfront */}
                {cat.id === "all" && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic("selection");
                      setActiveCategory("all");
                      setFilterOnSaleOnly(!filterOnSaleOnly);
                      setSearchQuery("");
                    }}
                    className={`md:hidden inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium select-none ${
                      filterOnSaleOnly
                        ? "border-[#009B59] bg-[#009B59] text-white"
                        : "border-rose-200 bg-rose-50/80 text-[#DC2626] dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
                    }`}
                  >
                    <TagIcon className="h-3.5 w-3.5 shrink-0 stroke-[1.9]" />
                    <span>{isEs ? "Ofertas" : "Offers"}</span>
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default CategoryBar;
