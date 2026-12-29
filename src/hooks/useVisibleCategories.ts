"use client";

import React, { useEffect, useMemo, useState } from "react";
import { GROCERY_CATEGORIES, GROCERY_PRODUCTS, getAllProducts } from "@/data/groceryData";
import { GroceryProduct } from "@/types/grocery";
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

export const CATEGORY_ICONS: Record<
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

export const CATEGORY_LABELS: Record<string, { es: string; en: string }> = {
  all: { en: "All Items", es: "Todos los Artículos" },
  "fruits-vegetables": { en: "Fruits & Vegetables", es: "Frutas y Verduras" },
  "dairy-eggs": { en: "Dairy & Eggs", es: "Lácteos y Huevos" },
  bakery: { en: "Bakery & Breads", es: "Panadería y Panes" },
  "meat-poultry": { en: "Meat & Poultry", es: "Carnes y Aves" },
  "pantry-cooking": { en: "Pantry & Spices", es: "Despensa y Especias" },
  beverages: { en: "Drinks & Juices", es: "Bebidas y Jugos" },
  snacks: { en: "Snacks & Munchies", es: "Aperitivos y Snacks" },
};

export const CATEGORY_TINTS: Record<string, string> = {
  "fruits-vegetables": "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400",
  "dairy-eggs": "bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400",
  bakery: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
  "meat-poultry": "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400",
  "pantry-cooking": "bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400",
  beverages: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
  snacks: "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
};

export const CATEGORY_IMAGES: Record<string, string> = {
  all: "/images/categories/all.jpg",
  "fruits-vegetables": "/images/categories/fruits-vegetables.jpg",
  "dairy-eggs": "/images/categories/dairy-eggs.jpg",
  bakery: "/images/categories/bakery.jpg",
  "meat-poultry": "/images/categories/meat-poultry.jpg",
  "pantry-cooking": "/images/categories/pantry-cooking.jpg",
  beverages: "/images/categories/beverages.jpg",
  snacks: "/images/categories/snacks.jpg",
};

/**
 * Shared live category catalog state so CategoryBar and MobileCategoryDrawer stay
 * synchronized on custom inventory updates without duplicating listeners or maps.
 */
export function useVisibleCategories() {
  const [products, setProducts] = useState<GroceryProduct[]>(() => GROCERY_PRODUCTS);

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

  const { visibleCategories, categoryCounts, onSaleCount, totalCount } = useMemo(() => {
    const counts: Record<string, number> = {};
    let saleCount = 0;

    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
      if (p.originalPrice && p.originalPrice > p.price) {
        saleCount += 1;
      }
    }

    const visible = GROCERY_CATEGORIES.filter(
      (cat) => cat.id === "all" || Boolean(counts[cat.id]),
    );

    return {
      visibleCategories: visible,
      categoryCounts: counts,
      onSaleCount: saleCount,
      totalCount: products.length,
    };
  }, [products]);

  return {
    visibleCategories,
    categoryCounts,
    onSaleCount,
    totalCount,
    departmentCount: Math.max(0, visibleCategories.length - 1),
  };
}
