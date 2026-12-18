"use client";

import React, { useRef, useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { languages, getLanguage } from "@/i18n/languages";
import type { Locale } from "@/i18n/routing";
import { useClickOutside } from "@/hooks/useClickOutside";

export const GroceryLanguageSwitcher: React.FC<{ minimal?: boolean }> = () => {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownRef, () => setIsOpen(false));

  const currentLang = getLanguage(locale);
  const CurrentFlag = currentLang.FlagIcon;

  const [, startTransition] = useTransition();

  const handleSelect = (newLocale: Locale) => {
    if (newLocale === locale) {
      setIsOpen(false);
      return;
    }
    const currentScrollY = typeof window !== "undefined" ? window.scrollY : 0;

    document.cookie = `NEXT_LOCALE=${newLocale};path=/;max-age=31536000;SameSite=Lax`;
    setIsOpen(false);

    startTransition(() => {
      router.replace(pathname, { locale: newLocale, scroll: false });
      router.refresh();
    });

    if (currentScrollY > 0) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: currentScrollY, behavior: "instant" });
      });
      setTimeout(() => {
        window.scrollTo({ top: currentScrollY, behavior: "instant" });
      }, 50);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E5E9ED] bg-white px-2.5 text-xs font-medium text-[#172033] hover:border-[#009B59] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        title="Cambiar idioma / Change language"
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED]">
          <CurrentFlag className="h-full w-full object-cover" />
        </span>
        <span className="font-semibold uppercase">{currentLang.id}</span>
        <span className="text-[10px] text-[#6B7280]">▾</span>
      </button>

      {isOpen && (
        <div className="absolute end-0 top-full mt-1.5 z-50 w-40 rounded-lg border border-[#E5E9ED] bg-white p-1 dark:border-gray-700 dark:bg-gray-800">
          {languages.map((lang) => {
            const isSelected = locale === lang.id;
            const Flag = lang.FlagIcon;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => handleSelect(lang.id)}
                className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  isSelected
                    ? "bg-[#EAF8F1] text-[#007D48] font-semibold dark:bg-emerald-950/50 dark:text-emerald-300"
                    : "text-[#172033] hover:bg-[#F8FAF9] dark:text-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED]">
                  <Flag className="h-full w-full object-cover" />
                </span>
                <span className="truncate">{lang.name}</span>
                {isSelected && <span className="ms-auto text-[11px] font-bold text-[#009B59]">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GroceryLanguageSwitcher;
