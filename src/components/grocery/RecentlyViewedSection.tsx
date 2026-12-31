"use client";

import React from "react";
import { useGroceryCart } from "@/context/GroceryCartContext";
import ProductCard from "@/components/grocery/ProductCard";
import { GROCERY_PRODUCTS } from "@/data/groceryData";
import { useLocale } from "next-intl";
import { TimeIcon, ShootingStarIcon } from "@/icons";

export const RecentlyViewedSection: React.FC = () => {
  const { recentlyViewed, activeCategory } = useGroceryCart();
  const locale = useLocale();
  const isEs = locale === "es";

  const recommendations = React.useMemo(() => {
    return GROCERY_PRODUCTS.filter((p) =>
      activeCategory === "all" ? p.rating >= 4.8 : p.category === activeCategory,
    ).slice(0, 4);
  }, [activeCategory]);

  return (
    <div className="mt-10 sm:mt-12 space-y-8">
      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between pb-4">
            <div>
              <div className="flex items-center gap-2">
                <TimeIcon className="h-4 w-4 text-[#2C6E40]" />
                <h3 className="text-lg sm:text-xl font-bold text-[#1B281E] dark:text-white">
                  {isEs ? "Vistos Recientemente" : "Recently Viewed"}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                {isEs ? "Continúa justo donde lo dejaste" : "Pick up right where you left off"}
              </p>
            </div>
          </div>

          <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar snap-x sm:grid sm:grid-cols-2 md:grid-cols-4 sm:gap-4 sm:pb-0">
            {recentlyViewed.slice(0, 4).map((product) => (
              <div
                key={`recent-${product.id}`}
                className="w-[165px] sm:w-auto shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* You May Also Like */}
      <section className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShootingStarIcon className="h-4 w-4 text-[#2C6E40]" />
              <h3 className="text-lg sm:text-xl font-bold text-[#1B281E] dark:text-white">
                {isEs ? "También te puede interesar" : "You May Also Like"}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Selección recomendada de nuestros mejores productos"
                : "Curated chef & customer top-rated picks"}
            </p>
          </div>
        </div>

        <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar snap-x sm:grid sm:grid-cols-2 md:grid-cols-4 sm:gap-4 sm:pb-0">
          {recommendations.map((product) => (
            <div
              key={`rec-${product.id}`}
              className="w-[165px] sm:w-auto shrink-0 snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default RecentlyViewedSection;
