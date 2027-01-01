"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { triggerHaptic } from "@/utils/haptics";

interface EditorialSlide {
  id: string;
  image: string;
  objectPosition: string;
  kickerEs: string;
  kickerEn: string;
  titleEs: string;
  titleEn: string;
  ctaEs: string;
  ctaEn: string;
  action: "offers" | "fruits-vegetables" | "bakery";
}

const EDITORIAL_SLIDES: EditorialSlide[] = [
  {
    id: "valencia-harvest",
    image: "/images/hero/editorial-1.jpg",
    objectPosition: "object-[center_42%]",
    kickerEs: "COSECHA DE VALENCIA · 25 MIN",
    kickerEn: "VALENCIA HARVEST · 25 MIN",
    titleEs: "Del campo a tu mesa",
    titleEn: "Farm fresh to your table",
    ctaEs: "Ver Ofertas",
    ctaEn: "View Offers",
    action: "offers",
  },
  {
    id: "fresh20-fruit",
    image: "/images/hero/editorial-2.jpg",
    objectPosition: "object-[center_36%]",
    kickerEs: "CUPÓN FRESH20 · -20% DTO",
    kickerEn: "CODE FRESH20 · 20% OFF",
    titleEs: "Fruta fresca cada mañana",
    titleEn: "Morning orchard harvest",
    ctaEs: "Ver Frutería",
    ctaEn: "Shop Produce",
    action: "fruits-vegetables",
  },
  {
    id: "artisan-bakery",
    image: "/images/hero/editorial-3.jpg",
    objectPosition: "object-[center_38%]",
    kickerEs: "ENVÍO GRATIS DESDE 25 €",
    kickerEn: "FREE DELIVERY €25+",
    titleEs: "Pan y lácteos del día",
    titleEn: "Artisan bread & dairy",
    ctaEs: "Ver Panadería",
    ctaEn: "Explore Bakery",
    action: "bakery",
  },
];

const AUTO_ADVANCE_MS = 4800;

/**
 * Option A Editorial Frosted Glass 3-slide carousel shown exclusively on the mobile home screen.
 * Hides automatically when a user enters a category, search, or offers catalog view.
 */
export const MobileEditorialHero: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";

  const {
    setActiveCategory,
    setActiveSubcategory,
    setFilterOnSaleOnly,
    setSearchQuery,
  } = useGroceryCart();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % EDITORIAL_SLIDES.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleSlideAction = (action: EditorialSlide["action"]) => {
    triggerHaptic("selection");
    setSearchQuery("");
    if (action === "offers") {
      setActiveCategory("all");
      setActiveSubcategory(null);
      setFilterOnSaleOnly(true);
    } else {
      setFilterOnSaleOnly(false);
      setActiveCategory(action);
      setActiveSubcategory(null);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartX.current;
    const startY = touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (startX !== null && startY !== null) {
      const endX = e.changedTouches[0]?.clientX ?? startX;
      const endY = e.changedTouches[0]?.clientY ?? startY;
      const deltaX = endX - startX;
      const deltaY = endY - startY;

      if (Math.abs(deltaX) > 36 && Math.abs(deltaX) > Math.abs(deltaY)) {
        triggerHaptic("selection");
        setActiveIndex((prev) => {
          if (deltaX < 0) {
            return (prev + 1) % EDITORIAL_SLIDES.length;
          }
          return (prev - 1 + EDITORIAL_SLIDES.length) % EDITORIAL_SLIDES.length;
        });
      }
    }

    setIsPaused(false);
  };

  return (
    <section
      id="mobile-editorial-hero"
      aria-roledescription="carousel"
      aria-label={isEs ? "Destacados de SuperBarrio Valencia" : "SuperBarrio Valencia highlights"}
      className="md:hidden pt-2.5 pb-1"
    >
      {/* Editorial Rounded Photographic Hero Viewport */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden rounded-[24px] border border-white/85 bg-[#DCE6DC] shadow-[0_10px_28px_-8px_rgba(27,40,30,0.16)] dark:border-gray-800 dark:bg-gray-900"
      >
        <div
          className="flex will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {EDITORIAL_SLIDES.map((slide, idx) => {
            const kicker = isEs ? slide.kickerEs : slide.kickerEn;
            const title = isEs ? slide.titleEs : slide.titleEn;
            const cta = isEs ? slide.ctaEs : slide.ctaEn;

            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} / ${EDITORIAL_SLIDES.length}: ${title}`}
                aria-hidden={idx !== activeIndex}
                className="relative h-[196px] w-full shrink-0 select-none overflow-hidden"
              >
                <Image
                  src={slide.image}
                  alt={title}
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 768px) 100vw, 480px"
                  className={`object-cover ${slide.objectPosition}`}
                />

                {/* Subtle atmospheric framing gradient for bottom glass card legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B281E]/35 via-transparent to-[#1B281E]/5"
                />

                {/* Frosted Botanical Cream Glass Overlay Card */}
                <div className="absolute inset-x-2.5 bottom-2.5 rounded-[18px] border border-white/85 bg-[#F7F9F5]/88 px-3.5 py-2.5 backdrop-blur-md shadow-[0_6px_24px_rgba(27,40,30,0.10)] dark:border-gray-700/80 dark:bg-gray-900/86">
                  <p className="truncate text-[10px] font-bold uppercase tracking-[0.11em] text-[#B47A1C] dark:text-amber-300 leading-none">
                    {kicker}
                  </p>

                  <div className="mt-1 flex items-end justify-between gap-2.5">
                    <h2
                      style={{
                        fontFamily:
                          "var(--font-fraunces), var(--font-onest), Georgia, serif",
                      }}
                      className="text-[19px] font-semibold leading-[1.15] tracking-tight text-[#1B281E] dark:text-white"
                    >
                      {title}
                    </h2>

                    <button
                      type="button"
                      tabIndex={idx === activeIndex ? 0 : -1}
                      onClick={() => handleSlideAction(slide.action)}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#2C6E40] hover:bg-[#215431] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(44,110,64,0.22)] active:scale-[0.96] transition-[background-color,transform] duration-150"
                    >
                      <span>{cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal Fronda Progress Indicator Bars */}
      <div
        className="mt-2 flex items-center justify-center gap-1.5"
        role="tablist"
        aria-label={isEs ? "Diapositivas destacadas" : "Featured slides"}
      >
        {EDITORIAL_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={
                isEs
                  ? `Ir a la diapositiva ${idx + 1}`
                  : `Go to slide ${idx + 1}`
              }
              onClick={() => {
                triggerHaptic("selection");
                setIsPaused(true);
                setActiveIndex(idx);
              }}
              className="flex h-5 items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-[#2C6E40] rounded-full"
            >
              <span
                className={`block h-[3.5px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? "w-7 bg-[#2C6E40] dark:bg-emerald-400"
                    : "w-3.5 bg-[#7E9A80]/40 dark:bg-gray-700"
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default MobileEditorialHero;
