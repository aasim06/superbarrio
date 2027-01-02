"use client";

import React from "react";
import { useLocale } from "next-intl";
import { ShieldCheckIcon, StarIcon } from "@/icons";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  stars: number;
  favoriteItem: string;
  quote: string;
}

const TESTIMONIALS_ES: Testimonial[] = [
  {
    id: 1,
    name: "Elena Navarro (Ruzafa, Valencia)",
    role: "Cliente Verificada SuperBarrio",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    stars: 5,
    favoriteItem: "Pan de Masa Madre y Leche de Granja",
    quote:
      "¡SuperBarrio me entrega las frutas ecológicas y el pan de masa madre recién hecho en menos de 20 minutos! La frescura supera con creces a la del supermercado tradicional.",
  },
  {
    id: 2,
    name: "Marcos Sterling (Barcelona)",
    role: "Entusiasta de la Cocina",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    stars: 5,
    favoriteItem: "Aceite Virgen Extra de Jaén y Huevos Camperos",
    quote:
      "La calidad de los huevos camperos con yemas doradas y el aceite de oliva virgen extra es insuperable. Mis desayunos han cambiado por completo.",
  },
  {
    id: 3,
    name: "Sofía Rodríguez (Valencia)",
    role: "Compradora Semanal Familiar",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    stars: 5,
    favoriteItem: "Chips de Plátano y Cacahuetes Tostados",
    quote:
      "Los chips de plátano macho y los cacahuetes especiados son un vicio. Los repartidores siempre llegan puntuales y con una sonrisa en cada entrega.",
  },
];

const TESTIMONIALS_EN: Testimonial[] = [
  {
    id: 1,
    name: "Elena Navarro (Ruzafa, Valencia)",
    role: "Verified SuperBarrio Member",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    stars: 5,
    favoriteItem: "Artisan Sourdough & Farm Milk",
    quote:
      "SuperBarrio delivers my organic berries and warm sourdough in literally 18 minutes! The freshness is leagues ahead of standard supermarket shelves.",
  },
  {
    id: 2,
    name: "Marcus Sterling (Barcelona)",
    role: "Culinary Enthusiast",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    stars: 5,
    favoriteItem: "Extra Virgin Olive Oil & Eggs",
    quote:
      "The quality of the free-range farm eggs with golden yolks and cold-pressed olive oil is unbelievable. My morning breakfasts have completely transformed!",
  },
  {
    id: 3,
    name: "Sofia Rodriguez (Valencia)",
    role: "Weekly Household Shopper",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    stars: 5,
    favoriteItem: "Plantain Chips & Roasted Peanuts",
    quote:
      "The CrunchyBites Plantain Chips and spicy peanuts are deeply addictive snacks. Friendly delivery champions and zero delivery hassles every single time.",
  },
];

export const TestimonialsSection: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";
  const testimonials = isEs ? TESTIMONIALS_ES : TESTIMONIALS_EN;

  return (
    <section className="mt-12 w-full">
      <div className="mx-auto max-w-xl pb-6 text-center">
        <span className="inline-block rounded-md border border-[#2C6E40]/20 bg-[#DCE6DC] px-3 py-1 text-xs font-medium text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          {isEs ? "Opiniones de Clientes" : "Customer Reviews"}
        </span>
        <h3 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-[#1B281E] dark:text-white">
          {isEs ? "Más de 12.000 hogares felices en España" : "Loved by 12,000+ Happy Kitchens"}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-[#6B7280] dark:text-gray-400">
          {isEs
            ? "Descubre por qué tantas familias en España confían en SuperBarrio para su compra diaria"
            : "Discover why neighborhood households trust SuperBarrio for daily groceries"}
        </p>
      </div>

      <div className="flex overflow-x-auto gap-4 pb-2 no-scrollbar snap-x md:grid md:grid-cols-3 md:gap-5 md:pb-0">
        {testimonials.map((item) => (
          <div
            key={item.id}
            className="w-[280px] sm:w-[320px] md:w-auto shrink-0 snap-center flex flex-col justify-between rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900"
          >
            <div>
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: item.stars }).map((_, i) => (
                    <StarIcon key={i} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2C6E40]">
                  <ShieldCheckIcon className="h-3.5 w-3.5" />
                  <span>{isEs ? "Verificado" : "Verified"}</span>
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#1B281E] dark:text-gray-300 leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <div className="mt-5 border-t border-[#E5E9ED] pt-4 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-700">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="h-full w-full rounded-full object-cover aspect-square"
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        item.name
                      )}&background=009B59&color=fff&bold=true`;
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-semibold text-[#1B281E] dark:text-white">
                    {item.name}
                  </h4>
                  <p className="truncate text-xs text-[#6B7280] dark:text-gray-400">
                    {item.role}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#2C6E40] leading-snug">
                    {isEs ? "Favorito:" : "Favorite:"} {item.favoriteItem}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TestimonialsSection;
