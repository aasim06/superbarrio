"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLocale } from "next-intl";
import { useGroceryCart } from "@/context/GroceryCartContext";
import {
  CATEGORY_ACCORDION_META,
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  useVisibleCategories,
} from "@/hooks/useVisibleCategories";
import { triggerHaptic } from "@/utils/haptics";

export const CategoryAccordionMobile: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";

  const {
    activeCategory,
    setActiveCategory,
    activeSubcategory,
    setActiveSubcategory,
    setFilterOnSaleOnly,
    setSearchQuery,
  } = useGroceryCart();

  const { visibleCategories, categoryCounts } = useVisibleCategories();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (activeCategory !== "all") {
      setExpandedId(activeCategory);
    }
  }, [activeCategory]);

  const scrollToTop = () => {
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 30);
  };

  const handleSelectTile = (catId: string, subId: string | null) => {
    triggerHaptic("selection");
    setFilterOnSaleOnly(false);
    setActiveCategory(catId);
    setActiveSubcategory(subId);
    setSearchQuery("");
    scrollToTop();
  };

  const departments = visibleCategories.filter((c) => c.id !== "all");

  return (
    <div id="mobile-accordion-categories" className="md:hidden space-y-2.5 pt-2.5 pb-2">
      {departments.map((cat) => {
        const isExpanded = expandedId === cat.id;
        const meta = CATEGORY_ACCORDION_META[cat.id];
        const title = CATEGORY_LABELS[cat.id]?.[isEs ? "es" : "en"] || cat.name;
        const subtitle = meta?.subtitle[isEs ? "es" : "en"] || "";
        const catImage = CATEGORY_IMAGES[cat.id];
        const catCount = categoryCounts[cat.id] || 0;
        const subcats = meta?.subcategories || [];

        const gridTiles = [
          ...subcats.map((sub) => ({
            key: sub.id,
            subId: sub.id as string | null,
            label: sub.label[isEs ? "es" : "en"],
            image: sub.image,
            isAll: false,
          })),
          {
            key: `${cat.id}__all`,
            subId: null as string | null,
            label: isEs ? `Ver todo (${catCount})` : `View all (${catCount})`,
            image: catImage,
            isAll: true,
          },
        ];

        return (
          <div
            key={cat.id}
            className={`rounded-[20px] backdrop-blur-md transition-colors ${
              isExpanded
                ? "border border-[#2C6E40]/25 bg-[#DDE7DD]/95 shadow-[0_8px_24px_-4px_rgba(44,110,64,0.12)] dark:border-emerald-700/40 dark:bg-emerald-950/35"
                : "sb-surface"
            }`}
          >
            {/* Floating Botanical Category Row */}
              <button
              type="button"
              onClick={() => {
                triggerHaptic("selection");
                setExpandedId((prev) => (prev === cat.id ? null : cat.id));
              }}
              aria-expanded={isExpanded}
              className="flex w-full items-center gap-3.5 px-3.5 py-3 text-start select-none transition-transform duration-150 active:scale-[0.99]"
            >
              <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-white p-1 border border-[#7E9A80]/15 dark:border-gray-700">
                <img
                  src={catImage}
                  alt={title}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold leading-snug text-[#1B281E] dark:text-white">
                  {title}
                </h3>
                {subtitle && (
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#5A6B5C] dark:text-gray-400">
                    {subtitle}
                  </p>
                )}
                <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#2C6E40] dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B47A1C]" />
                  <span>
                    {catCount} {isEs ? "artículos" : "items"}
                  </span>
                </p>
              </div>

              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-250 ${
                  isExpanded
                    ? "bg-[#2C6E40] text-white"
                    : "bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70 dark:text-emerald-300"
                }`}
              >
                <ChevronDown
                  className={`h-4.5 w-4.5 stroke-[2.2] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>

            {/* Smooth CSS Grid Accordion 3-Column Subcategory Photo Grid */}
            <div
              className={`sb-accordion ${isExpanded ? "" : "pointer-events-none"}`}
              data-open={isExpanded}
              aria-hidden={!isExpanded}
            >
              <div>
                <div className="px-3 pb-3.5">
                  <div className="grid grid-cols-3 gap-2">
                    {gridTiles.map((tile) => {
                      const isActiveTile =
                        activeCategory === cat.id &&
                        activeSubcategory === tile.subId &&
                        !(tile.isAll && activeSubcategory !== null);

                      return (
                        <button
                          key={tile.key}
                          type="button"
                          tabIndex={isExpanded ? 0 : -1}
                          onClick={() => handleSelectTile(cat.id, tile.subId)}
                          className={`flex flex-col items-center justify-between rounded-[16px] border px-1.5 py-2.5 text-center transition-[colors,transform] duration-150 active:scale-[0.96] ${
                            isActiveTile
                              ? "border-[#2C6E40] bg-white shadow-[0_4px_12px_rgba(44,110,64,0.12)] dark:bg-emerald-950/60"
                              : "border-white/90 bg-white/92 hover:border-[#2C6E40]/40 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
                          }`}
                        >
                          <div className="flex h-14 w-full items-center justify-center overflow-hidden rounded-xl bg-white p-1">
                            <img
                              src={tile.image}
                              alt={tile.label}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <span
                            className={`mt-1.5 line-clamp-2 text-[11px] leading-tight ${
                              tile.isAll || isActiveTile
                                ? "font-bold text-[#2C6E40] dark:text-emerald-300"
                                : "font-medium text-[#1B281E] dark:text-gray-200"
                            }`}
                          >
                            {tile.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryAccordionMobile;
