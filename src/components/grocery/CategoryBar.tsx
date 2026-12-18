"use client";

import React from "react";
import { GROCERY_CATEGORIES } from "@/data/groceryData";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useLocale, useTranslations } from "next-intl";
import { triggerHaptic } from "@/utils/haptics";
import {
  BakeryIcon,
  BeverageIcon,
  DairyIcon,
  FruitIcon,
  MeatIcon,
  PantryIcon,
  SnackIcon,
  StoreIcon,
} from "@/icons";

const categoryIcons: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  all: StoreIcon,
  "fruits-vegetables": FruitIcon,
  "dairy-eggs": DairyIcon,
  bakery: BakeryIcon,
  "meat-poultry": MeatIcon,
  "pantry-cooking": PantryIcon,
  beverages: BeverageIcon,
  snacks: SnackIcon,
};

const categoryTranslations: Record<string, { es: string; en: string }> = {
  all: { en: "All Items", es: "Todos los Artículos" },
  "fruits-vegetables": { en: "Fruits & Vegetables", es: "Frutas y Verduras" },
  "dairy-eggs": { en: "Dairy & Eggs", es: "Lácteos y Huevos" },
  bakery: { en: "Bakery & Breads", es: "Panadería y Panes" },
  "meat-poultry": { en: "Meat & Poultry", es: "Carnes y Aves" },
  "pantry-cooking": { en: "Pantry & Spices", es: "Despensa y Especias" },
  beverages: { en: "Drinks & Juices", es: "Bebidas y Jugos" },
  snacks: { en: "Snacks & Munchies", es: "Aperitivos y Snacks" },
};

export const CategoryBar: React.FC = () => {
  const { activeCategory, setActiveCategory, setSearchQuery } = useGroceryCart();
  const t = useTranslations("grocery");
  const locale = useLocale();

  return (
    <div
      id="category-bar-section"
      className="sticky top-[113px] lg:top-[64px] z-30 w-full bg-[#F8FAF9] py-3 border-b border-[#E5E9ED] dark:bg-[#0B1220] dark:border-gray-800"
    >
      <div className="flex items-center justify-between pb-2.5">
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#172033] dark:text-white">
          {t("shopByCategory")}
        </h2>
        <span className="text-xs font-medium text-[#009B59] dark:text-emerald-400">
          {GROCERY_CATEGORIES.length - 1} {t("departments")}
        </span>
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1">
        {GROCERY_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          const translatedName =
            categoryTranslations[cat.id]?.[locale === "es" ? "es" : "en"] ||
            cat.name;

          const CategoryIcon = categoryIcons[cat.id] || StoreIcon;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                triggerHaptic("selection");
                setActiveCategory(cat.id);
                setSearchQuery("");
              }}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium select-none ${
                isActive
                  ? "border-[#009B59] bg-[#009B59] text-white"
                  : "border-[#E5E9ED] bg-white text-[#172033] hover:border-[#009B59] hover:text-[#009B59] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-emerald-500"
              }`}
            >
              <CategoryIcon className="h-3.5 w-3.5 shrink-0 stroke-[1.8]" />
              <span>{translatedName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryBar;
