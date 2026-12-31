"use client";

import React, { useRef, useState } from "react";
import { languages } from "@/i18n/languages";
import type { Locale } from "@/i18n/routing";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useLocaleSwitch } from "@/hooks/useLocaleSwitch";

export const GroceryLanguageSwitcher: React.FC<{ minimal?: boolean }> = () => {
  const { locale, currentLang, switchLocale } = useLocaleSwitch();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownRef, () => setIsOpen(false));

  const CurrentFlag = currentLang.FlagIcon;

  const handleSelect = (newLocale: Locale) => {
    switchLocale(newLocale, () => setIsOpen(false));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border border-[#E5E9ED] bg-white px-2 sm:px-2.5 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        title="Cambiar idioma / Change language"
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED]">
          <CurrentFlag className="h-full w-full object-cover" />
        </span>
        <span className="font-semibold uppercase">{currentLang.id}</span>
        <span className="hidden sm:inline text-[10px] text-[#6B7280]">▾</span>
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
                    ? "bg-[#DCE6DC] text-[#215431] font-semibold dark:bg-emerald-950/50 dark:text-emerald-300"
                    : "text-[#1B281E] hover:bg-[#F8FAF9] dark:text-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED]">
                  <Flag className="h-full w-full object-cover" />
                </span>
                <span className="truncate">{lang.name}</span>
                {isSelected && <span className="ms-auto text-[11px] font-bold text-[#2C6E40]">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GroceryLanguageSwitcher;
