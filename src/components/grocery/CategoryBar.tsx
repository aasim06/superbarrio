"use client";

import React from "react";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useLocale, useTranslations } from "next-intl";
import { triggerHaptic } from "@/utils/haptics";
import { StoreIcon } from "@/icons";
import {
  CATEGORY_ICONS,
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  useVisibleCategories,
} from "@/hooks/useVisibleCategories";
import CategoryAccordionMobile from "@/components/grocery/CategoryAccordionMobile";
import MobileEditorialHero from "@/components/grocery/MobileEditorialHero";

export const CategoryBar: React.FC = () => {
  const {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    filterOnSaleOnly,
    setFilterOnSaleOnly,
  } = useGroceryCart();
  const t = useTranslations("grocery");
  const locale = useLocale();
  const isEs = locale === "es";
  const isMobileBrowsingProducts =
    activeCategory !== "all" || Boolean(searchQuery.trim()) || filterOnSaleOnly;

  const { visibleCategories, departmentCount } = useVisibleCategories();

  React.useEffect(() => {
    const ids = new Set(visibleCategories.map((c) => c.id));
    if (activeCategory !== "all" && !ids.has(activeCategory)) {
      setActiveCategory("all");
    }
  }, [activeCategory, visibleCategories, setActiveCategory]);

  return (
    <>
      <div
        id="category-bar-section"
        className="scroll-mt-[106px] md:scroll-mt-[76px]"
      >
        {/* Mobile Editorial Hero Carousel + GrocerApp Accordion Home (hides when browsing products) */}
        <div className={isMobileBrowsingProducts ? "hidden" : "md:hidden"}>
          <MobileEditorialHero />
          <CategoryAccordionMobile />
        </div>

        {/* Desktop & Tablet Heading + Single-Row Pills Bar */}
        <div className="hidden md:block">
          <div className="flex items-center justify-between pt-3 pb-2">
            <h2 className="text-lg font-bold tracking-tight text-[#1B281E] dark:text-white">
              {t("shopByCategory")}
            </h2>

            <span className="text-xs font-medium text-[#2C6E40] dark:text-emerald-400">
              {departmentCount}{" "}
              {departmentCount === 1
                ? isEs
                  ? "Departamento"
                  : "Department"
                : t("departments")}
            </span>
          </div>
        </div>
      </div>

      <div className="hidden md:block sticky top-[64px] z-30 -mx-6 px-6 lg:-mx-8 lg:px-8 xl:-mx-10 xl:px-10 bg-[#E8EFE8]/88 backdrop-blur-md py-2.5 border-b border-[#7E9A80]/20 dark:bg-[#0B1220]/90 dark:border-gray-800">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5">
          {visibleCategories.map((cat) => {
            const isActive = !filterOnSaleOnly && activeCategory === cat.id;
            const translatedName =
              CATEGORY_LABELS[cat.id]?.[isEs ? "es" : "en"] || cat.name;

            const CategoryIcon = CATEGORY_ICONS[cat.id] || StoreIcon;
            const thumbUrl = CATEGORY_IMAGES[cat.id];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  triggerHaptic("selection");
                  setFilterOnSaleOnly(false);
                  setActiveCategory(cat.id);
                  setSearchQuery("");
                }}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border ps-1.5 pe-3.5 text-xs font-medium select-none transition-colors ${
                  isActive
                    ? "border-[#2C6E40] bg-[#2C6E40] text-white shadow-[0_4px_14px_rgba(44,110,64,0.20)]"
                    : "border-white/85 bg-white/90 text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-emerald-500"
                }`}
              >
                <span
                  className={`flex h-6.5 w-6.5 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white ${
                    isActive
                      ? "border-white/60"
                      : "border-[#7E9A80]/25 dark:border-gray-700"
                  }`}
                >
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={translatedName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <CategoryIcon className="h-3.5 w-3.5 text-[#2C6E40]" />
                  )}
                </span>
                <span>{translatedName}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default CategoryBar;
