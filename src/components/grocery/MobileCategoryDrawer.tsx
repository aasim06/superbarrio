"use client";

import React, { useEffect } from "react";
import { Check, ChevronRight, X } from "lucide-react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { StoreIcon, TagIcon } from "@/icons";
import { useGroceryCart } from "@/context/GroceryCartContext";
import {
  CATEGORY_ICONS,
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  CATEGORY_TINTS,
  useVisibleCategories,
} from "@/hooks/useVisibleCategories";
import { triggerHaptic } from "@/utils/haptics";

export const MobileCategoryDrawer: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";
  const pathname = usePathname();
  const router = useRouter();

  const {
    isCategoryDrawerOpen,
    setIsCategoryDrawerOpen,
    activeCategory,
    setActiveCategory,
    setSearchQuery,
    filterOnSaleOnly,
    setFilterOnSaleOnly,
  } = useGroceryCart();

  const {
    visibleCategories,
    categoryCounts,
    onSaleCount,
    totalCount,
    departmentCount,
  } = useVisibleCategories();

  useEffect(() => {
    if (!isCategoryDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCategoryDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCategoryDrawerOpen, setIsCategoryDrawerOpen]);

  const scrollToCatalog = () => {
    if (pathname !== "/" && pathname !== "") {
      router.push("/");
      setTimeout(() => {
        document
          .getElementById("grocery-catalog")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 350);
    } else {
      document
        .getElementById("grocery-catalog")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectCategory = (catId: string) => {
    triggerHaptic("selection");
    setFilterOnSaleOnly(false);
    setActiveCategory(catId);
    setSearchQuery("");
    setIsCategoryDrawerOpen(false);
    scrollToCatalog();
  };

  const handleSelectOffers = () => {
    triggerHaptic("selection");
    setActiveCategory("all");
    setFilterOnSaleOnly(true);
    setSearchQuery("");
    setIsCategoryDrawerOpen(false);
    scrollToCatalog();
  };

  const tabIndex = isCategoryDrawerOpen ? 0 : -1;

  return (
    <div
      className={`fixed inset-0 z-[60] overflow-hidden md:hidden print:hidden ${
        isCategoryDrawerOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Dimmed Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setIsCategoryDrawerOpen(false)}
        className={`fixed inset-0 bg-[#172033]/40 transition-opacity duration-200 ${
          isCategoryDrawerOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Slide-in Left Category Sidebar */}
      <aside
        id="mobile-category-sidebar"
        aria-label={isEs ? "Categorías del supermercado" : "Supermarket categories"}
        aria-hidden={!isCategoryDrawerOpen}
        className={`fixed inset-y-0 start-0 flex w-[290px] max-w-[84vw] flex-col border-e border-[#E5E9ED] bg-white transition-transform duration-200 ease-out dark:border-gray-800 dark:bg-gray-900 ${
          isCategoryDrawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E9ED] px-4 py-3.5 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#009B59] text-white">
              <StoreIcon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#172033] dark:text-white leading-tight">
                {isEs ? "Categorías" : "Categories"}
              </p>
              <p className="text-[11px] font-medium text-[#009B59]">
                {departmentCount}{" "}
                {isEs ? "Departamentos · Valencia" : "Departments · Valencia"}
              </p>
            </div>
          </div>

          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => setIsCategoryDrawerOpen(false)}
            aria-label={isEs ? "Cerrar categorías" : "Close categories"}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E9ED] text-[#6B7280] hover:text-[#172033] dark:border-gray-700 dark:text-gray-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Category List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Quick Highlight Rows: All Items + Special Offers */}
          <div className="space-y-1.5">
            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => handleSelectCategory("all")}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                !filterOnSaleOnly && activeCategory === "all"
                  ? "border-[#009B59] bg-[#EAF8F1] text-[#007D48] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-[#E5E9ED] bg-[#F8FAF9] text-[#172033] dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-200"
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E9ED] bg-white dark:border-gray-700">
                <img
                  src={CATEGORY_IMAGES.all}
                  alt={CATEGORY_LABELS.all[isEs ? "es" : "en"]}
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="flex-1 text-xs font-semibold truncate">
                {CATEGORY_LABELS.all[isEs ? "es" : "en"]}
              </span>
              <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] dark:bg-gray-900 dark:text-gray-400">
                {totalCount}
              </span>
              {!filterOnSaleOnly && activeCategory === "all" && (
                <Check className="h-4 w-4 shrink-0 text-[#009B59]" />
              )}
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={handleSelectOffers}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                filterOnSaleOnly
                  ? "border-[#009B59] bg-[#EAF8F1] text-[#007D48] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-[#E5E9ED] bg-[#F8FAF9] text-[#172033] dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-200"
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#DC2626] dark:bg-rose-950/50 dark:text-rose-400">
                <TagIcon className="h-4 w-4 stroke-[1.9]" />
              </span>
              <span className="flex-1 text-xs font-semibold truncate">
                {isEs ? "Ofertas Especiales" : "Special Offers"}
              </span>
              <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-[#DC2626] dark:bg-rose-950/60 dark:text-rose-300">
                {onSaleCount}
              </span>
              {filterOnSaleOnly && (
                <Check className="h-4 w-4 shrink-0 text-[#009B59]" />
              )}
            </button>
          </div>

          {/* Departments List */}
          <div>
            <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
              {isEs ? "Departamentos" : "Departments"}
            </p>
            <div className="space-y-1.5">
              {visibleCategories
                .filter((cat) => cat.id !== "all")
                .map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.id] || StoreIcon;
                  const label =
                    CATEGORY_LABELS[cat.id]?.[isEs ? "es" : "en"] || cat.name;
                  const tint =
                    CATEGORY_TINTS[cat.id] ||
                    "bg-[#EAF8F1] text-[#009B59] dark:bg-emerald-950/50";
                  const thumbUrl = CATEGORY_IMAGES[cat.id];
                  const count = categoryCounts[cat.id] || 0;
                  const isSelected = !filterOnSaleOnly && activeCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      tabIndex={tabIndex}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-start transition-colors ${
                        isSelected
                          ? "border-[#009B59] bg-[#EAF8F1] text-[#007D48] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "border-[#E5E9ED] bg-white hover:border-[#009B59]/40 text-[#172033] dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E9ED] dark:border-gray-700 ${
                          thumbUrl ? "bg-white" : tint
                        }`}
                      >
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={label}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Icon className="h-4 w-4 stroke-[1.8]" />
                        )}
                      </span>
                      <span className="flex-1 text-xs font-medium truncate">
                        {label}
                      </span>
                      <span className="text-[11px] font-medium text-[#6B7280] dark:text-gray-400">
                        {count}
                      </span>
                      {isSelected ? (
                        <Check className="h-4 w-4 shrink-0 text-[#009B59]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#E5E9ED] p-3.5 dark:border-gray-800">
          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => setIsCategoryDrawerOpen(false)}
            className="w-full rounded-xl bg-[#009B59] py-2.5 text-xs font-semibold text-white hover:bg-[#007D48]"
          >
            {isEs ? "Ver Tienda" : "Back to Store"}
          </button>
        </div>
      </aside>
    </div>
  );
};

export default MobileCategoryDrawer;
