"use client";

import { useTransition } from "react";
import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { getLanguage } from "@/i18n/languages";
import type { Locale } from "@/i18n/routing";

/**
 * Shared locale switching hook that updates cookie, routes without losing scroll position,
 * and avoids duplicating Next-intl transition logic across header and mobile notch controls.
 */
export function useLocaleSwitch() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const currentLang = getLanguage(locale);

  const switchLocale = (newLocale: Locale, onDone?: () => void) => {
    if (newLocale === locale) {
      onDone?.();
      return;
    }

    const currentScrollY = typeof window !== "undefined" ? window.scrollY : 0;

    document.cookie = `NEXT_LOCALE=${newLocale};path=/;max-age=31536000;SameSite=Lax`;
    onDone?.();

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

  return {
    locale,
    currentLang,
    isPending,
    switchLocale,
  };
}
