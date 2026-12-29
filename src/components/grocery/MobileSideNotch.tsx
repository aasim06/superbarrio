"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Moon, Sun, X, Check } from "lucide-react";
import { LeafIcon } from "@/icons";
import { languages } from "@/i18n/languages";
import { useTheme } from "@/context/ThemeContext";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useLocaleSwitch } from "@/hooks/useLocaleSwitch";
import { triggerHaptic } from "@/utils/haptics";

export const MobileSideNotch: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { locale, currentLang, switchLocale } = useLocaleSwitch();
  const { theme, setThemeMode } = useTheme();
  const { isCartOpen, quickViewProduct, isCategoryDrawerOpen } = useGroceryCart();

  const isEs = locale === "es";
  const isDark = theme === "dark";
  const CurrentFlag = currentLang.FlagIcon;
  const shouldHideNotch =
    !isOpen && (isCartOpen || Boolean(quickViewProduct) || isCategoryDrawerOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleToggleOpen = () => {
    triggerHaptic("selection");
    setIsOpen((prev) => !prev);
  };

  return (
    <div
      className={`fixed inset-0 overflow-hidden pointer-events-none md:hidden print:hidden ${
        isOpen ? "z-[60]" : "z-[35]"
      }`}
    >
      {/* Dimmed Backdrop when sidebar is open */}
      <div
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 bg-[#172033]/40 transition-opacity duration-200 ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Slide-out Right Sidebar Wrapper with Attached Side Notch Tab */}
      <div
        className={`fixed inset-y-0 end-0 flex w-[272px] max-w-[82vw] transition-transform duration-200 ease-out ${
          isOpen ? "translate-x-0 pointer-events-auto" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Attached Side Notch Handle floating flush on the right edge (always accessible outside aria-hidden) */}
        <button
          id="mobile-side-notch-btn"
          type="button"
          onClick={handleToggleOpen}
          aria-expanded={isOpen}
          aria-label={
            isOpen
              ? isEs
                ? "Cerrar barra lateral de ajustes"
                : "Close settings sidebar"
              : isEs
                ? "Abrir idioma y modo oscuro"
                : "Open language and dark mode"
          }
          title={isEs ? "Idioma y Tema" : "Language & Theme"}
          className={`absolute -start-[30px] top-[56%] -translate-y-1/2 flex w-[30px] flex-col items-center justify-center gap-1.5 rounded-s-2xl border border-e-0 border-[#E5E9ED] bg-white/95 py-2.5 ps-1 pe-0.5 backdrop-blur-md transition-opacity duration-150 dark:border-gray-700 dark:bg-gray-900/95 ${
            shouldHideNotch ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
          }`}
        >
          {isOpen ? (
            <ChevronRight className="h-4 w-4 text-[#009B59]" />
          ) : (
            <>
              <ChevronLeft className="h-3 w-3 text-[#009B59]" />
              <span className="flex h-4.5 w-4.5 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED] dark:border-gray-700">
                <CurrentFlag className="h-full w-full object-cover" />
              </span>
              <span className="h-px w-3.5 bg-[#E5E9ED] dark:bg-gray-700" />
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#172033] dark:text-gray-200" />
              )}
            </>
          )}
        </button>

        {/* Slide-out Sidebar Panel */}
        <aside
          aria-label={isEs ? "Panel lateral de idioma y tema" : "Language and theme sidebar"}
          aria-hidden={!isOpen}
          className="flex h-full w-full flex-col border-s border-[#E5E9ED] bg-white dark:border-gray-800 dark:bg-gray-900"
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-[#E5E9ED] px-4 py-3.5 dark:border-gray-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#009B59] text-white">
                <LeafIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#172033] dark:text-white leading-tight">
                  {isEs ? "Ajustes Rápidos" : "Quick Settings"}
                </p>
                <p className="text-[11px] font-medium text-[#009B59]">
                  Valencia · 25 min
                </p>
              </div>
            </div>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={() => setIsOpen(false)}
              aria-label={isEs ? "Cerrar" : "Close"}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E9ED] text-[#6B7280] hover:text-[#172033] dark:border-gray-700 dark:text-gray-400 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Sidebar Body: Language + Theme Controls */}
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            {/* Language Selector */}
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                {isEs ? "Idioma" : "Language"}
              </p>
              <div className="space-y-2">
                {languages.map((lang) => {
                  const isSelected = locale === lang.id;
                  const Flag = lang.FlagIcon;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={() => {
                        triggerHaptic("selection");
                        switchLocale(lang.id);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                        isSelected
                          ? "border-[#009B59] bg-[#EAF8F1] text-[#007D48] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "border-[#E5E9ED] bg-[#F8FAF9] text-[#172033] hover:border-[#009B59]/50 dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-200"
                      }`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED] dark:border-gray-700">
                        <Flag className="h-full w-full object-cover" />
                      </span>
                      <span className="flex-1 text-xs font-semibold">
                        {lang.name}
                      </span>
                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#6B7280] dark:bg-gray-900 dark:text-gray-400">
                        {lang.id}
                      </span>
                      {isSelected && <Check className="h-4 w-4 text-[#009B59] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Appearance / Theme Toggle */}
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                {isEs ? "Apariencia" : "Appearance"}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => {
                    triggerHaptic("selection");
                    setThemeMode("light");
                  }}
                  aria-pressed={!isDark}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-semibold transition-colors ${
                    !isDark
                      ? "border-[#009B59] bg-[#EAF8F1] text-[#007D48] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "border-[#E5E9ED] bg-[#F8FAF9] text-[#6B7280] hover:text-[#172033] dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-300"
                  }`}
                >
                  <Sun className={`h-4.5 w-4.5 ${!isDark ? "text-amber-500" : "text-gray-400"}`} />
                  <span>{isEs ? "Claro" : "Light"}</span>
                </button>

                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => {
                    triggerHaptic("selection");
                    setThemeMode("dark");
                  }}
                  aria-pressed={isDark}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-semibold transition-colors ${
                    isDark
                      ? "border-[#009B59] bg-[#EAF8F1] text-[#007D48] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "border-[#E5E9ED] bg-[#F8FAF9] text-[#6B7280] hover:text-[#172033] dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-300"
                  }`}
                >
                  <Moon className={`h-4.5 w-4.5 ${isDark ? "text-emerald-400" : "text-[#6B7280]"}`} />
                  <span>{isEs ? "Oscuro" : "Dark"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar Bottom Confirm/Close */}
          <div className="border-t border-[#E5E9ED] p-4 dark:border-gray-800">
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={() => setIsOpen(false)}
              className="w-full rounded-xl bg-[#009B59] py-2.5 text-xs font-semibold text-white hover:bg-[#007D48]"
            >
              {isEs ? "Listo" : "Done"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default MobileSideNotch;
