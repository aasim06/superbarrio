"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  GROCERY_CATEGORIES,
  GROCERY_PRODUCTS,
  getAllProducts,
  syncProductsFromServer,
} from "@/data/groceryData";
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

export interface SubcategoryDef {
  id: string;
  label: { es: string; en: string };
  image: string;
  pattern: RegExp;
}

export interface CategoryMeta {
  subtitle: { es: string; en: string };
  subcategories: SubcategoryDef[];
}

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
  bakery: { en: "Bakery & Breakfast", es: "Panadería y Desayuno" },
  "meat-poultry": { en: "Meat & Charcuterie", es: "Carnes y Embutidos" },
  "pantry-cooking": { en: "Pantry & Home", es: "Despensa y Hogar" },
  beverages: { en: "Drinks & Cellar", es: "Bebidas y Bodega" },
  snacks: { en: "Snacks & Sweets", es: "Aperitivos y Snacks" },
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

export const CATEGORY_ACCORDION_META: Record<string, CategoryMeta> = {
  "fruits-vegetables": {
    subtitle: {
      es: "Plátanos, Manzanas, Cítricos y Huerta",
      en: "Bananas, Apples, Citrus & Fresh Veg",
    },
    subcategories: [
      {
        id: "apples-pears",
        label: { es: "Manzanas y Peras", en: "Apples & Pears" },
        image: "/images/grocery/manzana-royal-gala.jpg",
        pattern: /manzana|pera/i,
      },
      {
        id: "tropical-fruits",
        label: { es: "Plátanos y Frutas", en: "Bananas & Fruit" },
        image: "/images/grocery/platano-canarias.jpg",
        pattern: /pl[aá]tano|mango|kiwi|pi[ñn]a|mel[oó]n|sand[ií]a|uva|chirimoya|ciruela|granada|pitahaya/i,
      },
      {
        id: "citrus",
        label: { es: "Naranjas y Cítricos", en: "Citrus" },
        image: "/images/grocery/mandarinas-clemenules.jpg",
        pattern: /mandarina|lim[oó]n|naranja/i,
      },
      {
        id: "fresh-veg",
        label: { es: "Verduras Frescas", en: "Fresh Vegetables" },
        image: "/images/grocery/zanahorias-dulces.jpg",
        pattern: /pimiento|calabac[ií]n|berenjena|jud[ií]a|espinaca|lechuga|cogollo|ma[ií]z|zanahoria|remolacha|chiriv[ií]a/i,
      },
      {
        id: "potatoes-onions",
        label: { es: "Patatas y Cebollas", en: "Potatoes & Onions" },
        image: "/images/grocery/patatas-nuevas-tierra.jpg",
        pattern: /patata|boniato|cebolla|jengibre/i,
      },
    ],
  },
  "dairy-eggs": {
    subtitle: {
      es: "Leche Puleva, Quesos Curados y Cremas",
      en: "Fresh Milk, Spanish Cheeses & Spreads",
    },
    subcategories: [
      {
        id: "milk",
        label: { es: "Leche y Batidos", en: "Milk & Shakes" },
        image: "/images/subcategories/dairy-eggs__milk.jpg",
        pattern: /\bmilk\b|\bleche\b|\bshake\b/i,
      },
      {
        id: "cheese",
        label: { es: "Quesos Curados", en: "Spanish Cheese" },
        image: "/images/subcategories/dairy-eggs__cheese.jpg",
        pattern: /cheese|queso|cheeses|tortellini/i,
      },
      {
        id: "yogurt-creams",
        label: { es: "Yogures y Cremas", en: "Yogurt & Creams" },
        image: "/images/subcategories/dairy-eggs__yogurt-creams.jpg",
        pattern: /yogurt|\bnocilla\b|\bcrema\b|\boats\b/i,
      },
    ],
  },
  bakery: {
    subtitle: {
      es: "Pan de Molde, Bizcochos, Harinas y Conservas",
      en: "Sandwich Bread, Cakes, Flours & Jarred Goods",
    },
    subcategories: [
      {
        id: "bread",
        label: { es: "Pan y Tostadas", en: "Bread & Toast" },
        image: "/images/subcategories/bakery__bread.jpg",
        pattern: /\bbread\b|\bpan\b|toast|rusk|sandwich|biscotte/i,
      },
      {
        id: "cakes",
        label: { es: "Bollería y Bizcochos", en: "Cakes & Pastries" },
        image: "/images/subcategories/bakery__cakes.jpg",
        pattern: /\bcake\b|bizcocho|muffin|croissant|magdalena|pastry|galleta|sponge/i,
      },
      {
        id: "flour-cereals",
        label: { es: "Harinas y Cereales", en: "Flours & Cereals" },
        image: "/images/subcategories/bakery__flour-cereals.jpg",
        pattern: /flour|harina|cereal|oat|avena/i,
      },
      {
        id: "canned-seafood",
        label: { es: "Conservas del Mar", en: "Canned Seafood" },
        image: "/images/subcategories/bakery__canned-seafood.jpg",
        pattern: /tuna|sardine|at[uú]n|sardina|mussel|mejill|anchov/i,
      },
      {
        id: "veg-preserves",
        label: { es: "Conservas Vegetales", en: "Jarred Veggies" },
        image: "/images/subcategories/bakery__jams-honey.jpg",
        pattern: /artichoke|alcachofa|asparagus|esp[aá]rrago|bean|alubia|lentil|lenteja|\bjam\b|marmalade|honey|miel/i,
      },
    ],
  },
  "meat-poultry": {
    subtitle: {
      es: "Jamón Serrano, Platos Preparados y Salsas",
      en: "Serrano Ham, Prepared Dishes & Condiments",
    },
    subcategories: [
      {
        id: "ham-cured",
        label: { es: "Jamón y Embutidos", en: "Ham & Charcuterie" },
        image: "/images/subcategories/meat-poultry__ham-cured.jpg",
        pattern: /\bham\b|jam[oó]n|chorizo|lomo|fuet|bacon|salami|pork/i,
      },
      {
        id: "prepared-meals",
        label: { es: "Platos y Recetas", en: "Prepared Meals" },
        image: "/images/subcategories/meat-poultry__prepared-meals.jpg",
        pattern: /\bbeef\b|\bchicken\b|ratatouille|pizza|\bhero\b/i,
      },
      {
        id: "sauces",
        label: { es: "Salsas y Mostazas", en: "Sauces & Mustard" },
        image: "/images/subcategories/meat-poultry__sauces.jpg",
        pattern: /mustard|mostaza|sauce|salsa|pisto/i,
      },
      {
        id: "dried-nuts",
        label: { es: "Frutos Secos", en: "Nuts & Berries" },
        image: "/images/subcategories/meat-poultry__dried-nuts.jpg",
        pattern: /\bnuts?\b|almendr|cranberr|arándan|pistach/i,
      },
    ],
  },
  "pantry-cooking": {
    subtitle: {
      es: "Aceites, Caldos, Conservas y Limpieza Hogar",
      en: "Oils, Broths, Peppers, Cleaning & Care",
    },
    subcategories: [
      {
        id: "oils",
        label: { es: "Aceites y Vinagres", en: "Oils & Vinegars" },
        image: "/images/subcategories/pantry-cooking__oils.jpg",
        pattern: /\boil\b|aceite|vinegar|vinagre/i,
      },
      {
        id: "cooking-stocks",
        label: { es: "Caldos y Cocina", en: "Broths & Staples" },
        image: "/images/subcategories/pantry-cooking__cooking-stocks.jpg",
        pattern: /stock|caldo|almond|almendra|pine nut|flour|rice|arroz/i,
      },
      {
        id: "peppers-tomatoes",
        label: { es: "Pimientos y Salsas", en: "Peppers & Tomatoes" },
        image: "/images/subcategories/pantry-cooking__peppers-tomatoes.jpg",
        pattern: /pepper strip|tomato|tomate|pisto|ratatouille|garlic/i,
      },
      {
        id: "cleaning",
        label: { es: "Limpieza Hogar", en: "Home Cleaning" },
        image: "/images/subcategories/pantry-cooking__cleaning.jpg",
        pattern: /softener|vernel|cleanser|agerul|air wick|ambipur|detergent|bleach/i,
      },
      {
        id: "personal-care",
        label: { es: "Higiene y Baño", en: "Bath & Personal" },
        image: "/images/subcategories/pantry-cooking__personal-care.jpg",
        pattern: /shower|palmolive|sanex|shampoo|soap|deo/i,
      },
    ],
  },
  beverages: {
    subtitle: {
      es: "Bebidas Vegetales, Zumos, Café y Vinos",
      en: "Oat Milk, Juices, Coffee, Wines & Cider",
    },
    subcategories: [
      {
        id: "plant-milk",
        label: { es: "Bebidas Vegetales", en: "Plant Drinks" },
        image: "/images/subcategories/beverages__plant-milk.jpg",
        pattern: /oat drink|rice drink|soy drink|horchata|yosoy|ecomil/i,
      },
      {
        id: "juices-tea",
        label: { es: "Zumos e Infusiones", en: "Juices & Teas" },
        image: "/images/subcategories/beverages__juices-tea.jpg",
        pattern: /juice|zumo|infusion|infusi|water|agua|soda|cola|manzanilla/i,
      },
      {
        id: "coffee-cocoa",
        label: { es: "Café y Cacao", en: "Coffee & Cocoa" },
        image: "/images/subcategories/beverages__coffee-cocoa.jpg",
        pattern: /coffee|caf[eé]|cocoa|cacao|cola cao/i,
      },
      {
        id: "wines",
        label: { es: "Vinos Españoles", en: "Spanish Wines" },
        image: "/images/subcategories/beverages__wines.jpg",
        pattern: /\bwine\b|\bvino\b|ribera|rioja|verdejo|crianza|godello/i,
      },
      {
        id: "cider-spirits",
        label: { es: "Sidras y Licores", en: "Ciders & Spirits" },
        image: "/images/subcategories/beverages__cider-spirits.jpg",
        pattern: /cider|sidra|vodka|\bgin\b|\brum\b|whisky|liqueur|licor/i,
      },
    ],
  },
  snacks: {
    subtitle: {
      es: "Turrones, Galletas, Chocolates y Patatas",
      en: "Spanish Nougat, Cookies, Crisps & Tapas",
    },
    subcategories: [
      {
        id: "nougat",
        label: { es: "Turrones y Dulces", en: "Nougats & Sweets" },
        image: "/images/subcategories/snacks__nougat.jpg",
        pattern: /nougat|turr[oó]n|1880|el lobo|suchard/i,
      },
      {
        id: "cookies-choco",
        label: { es: "Galletas y Cacao", en: "Cookies & Choco" },
        image: "/images/subcategories/snacks__cookies-choco.jpg",
        pattern: /cookie|galleta|wafer|chocolate/i,
      },
      {
        id: "chips-crisps",
        label: { es: "Patatas y Snacks", en: "Chips & Crisps" },
        image: "/images/subcategories/snacks__chips-crisps.jpg",
        pattern: /takis|chip|crisps|patatas fritas|popcorn/i,
      },
      {
        id: "pickles-tapas",
        label: { es: "Encurtidos y Tapas", en: "Pickles & Olives" },
        image: "/images/subcategories/snacks__pickles-tapas.jpg",
        pattern: /pickle|onion|olive|aceituna|pipas/i,
      },
      {
        id: "sweet-mix",
        label: { es: "Tortitas y Mezclas", en: "Pancake & Sweets" },
        image: "/images/subcategories/snacks__sweet-mix.jpg",
        pattern: /pancake|waffle|muffin|candy|caramel/i,
      },
    ],
  },
};

export function findSubcategoryDef(
  categoryId: string,
  subcategoryId: string | null,
): SubcategoryDef | undefined {
  if (!subcategoryId) return undefined;
  return CATEGORY_ACCORDION_META[categoryId]?.subcategories.find(
    (s) => s.id === subcategoryId,
  );
}

/**
 * Shared live category catalog state so CategoryBar, Accordion view, and drawers
 * stay synchronized on custom inventory updates without duplicating listeners or maps.
 */
export function useVisibleCategories() {
  const [products, setProducts] = useState<GroceryProduct[]>(() => GROCERY_PRODUCTS);

  useEffect(() => {
    const loaded = getAllProducts();
    if (loaded !== GROCERY_PRODUCTS) {
      setProducts(loaded);
    }
    void syncProductsFromServer();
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
