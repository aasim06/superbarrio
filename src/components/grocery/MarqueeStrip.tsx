"use client";

import React from "react";
import { useLocale } from "next-intl";
import {
  LeafIcon,
  BoltIcon,
  TruckIcon,
  ShieldCheckIcon,
} from "@/icons";

export const MarqueeStrip: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";

  const highlights = [
    {
      icon: LeafIcon,
      title: isEs ? "Productos 100% Ecológicos" : "100% Organic Produce",
    },
    {
      icon: BoltIcon,
      title: isEs ? "Entrega en 15–25 Minutos" : "15–25 Min Express Delivery",
    },
    {
      icon: TruckIcon,
      title: isEs ? "Directo de Huertas Locales" : "Direct From Local Farms",
    },
    {
      icon: ShieldCheckIcon,
      title: isEs ? "Garantía de Frescura 100%" : "100% Freshness Guarantee",
    },
  ];

  return (
    <div className="my-5 hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[#E5E9ED] bg-white px-5 py-3.5 dark:border-gray-800 dark:bg-gray-900">
      {highlights.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={idx} className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF8F1] text-[#009B59] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Icon className="h-4 w-4" />
            </div>
            <span className="truncate text-xs font-medium text-[#172033] dark:text-gray-200">
              {item.title}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default MarqueeStrip;
