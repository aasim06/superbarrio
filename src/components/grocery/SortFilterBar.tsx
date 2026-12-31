"use client";

import React from "react";
import { useGroceryCart, SortOption } from "@/context/GroceryCartContext";
import { useLocale } from "next-intl";
import { TagIcon } from "@/icons";
import CustomSelect from "../ui/dropdown/CustomSelect";

interface SortFilterBarProps {
  totalCount: number;
}

export const SortFilterBar: React.FC<SortFilterBarProps> = ({ totalCount }) => {
  const locale = useLocale();
  const isEs = locale === "es";

  const {
    sortBy,
    setSortBy,
    filterInStockOnly,
    setFilterInStockOnly,
    filterOnSaleOnly,
    setFilterOnSaleOnly,
  } = useGroceryCart();

  return (
    <div className="relative z-20 mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-2 rounded-[20px] sb-surface px-3 py-2 sm:px-4 sm:py-2.5 dark:border-gray-800 dark:bg-gray-900">
      {/* Left: Quick Filters */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setFilterInStockOnly(!filterInStockOnly)}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors ${
            filterInStockOnly
              ? "border-[#2C6E40] bg-[#2C6E40] text-white"
              : "border-[#7E9A80]/25 bg-white/85 text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              filterInStockOnly ? "bg-white" : "bg-[#2C6E40]"
            }`}
          />
          <span>{isEs ? "En Stock" : "In Stock"}</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterOnSaleOnly(!filterOnSaleOnly)}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors ${
            filterOnSaleOnly
              ? "border-[#2C6E40] bg-[#2C6E40] text-white"
              : "border-[#7E9A80]/25 bg-white/85 text-[#1B281E] hover:border-[#B47A1C] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          }`}
        >
          <TagIcon className={`h-3.5 w-3.5 shrink-0 ${filterOnSaleOnly ? "text-white" : "text-[#B47A1C]"}`} />
          <span>{isEs ? "Ofertas" : "On Sale"}</span>
        </button>

        <span className="hidden sm:inline whitespace-nowrap text-xs text-[#5A6B5C] dark:text-gray-400">
          ({totalCount} {isEs ? "artículos" : "items"})
        </span>
      </div>

      {/* Right: Sort By Dropdown */}
      <div className="relative flex items-center gap-2">
        <label
          htmlFor="sort-select"
          className="hidden sm:inline text-xs font-medium text-[#6B7280] dark:text-gray-400"
        >
          {isEs ? "Ordenar:" : "Sort:"}
        </label>
        <div className="w-36 sm:w-48">
          <CustomSelect
            minimal
            size="sm"
            options={[
              { value: "featured", label: isEs ? "Destacados" : "Featured" },
              { value: "price-asc", label: isEs ? "Precio: Menor a Mayor" : "Price: Low to High" },
              { value: "price-desc", label: isEs ? "Precio: Mayor a Menor" : "Price: High to Low" },
              { value: "rating-desc", label: isEs ? "Mejor Valorados" : "Highest Rated" },
              { value: "discount", label: isEs ? "Mayor Descuento" : "Biggest Discount" },
            ]}
            value={sortBy}
            onChange={(val) => setSortBy(val as SortOption)}
          />
        </div>
      </div>
    </div>
  );
};

export default SortFilterBar;
