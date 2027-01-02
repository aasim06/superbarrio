"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CopyPlus,
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";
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
  const {
    isStandalone,
    canPromptNatively,
    platform,
    browser,
    isInAppBrowser,
    triggerInstall,
  } = usePWAInstall();

  const [showBanner, setShowBanner] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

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

  const handleCopyUrl = async () => {
    triggerHaptic("selection");
    if (typeof window === "undefined") return;
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      try {
        const input = document.createElement("input");
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2200);
      } catch {
        // ignore copy error
      }
    }
  };

  const bannerSubtitle = canPromptNatively
    ? isEs
      ? "Instalación directa en 1 toque"
      : "Direct 1-tap installation"
    : isInAppBrowser
      ? isEs
        ? "Abre en Safari o Chrome para instalar"
        : "Open in Safari or Chrome to install"
      : platform === "ios"
        ? isEs
          ? "Añádela en 2 toques a tu iPhone"
          : "Easy 2-tap iPhone Home Screen"
        : platform === "android"
          ? isEs
            ? "Añádela fácil a tu móvil"
            : "Quick shortcut on your phone"
          : isEs
            ? "Compra en 1 toque desde tu escritorio"
            : "Quick desktop app shortcut";

  const guideHeading =
    platform === "ios"
      ? isEs
        ? "Añadir a tu iPhone"
        : "Add to your iPhone"
      : platform === "android"
        ? isEs
          ? "Instalar en Android"
          : "Install on Android"
        : isEs
          ? "Instalar SuperBarrio App"
          : "Install SuperBarrio App";

  const guideSubheading =
    platform === "ios"
      ? isEs
        ? "2 pasos rápidos · Sin App Store"
        : "2 quick steps · No App Store"
      : platform === "android"
        ? isEs
          ? "Acceso directo como app nativa"
          : "Works like a native app"
        : isEs
          ? "Ábrela directo sin abrir navegador"
          : "Launch directly from your desktop";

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
            className={`fixed inset-x-3.5 mx-auto max-w-md md:inset-x-auto md:mx-0 md:start-5 md:bottom-5 md:w-[348px] z-40 rounded-[20px] border border-white/90 bg-[#F8FAF7]/95 backdrop-blur-xl px-3 py-2.5 shadow-[0_12px_32px_rgba(27,40,30,0.16)] will-change-transform dark:border-gray-700 dark:bg-gray-900/95 print:hidden ${
              totalItems > 0
                ? "bottom-[calc(140px+env(safe-area-inset-bottom,0px))]"
                : "bottom-[calc(82px+env(safe-area-inset-bottom,0px))]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Image
                src="/apple-touch-icon.png"
                alt="SuperBarrio App Icon"
                width={42}
                height={42}
                className="h-10.5 w-10.5 shrink-0 rounded-[12px] shadow-[0_4px_12px_rgba(44,110,64,0.20)]"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#1B281E] dark:text-white">
                  {isEs ? "Instalar SuperBarrio" : "Install SuperBarrio"}
                </p>
                <p className="truncate text-[11px] text-[#5A6B5C] dark:text-gray-400">
                  {bannerSubtitle}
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

      {/* Platform-Smart Visual Install Guide Modal */}
      <AnimatePresence>
        {showInstallGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={guideHeading}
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
              className="relative z-10 w-full max-w-md rounded-t-[26px] sm:rounded-[26px] border border-white/85 bg-[#F8FAF7] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl will-change-transform dark:border-gray-800 dark:bg-gray-900"
            >
              {/* Header */}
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
                      {guideHeading}
                    </h3>
                    <p className="text-xs font-medium text-[#2C6E40] dark:text-emerald-400">
                      {guideSubheading}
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

              {/* In-App Browser Alert (WhatsApp / Instagram / Facebook / TikTok) */}
              {isInAppBrowser && (
                <div className="mt-3.5 rounded-[18px] border border-[#B47A1C]/30 bg-[#FFF8EB] p-3 text-xs text-[#6B460B] dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                  <div className="flex items-start gap-2.5">
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#B47A1C]" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">
                        {platform === "ios"
                          ? isEs
                            ? "Estás dentro de otra app — ábrelo en Safari"
                            : "Opened inside another app — open in Safari"
                          : isEs
                            ? "Ábrelo primero en Google Chrome"
                            : "Open in Google Chrome first"}
                      </p>
                      <p className="mt-0.5 text-[11px] opacity-90">
                        {platform === "ios"
                          ? isEs
                            ? "Toca «Abrir en Safari» o copia este enlace y pégalo en Safari."
                            : "Tap Open in Safari or copy this link and paste it in Safari."
                          : isEs
                            ? "Toca el menú ⋮ arriba y elige «Abrir en Chrome»."
                            : "Tap ⋮ at the top and choose Open in Chrome."}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Visual Platform Steps */}
              {platform === "ios" ? (
                <div className="mt-4 space-y-3">
                  {/* Step 1 Visual Card */}
                  <div className="rounded-[18px] border border-[#7E9A80]/20 bg-white p-3.5 shadow-[0_2px_10px_rgba(27,40,30,0.04)] dark:border-gray-800 dark:bg-gray-800/60">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-bold text-white">
                        1
                      </span>
                      <p className="text-xs font-semibold text-[#1B281E] dark:text-white">
                        {browser === "chrome"
                          ? isEs
                            ? "Pulsa Compartir arriba a la derecha"
                            : "Tap Share at the top right"
                          : isEs
                            ? "Pulsa Compartir abajo en la barra de Safari"
                            : "Tap Share on Safari's bottom bar"}
                      </p>
                    </div>

                    {browser === "chrome" ? (
                      <div className="mt-2.5 flex items-center justify-between rounded-[14px] border border-[#7E9A80]/20 bg-[#F2F6F2] px-3 py-2 text-[11px] dark:border-gray-700 dark:bg-gray-900">
                        <span className="truncate font-medium text-[#5A6B5C] dark:text-gray-300">
                          superbarrio.es
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2C6E40] px-2.5 py-1 font-semibold text-white shadow-sm">
                          <Share className="h-3.5 w-3.5" />
                          <span>{isEs ? "Compartir" : "Share"}</span>
                        </span>
                      </div>
                    ) : (
                      <div className="mt-2.5 flex items-center justify-between rounded-[14px] border border-[#7E9A80]/20 bg-[#F2F6F2] px-3 py-1.5 text-[#7E9A80] dark:border-gray-700 dark:bg-gray-900">
                        <ChevronLeft className="h-4 w-4 opacity-50" />
                        <ChevronRight className="h-4 w-4 opacity-50" />
                        <div className="relative flex items-center justify-center">
                          <span className="absolute -inset-1 rounded-full bg-[#2C6E40]/18 animate-ping" />
                          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#2C6E40] text-white shadow-[0_4px_12px_rgba(44,110,64,0.32)]">
                            <Share className="h-4 w-4" />
                          </span>
                        </div>
                        <BookOpen className="h-4 w-4 opacity-55" />
                        <CopyPlus className="h-4 w-4 opacity-55" />
                      </div>
                    )}
                  </div>

                  {/* Step 2 Visual Card */}
                  <div className="rounded-[18px] border border-[#7E9A80]/20 bg-white p-3.5 shadow-[0_2px_10px_rgba(27,40,30,0.04)] dark:border-gray-800 dark:bg-gray-800/60">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-bold text-white">
                        2
                      </span>
                      <p className="text-xs font-semibold text-[#1B281E] dark:text-white">
                        {isEs
                          ? "Elige «Añadir a pantalla de inicio» y toca Añadir"
                          : 'Tap "Add to Home Screen", then tap Add'}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[14px] border border-[#2C6E40]/25 bg-[#F2F6F2] px-3 py-2 dark:border-emerald-700/40 dark:bg-gray-900">
                      <div className="flex min-w-0 items-center gap-2">
                        <PlusSquare className="h-4 w-4 shrink-0 text-[#2C6E40] dark:text-emerald-400" />
                        <span className="truncate text-xs font-semibold text-[#1B281E] dark:text-white">
                          {isEs ? "Añadir a pantalla de inicio" : "Add to Home Screen"}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#2C6E40] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {isEs ? "Añadir" : "Add"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : platform === "android" ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-[18px] border border-[#7E9A80]/20 bg-white p-3.5 shadow-[0_2px_10px_rgba(27,40,30,0.04)] dark:border-gray-800 dark:bg-gray-800/60">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-bold text-white">
                        1
                      </span>
                      <p className="text-xs font-semibold text-[#1B281E] dark:text-white">
                        {isEs
                          ? "Pulsa el menú ⋮ arriba a la derecha en Chrome"
                          : "Tap the ⋮ menu at the top right in Chrome"}
                      </p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between rounded-[14px] border border-[#7E9A80]/20 bg-[#F2F6F2] px-3 py-2 text-[11px] dark:border-gray-700 dark:bg-gray-900">
                      <span className="truncate font-medium text-[#5A6B5C] dark:text-gray-300">
                        superbarrio.es
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2C6E40] text-white">
                        <MoreVertical className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-[18px] border border-[#7E9A80]/20 bg-white p-3.5 shadow-[0_2px_10px_rgba(27,40,30,0.04)] dark:border-gray-800 dark:bg-gray-800/60">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-bold text-white">
                        2
                      </span>
                      <p className="text-xs font-semibold text-[#1B281E] dark:text-white">
                        {isEs
                          ? "Elige «Instalar aplicación» o «Añadir a pantalla de inicio»"
                          : 'Choose "Install app" or "Add to Home screen"'}
                      </p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[14px] border border-[#2C6E40]/25 bg-[#F2F6F2] px-3 py-2 dark:border-emerald-700/40 dark:bg-gray-900">
                      <div className="flex min-w-0 items-center gap-2">
                        <Smartphone className="h-4 w-4 shrink-0 text-[#2C6E40] dark:text-emerald-400" />
                        <span className="truncate text-xs font-semibold text-[#1B281E] dark:text-white">
                          {isEs ? "Instalar aplicación" : "Install app"}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#2C6E40] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {isEs ? "Instalar" : "Install"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="rounded-[18px] border border-[#7E9A80]/20 bg-white p-3.5 shadow-[0_2px_10px_rgba(27,40,30,0.04)] dark:border-gray-800 dark:bg-gray-800/60">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-bold text-white">
                        1
                      </span>
                      <p className="text-xs font-semibold text-[#1B281E] dark:text-white">
                        {browser === "safari"
                          ? isEs
                            ? "En Safari (Mac): Archivo → «Añadir al Dock»"
                            : 'In Safari (Mac): File → "Add to Dock"'
                          : isEs
                            ? "Pulsa el botón Instalar a la derecha de la barra"
                            : "Click the Install icon at the right of the address bar"}
                      </p>
                    </div>
                    {browser !== "safari" && (
                      <div className="mt-2.5 flex items-center justify-between rounded-[14px] border border-[#7E9A80]/20 bg-[#F2F6F2] px-3 py-2 text-[11px] dark:border-gray-700 dark:bg-gray-900">
                        <span className="truncate font-medium text-[#5A6B5C] dark:text-gray-300">
                          superbarrio.es
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2C6E40] px-2.5 py-1 font-semibold text-white">
                          <Download className="h-3.5 w-3.5" />
                          <span>{isEs ? "Instalar" : "Install"}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions Row */}
              <div className="mt-4 flex items-center gap-2.5">
                <button
                  id="pwa-copy-link-btn"
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#7E9A80]/30 bg-white px-4 text-xs font-semibold text-[#1B281E] hover:bg-[#DCE6DC] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#2C6E40] dark:text-emerald-400" />
                      <span>{isEs ? "¡Copiado!" : "Copied!"}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#5A6B5C] dark:text-gray-400" />
                      <span>{isEs ? "Copiar enlace" : "Copy link"}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowInstallGuide(false)}
                  className="flex h-11 flex-1 items-center justify-center rounded-full bg-[#2C6E40] hover:bg-[#215431] text-sm font-semibold text-white transition-colors"
                >
                  {isEs ? "Entendido" : "Got it"}
                </button>
              </div>

              {/* Animated Safari Bottom-Bar Pointer for iPhone Safari */}
              {platform === "ios" && browser !== "chrome" && (
                <motion.div
                  animate={{ y: [0, 4, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#2C6E40] sm:hidden dark:text-emerald-400"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  <span>
                    {isEs
                      ? "Toca «Compartir» justo abajo en Safari"
                      : 'Tap "Share" right below in Safari'}
                  </span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallBanner;
