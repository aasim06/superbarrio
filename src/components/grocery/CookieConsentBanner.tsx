"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { ShieldCheck, Cookie, Settings, Check, X, Lock, ExternalLink } from "lucide-react";

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
  version: string;
}

const STORAGE_KEY = "sb_cookie_consent";
const CONSENT_VERSION = "1.0";

/**
 * Dispatch an event to reopen cookie preferences from any button (e.g. footer)
 */
export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-cookie-settings"));
  }
}

export default function CookieConsentBanner() {
  const locale = useLocale();
  const isEs = locale === "es";

  const [hasLoaded, setHasLoaded] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Preference switches
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: CookiePreferences = JSON.parse(stored);
        if (parsed.version === CONSENT_VERSION) {
          setAnalyticsEnabled(!!parsed.analytics);
          setMarketingEnabled(!!parsed.marketing);
          setShowBanner(false);
        } else {
          setShowBanner(true);
        }
      } else {
        const timer = setTimeout(() => setShowBanner(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      setShowBanner(true);
    } finally {
      setHasLoaded(true);
    }

    const handleOpenModal = () => {
      setShowModal(true);
    };

    window.addEventListener("open-cookie-settings", handleOpenModal);
    return () => {
      window.removeEventListener("open-cookie-settings", handleOpenModal);
    };
  }, []);

  const saveConsent = (prefs: { analytics: boolean; marketing: boolean }) => {
    const payload: CookiePreferences = {
      necessary: true,
      analytics: prefs.analytics,
      marketing: prefs.marketing,
      timestamp: new Date().toISOString(),
      version: CONSENT_VERSION,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      const cookieVal = encodeURIComponent(JSON.stringify(payload));
      document.cookie = `sb_cookie_consent=${cookieVal}; path=/; max-age=31536000; SameSite=Lax`;
      window.dispatchEvent(new CustomEvent("sb_cookie_consent_updated"));
    } catch (e) {
      console.warn("Could not save cookie preferences", e);
    }

    setAnalyticsEnabled(prefs.analytics);
    setMarketingEnabled(prefs.marketing);
    setShowBanner(false);
    setShowModal(false);
  };

  const handleAcceptAll = () => {
    saveConsent({ analytics: true, marketing: true });
  };

  const handleRejectAll = () => {
    saveConsent({ analytics: false, marketing: false });
  };

  const handleSavePreferences = () => {
    saveConsent({ analytics: analyticsEnabled, marketing: marketingEnabled });
  };

  if (!hasLoaded) return null;

  return (
    <AnimatePresence>
      {showBanner && !showModal && (
        <motion.div
          key="cookie-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed inset-0 z-[95] bg-[#1B281E]/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      {showBanner && !showModal && (
        <div
          key="cookie-banner"
          className="fixed inset-x-0 bottom-0 z-[100] pointer-events-none flex items-end justify-center p-0 md:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label={isEs ? "Aviso de Cookies y Privacidad" : "Cookie and Privacy Notice"}
            className="pointer-events-auto cookie-banner-responsive rounded-t-xl md:rounded-xl border border-[#E5E9ED] bg-white shadow-2xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] will-change-transform dark:border-gray-800 dark:bg-gray-900 md:p-6"
          >
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Cookie className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-bold text-[#1B281E] dark:text-white truncate">
                    {isEs ? "Control de Cookies y Privacidad (RGPD / AEPD)" : "Cookie & Privacy Consent (GDPR)"}
                  </h3>
                  <span className="shrink-0 rounded bg-[#DCE6DC] px-2 py-0.5 text-[10px] font-medium text-[#215431] dark:bg-emerald-950 dark:text-emerald-300">
                    España
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#6B7280] dark:text-gray-300 line-clamp-3 sm:line-clamp-none">
                  {isEs
                    ? "En SuperBarrio usamos cookies técnicas obligatorias para la compra y el reparto seguro. Con tu permiso, también usamos cookies analíticas y de ofertas personalizadas para mejorar tu experiencia."
                    : "At SuperBarrio we use mandatory technical cookies for shopping and delivery. With your consent, we also use analytical and personalization cookies."}
                </p>
                <div className="pt-0.5 text-xs">
                  <Link
                    href="/grocery/politica-cookies"
                    className="inline-flex items-center gap-1 font-medium text-[#2C6E40] underline hover:text-[#215431]"
                  >
                    <span>{isEs ? "Política de Cookies" : "Cookie Policy"}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <span className="mx-1.5 text-[#94A3B8]">·</span>
                  <Link
                    href="/grocery/privacidad"
                    className="inline-flex items-center gap-1 font-medium text-[#2C6E40] underline hover:text-[#215431]"
                  >
                    <span>{isEs ? "Aviso RGPD" : "GDPR Notice"}</span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 pt-3 border-t border-[#E5E9ED] dark:border-gray-800 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="w-full sm:w-auto order-1 sm:order-3 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-4 text-xs font-medium text-white"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isEs ? "Aceptar todas" : "Accept all"}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5 order-2">
                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-[#E5E9ED] bg-white px-2.5 sm:px-3 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  <span className="sm:hidden">{isEs ? "Solo esenciales" : "Essential only"}</span>
                  <span className="hidden sm:inline">{isEs ? "Rechazar no esenciales" : "Reject non-essential"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="inline-flex h-10 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E9ED] bg-white px-2.5 sm:px-3 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  <Settings className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                  <span>{isEs ? "Configurar" : "Customize"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {showModal && (
        <div key="cookie-modal" className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={() => setShowModal(false)}
            className="fixed inset-0 bg-[#1B281E]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#E5E9ED] bg-white shadow-2xl p-6 will-change-transform dark:border-gray-800 dark:bg-gray-900 sm:p-7"
          >
            <div className="flex items-center justify-between border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1B281E] dark:text-white">
                    {isEs ? "Panel de Configuración de Cookies" : "Cookie Preferences Center"}
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-gray-400">
                    SuperBarrio España S.L. · RGPD &amp; LSSI-CE
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E9ED] text-[#6B7280] hover:text-[#1B281E] dark:border-gray-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#6B7280] dark:text-gray-300">
              {isEs
                ? "Puedes activar o desactivar libremente cada categoría de cookies según tus preferencias. Las cookies técnicas no se pueden desactivar ya que son imprescindibles para que puedas comprar y recibir tus pedidos."
                : "You can freely enable or disable each category of cookies according to your preferences. Technical cookies cannot be disabled as they are essential for supermarket shopping."}
            </p>

            <div className="mt-5 space-y-3">
              <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/40">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Lock className="h-4 w-4 shrink-0 text-[#2C6E40]" />
                    <h4 className="text-xs font-semibold text-[#1B281E] dark:text-white">
                      {isEs ? "1. Cookies Técnicas y Obligatorias" : "1. Strictly Necessary Cookies"}
                    </h4>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded bg-[#DCE6DC] px-2 py-0.5 text-[11px] font-medium text-[#215431] dark:bg-emerald-950 dark:text-emerald-300">
                    {isEs ? "Siempre Activas" : "Always Active"}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B7280] dark:text-gray-400">
                  {isEs
                    ? "Imprescindibles para autenticación, gestión del carrito de la compra en tiempo real, selección de idioma (€/ES) y prevención de fraude en los pagos."
                    : "Essential for authentication, real-time shopping cart management, language preference (€/ES), and checkout security."}
                </p>
              </div>

              <div className="rounded-lg border border-[#E5E9ED] p-4 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-[#1B281E] dark:text-white">
                      {isEs ? "2. Cookies de Análisis y Rendimiento" : "2. Analytical & Performance Cookies"}
                    </h4>
                    <p className="text-[11px] text-[#6B7280]">
                      {isEs ? "Medición anónima de tráfico" : "Anonymous traffic telemetry"}
                    </p>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={analyticsEnabled}
                      onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="peer h-6 w-11 rounded-full bg-[#E5E9ED] after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-[#E5E9ED] after:bg-white after:content-[''] peer-checked:bg-[#2C6E40] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700" />
                  </label>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B7280] dark:text-gray-400">
                  {isEs
                    ? "Nos ayudan a saber qué productos son los más buscados y cómo navegan los usuarios para optimizar la velocidad de la tienda online."
                    : "Help us understand which grocery items are most popular and optimize store loading speed."}
                </p>
              </div>

              <div className="rounded-lg border border-[#E5E9ED] p-4 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-[#1B281E] dark:text-white">
                      {isEs ? "3. Cookies de Personalización y Ofertas" : "3. Personalization & Marketing Cookies"}
                    </h4>
                    <p className="text-[11px] text-[#6B7280]">
                      {isEs ? "Cupones y recomendaciones locales" : "Coupons & local recommendations"}
                    </p>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={marketingEnabled}
                      onChange={(e) => setMarketingEnabled(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="peer h-6 w-11 rounded-full bg-[#E5E9ED] after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-[#E5E9ED] after:bg-white after:content-[''] peer-checked:bg-[#2C6E40] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700" />
                  </label>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B7280] dark:text-gray-400">
                  {isEs
                    ? "Permiten recordar tu franja horaria preferida de reparto, avisarte de descuentos en productos que compras a menudo y ofertas de temporada."
                    : "Allows remembering preferred delivery slots and notifying you of discounts on everyday items."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9ED] pt-4 dark:border-gray-800">
              <Link
                href="/grocery/politica-cookies"
                onClick={() => setShowModal(false)}
                className="text-xs font-medium text-[#2C6E40] underline"
              >
                {isEs ? "Ver desglose detallado de cookies" : "View detailed cookie list"}
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="h-9 rounded-lg border border-[#E5E9ED] bg-white px-4 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  {isEs ? "Guardar mi selección" : "Save selection"}
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="h-9 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-4 text-xs font-medium text-white"
                >
                  {isEs ? "Aceptar todas" : "Accept all"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
