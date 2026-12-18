"use client";

import React from "react";
import Image from "next/image";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export const GroceryHeroBanner: React.FC = () => {
  const t = useTranslations("grocery");
  const { setActiveCategory } = useGroceryCart();

  const handleShopNow = () => {
    setActiveCategory("all");
    const el = document.getElementById("grocery-catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      aria-label={t("heroFreshLine1")}
      className="relative w-full overflow-hidden bg-[#F5F6F6] border-b border-[#E5E9ED] dark:bg-[#071d12] dark:border-emerald-950/60"
    >
      {/* Subtle Botanical Line-Art Pattern Overlay */}
      <div className="pointer-events-none absolute inset-0 select-none">
        <Image
          src="/images/banner/hero-pattern.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-100 dark:invert dark:opacity-15"
        />
      </div>

      {/* Bottom-Left Fresh Vegetables Edge Overlay */}
      <div className="pointer-events-none absolute bottom-0 start-0 z-10 w-[128px] xs:w-[148px] sm:w-[190px] md:w-[175px] lg:w-[235px] xl:w-[285px] 2xl:w-[320px] select-none">
        <Image
          src="/images/banner/hero-left-veggies.png"
          alt=""
          width={474}
          height={474}
          priority
          className="h-auto w-full object-contain object-bottom"
        />
      </div>

      {/* Main Hero Container */}
      <div className="relative z-20 mx-auto w-full max-w-[1920px] px-3 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-14 md:ps-36 md:pe-6 md:py-12 lg:ps-52 lg:pe-8 lg:py-14 xl:ps-64 xl:pe-10 xl:py-16 2xl:ps-72">
        <div className="flex flex-col gap-6 md:grid md:grid-cols-12 md:items-center md:gap-8">
          {/* Left Copy & CTA Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-6 lg:col-span-6 max-w-[640px]"
          >
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#284738] dark:text-emerald-300">
              {t("heroFreshKicker")}
            </p>

            <h1 className="mt-2.5 sm:mt-3.5 text-[30px] sm:text-[40px] lg:text-[46px] xl:text-[52px] 2xl:text-[58px] font-bold tracking-[-0.025em] leading-[1.08] text-[#172033] dark:text-white">
              <span className="block">{t("heroFreshLine1")}</span>
              <span className="block">{t("heroFreshLine2")}</span>
            </h1>

            <p className="mt-3.5 sm:mt-4 max-w-[520px] text-[13px] sm:text-sm lg:text-[15px] font-normal leading-[1.6] text-[#5F6462] dark:text-emerald-100/75">
              {t("heroFreshDesc")}
            </p>

            <div className="mt-6 sm:mt-8">
              <button
                type="button"
                onClick={handleShopNow}
                className="group inline-flex items-center gap-3.5 rounded-full bg-[#12402D] ps-5 pe-1.5 py-1.5 text-[13px] sm:text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0D3122] active:scale-[0.98] dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <span>{t("shopNowBtn")}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#12402D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-emerald-950">
                  <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
                </span>
              </button>
            </div>
          </motion.div>

          {/* Right Wire Grocery Basket Column */}
          <div className="relative md:col-span-6 lg:col-span-6 flex items-center justify-end sm:justify-center md:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-20 w-[260px] xs:w-[295px] sm:w-[360px] md:w-[350px] lg:w-[430px] xl:w-[485px] 2xl:w-[540px] select-none"
            >
              <Image
                src="/images/banner/hero-basket.png"
                alt="Fresh SuperBarrio grocery basket filled with vegetables, bread, and milk"
                width={579}
                height={591}
                priority
                draggable={false}
                className="h-auto w-full object-contain pointer-events-none select-none"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GroceryHeroBanner;
