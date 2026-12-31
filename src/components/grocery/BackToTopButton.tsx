"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { ArrowUpIcon } from "@/icons";

export const BackToTopButton: React.FC = () => {
  const pathname = usePathname();
  const { totalItems } = useGroceryCart();
  const [isVisible, setIsVisible] = useState(false);
  const [hasCookieConsent, setHasCookieConsent] = useState(true);

  useEffect(() => {
    const checkConsent = () => {
      try {
        const consent = localStorage.getItem("sb_cookie_consent");
        setHasCookieConsent(!!consent);
      } catch {
        setHasCookieConsent(true);
      }
    };
    checkConsent();
    window.addEventListener("sb_cookie_consent_updated", checkConsent);
    return () => window.removeEventListener("sb_cookie_consent_updated", checkConsent);
  }, []);

  const isExcludedPage =
    pathname.includes("/checkout") || pathname.includes("/order-success") || !hasCookieConsent;

  useEffect(() => {
    if (isExcludedPage) return;
    const onScroll = () => {
      setIsVisible(window.scrollY > 320);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isExcludedPage]);

  if (isExcludedPage || !isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-20 end-5 z-30 hidden h-10 w-10 items-center justify-center rounded-full border border-[#E5E9ED] bg-white text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] md:flex dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
      aria-label="Volver arriba / Scroll back to top"
      title="Volver arriba"
    >
      <ArrowUpIcon className="h-4 w-4" />
    </button>
  );
};

export default BackToTopButton;
