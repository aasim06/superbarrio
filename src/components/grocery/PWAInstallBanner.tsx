"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Download, PlusSquare, Share, X } from "lucide-react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { triggerHaptic } from "@/utils/haptics";

const INSTALL_DISMISSED_KEY = "sb_pwa_install_dismissed_at";
const COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

function isInDismissCooldown(): boolean {
  try {
    const raw = localStorage.getItem(INSTALL_DISMISSED_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < COOLDOWN_MS;
  } catch {
    return false;
  }
}

export const PWAInstallBanner: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";
  const pathname = usePathname();
  const { totalItems } = useGroceryCart();
  const { isStandalone, triggerInstall } = usePWAInstall();

  const [showBanner, setShowBanner] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const isExcludedRoute =
    pathname.includes("/checkout") || pathname.includes("/order-success");

  useEffect(() => {
    const onOpenGuide = () => setShowInstallGuide(true);
    window.addEventListener("open-pwa-install-guide", onOpenGuide);
    return () =>
      window.removeEventListener("open-pwa-install-guide", onOpenGuide);
  }, []);

  useEffect(() => {
    if (isStandalone || isExcludedRoute) return;
    if (isInDismissCooldown()) return;

    const hasCookieConsent = Boolean(
      typeof window !== "undefined" && localStorage.getItem("sb_cookie_consent"),
    );

    let timer: number | undefined;
    if (hasCookieConsent) {
      timer = window.setTimeout(() => {
        setShowBanner(true);
      }, 650);
    }

    const onConsentResolved = () => {
      if (!isInDismissCooldown()) {
        timer = window.setTimeout(() => {
          setShowBanner(true);
        }, 400);
      }
    };

    window.addEventListener("sb_cookie_consent_updated", onConsentResolved);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("sb_cookie_consent_updated", onConsentResolved);
    };
  }, [isStandalone, isExcludedRoute]);

  const handleDismissBanner = () => {
    triggerHaptic("light");
    setShowBanner(false);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {
      // ignore storage failure
    }
  };

  const handleBannerInstall = async () => {
    triggerHaptic("selection");
    setShowBanner(false);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {
      // ignore storage failure
    }
    await triggerInstall();
  };

  const isVisibleBanner = showBanner && !isStandalone && !isExcludedRoute;

  return (
    <>
      <AnimatePresence>
        {isVisibleBanner && (
          <motion.div
            key="pwa-install-banner"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="region"
            aria-label={isEs ? "Instalar SuperBarrio App" : "Install SuperBarrio App"}
            className={`fixed inset-x-3.5 mx-auto max-w-md md:inset-x-auto md:mx-0 md:start-5 md:bottom-5 md:w-[348px] z-40 rounded-[20px] border border-white/90 bg-[#F8FAF7]/95 backdrop-blur-xl px-3.5 py-2.5 shadow-[0_12px_32px_rgba(27,40,30,0.16)] will-change-transform dark:border-gray-700 dark:bg-gray-900/95 print:hidden ${
              totalItems > 0
                ? "bottom-[calc(140px+env(safe-area-inset-bottom,0px))]"
                : "bottom-[calc(82px+env(safe-area-inset-bottom,0px))]"
            }`}
          >
            <div className="flex items-center gap-3">
              <Image
                src="/apple-touch-icon.png"
                alt="SuperBarrio App Icon"
                width={42}
                height={42}
                className="h-10.5 w-10.5 shrink-0 rounded-[12px] shadow-[0_4px_12px_rgba(44,110,64,0.20)]"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#1B281E] dark:text-white">
                  {isEs ? "Instalar SuperBarrio App" : "Install SuperBarrio App"}
                </p>
                <p className="truncate text-[11px] text-[#5A6B5C] dark:text-gray-400">
                  {isEs
                    ? "Compra en 1 toque en tu móvil"
                    : "Quick 1-tap grocery shortcut"}
                </p>
              </div>

              <button
                id="pwa-auto-install-btn"
                type="button"
                onClick={handleBannerInstall}
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#2C6E40] hover:bg-[#215431] px-3 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(44,110,64,0.22)] active:scale-[0.96] transition-[background-color,transform] duration-150"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>{isEs ? "Instalar" : "Install"}</span>
              </button>

              <button
                id="pwa-dismiss-install-btn"
                type="button"
                onClick={handleDismissBanner}
                aria-label={isEs ? "Cerrar aviso de instalación" : "Dismiss install prompt"}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#5A6B5C] hover:bg-[#DCE6DC] hover:text-[#1B281E] dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iPhone / Safari Home Screen Install Guide Dialog */}
      <AnimatePresence>
        {showInstallGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              isEs ? "Instalar SuperBarrio en tu iPhone" : "Install SuperBarrio on iPhone"
            }
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={() => setShowInstallGuide(false)}
              className="fixed inset-0 bg-[#1B281E]/50 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md rounded-t-[24px] sm:rounded-[24px] border border-white/85 bg-[#F8FAF7] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl will-change-transform dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Image
                    src="/apple-touch-icon.png"
                    alt="SuperBarrio App Icon"
                    width={52}
                    height={52}
                    className="h-13 w-13 shrink-0 rounded-[14px] shadow-[0_6px_16px_rgba(44,110,64,0.22)]"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[#1B281E] dark:text-white">
                      {isEs ? "Añadir a tu iPhone" : "Add to iPhone Home Screen"}
                    </h3>
                    <p className="text-xs text-[#5A6B5C] dark:text-gray-400">
                      {isEs
                        ? "Instala el icono oficial de SuperBarrio"
                        : "Install the official SuperBarrio app icon"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstallGuide(false)}
                  aria-label={isEs ? "Cerrar" : "Close"}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#5A6B5C] hover:text-[#1B281E] dark:bg-gray-800 dark:text-gray-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 rounded-[18px] border border-[#7E9A80]/20 bg-white p-3.5 text-xs text-[#1B281E] dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-200">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCE6DC] text-[11px] font-bold text-[#2C6E40]">
                    1
                  </span>
                  <p className="leading-relaxed">
                    {isEs
                      ? "Abre esta página en Safari (si la abriste desde WhatsApp o Instagram, toca «Abrir en Safari»)."
                      : "Open this page in Safari (if you opened from WhatsApp or Instagram, tap Open in Safari)."}
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCE6DC] text-[11px] font-bold text-[#2C6E40]">
                    2
                  </span>
                  <p className="leading-relaxed">
                    {isEs ? (
                      <>
                        Pulsa el botón <strong className="text-[#2C6E40]">Compartir</strong>{" "}
                        <Share className="inline h-3.5 w-3.5 align-text-bottom text-[#2C6E40]" /> en la barra inferior de Safari.
                      </>
                    ) : (
                      <>
                        Tap the <strong className="text-[#2C6E40]">Share</strong>{" "}
                        <Share className="inline h-3.5 w-3.5 align-text-bottom text-[#2C6E40]" /> button at the bottom of Safari.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCE6DC] text-[11px] font-bold text-[#2C6E40]">
                    3
                  </span>
                  <p className="leading-relaxed">
                    {isEs ? (
                      <>
                        Desliza hacia abajo y elige <strong className="text-[#2C6E40]">«Añadir a pantalla de inicio»</strong>{" "}
                        <PlusSquare className="inline h-3.5 w-3.5 align-text-bottom text-[#2C6E40]" />, luego toca <strong>Añadir</strong>.
                      </>
                    ) : (
                      <>
                        Scroll down and tap <strong className="text-[#2C6E40]">&ldquo;Add to Home Screen&rdquo;</strong>{" "}
                        <PlusSquare className="inline h-3.5 w-3.5 align-text-bottom text-[#2C6E40]" />, then confirm <strong>Add</strong>.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-[#2C6E40] hover:bg-[#215431] text-sm font-semibold text-white transition-colors"
              >
                {isEs ? "Entendido" : "Got it"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallBanner;
