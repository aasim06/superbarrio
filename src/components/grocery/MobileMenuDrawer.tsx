"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Cookie,
  HelpCircle,
  LayoutGrid,
  MapPin,
  Moon,
  Power,
  ReceiptText,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sun,
  Tag,
  UserCircle,
  X,
} from "lucide-react";
import { useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LeafIcon } from "@/icons";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useLocaleSwitch } from "@/hooks/useLocaleSwitch";
import { useVisibleCategories } from "@/hooks/useVisibleCategories";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { VALENCIA_DELIVERY_ZONES, getSpainLegalLinks } from "@/data/spainCheckoutData";
import { openCookieSettings } from "./CookieConsentBanner";
import { languages } from "@/i18n/languages";
import { triggerHaptic } from "@/utils/haptics";
import { toast } from "sonner";

export const MobileMenuDrawer: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";
  const pathname = usePathname();
  const router = useRouter();
  const { switchLocale } = useLocaleSwitch();
  const { theme, setThemeMode } = useTheme();
  const isDark = theme === "dark";

  const {
    isMenuDrawerOpen,
    setIsMenuDrawerOpen,
    totalItems,
    setIsCartOpen,
    setActiveCategory,
    setFilterOnSaleOnly,
    setSearchQuery,
    deliveryZone,
    setDeliveryZone,
  } = useGroceryCart();

  const { user, setIsAuthModalOpen, logout } = useCustomerAuth();
  const { onSaleCount } = useVisibleCategories();
  const [showZones, setShowZones] = useState(false);
  const { isStandalone, canPromptNatively, platform, triggerInstall } =
    usePWAInstall();

  useEffect(() => {
    if (!isMenuDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuDrawerOpen, setIsMenuDrawerOpen]);

  const tabIndex = isMenuDrawerOpen ? 0 : -1;

  const navigateHomeAndScroll = (targetId: string) => {
    setIsMenuDrawerOpen(false);
    if (pathname !== "/" && pathname !== "") {
      router.push("/");
      setTimeout(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 350);
    } else {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleShare = async () => {
    triggerHaptic("selection");
    setIsMenuDrawerOpen(false);
    try {
      if (navigator.share) {
        await navigator.share({
          title: "SuperBarrio Valencia",
          text: isEs
            ? "Supermercado fresco a domicilio en 25 min en Valencia"
            : "Fresh groceries delivered in 25 min in Valencia",
          url: window.location.origin,
        });
        return;
      }
      await navigator.clipboard.writeText(window.location.origin);
    } catch {
      // ignore cancellation
    }
    toast.success(isEs ? "Enlace copiado" : "Link copied");
  };

  const handleInstallApp = async () => {
    triggerHaptic("selection");
    setIsMenuDrawerOpen(false);
    await triggerInstall();
  };

  const firstName = user?.displayName?.split(" ")[0];
  const legalLinks = getSpainLegalLinks(isEs);

  return (
    <div
      className={`fixed inset-0 z-[70] overflow-hidden md:hidden print:hidden ${
        isMenuDrawerOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Dimmed Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setIsMenuDrawerOpen(false)}
        className={`fixed inset-0 bg-[#172033]/45 backdrop-blur-[2px] transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isMenuDrawerOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Left Slide-in Navigation & Quick Settings Drawer (Fronda Botanical Sheet style) */}
      <aside
        id="mobile-menu-drawer"
        aria-label={isEs ? "Menú principal" : "Main menu"}
        aria-hidden={!isMenuDrawerOpen}
        className={`fixed inset-y-0 start-0 flex w-[295px] max-w-[85vw] flex-col bg-[#ECF1EC] shadow-[10px_0_36px_rgba(27,40,30,0.16)] will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-gray-900 ${
          isMenuDrawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Greeting + Delivery Zone Card */}
        <div className="border-b border-[#7E9A80]/20 px-4 pt-4 pb-3.5 dark:border-gray-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  className="h-9 w-9 shrink-0 rounded-full object-cover border border-white/80"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-300">
                  <LeafIcon className="h-4.5 w-4.5" />
                </div>
              )}
              <p className="truncate text-base font-bold text-[#1B281E] dark:text-white">
                {user
                  ? `${isEs ? "Hola" : "Hey"}, ${firstName}`
                  : isEs
                    ? "Hola, Invitado"
                    : "Hey, Guest User"}
              </p>
            </div>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => setIsMenuDrawerOpen(false)}
              aria-label={isEs ? "Cerrar menú" : "Close menu"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-[#5A6B5C] hover:text-[#1B281E] dark:bg-gray-800 dark:hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => setShowZones((prev) => !prev)}
            className="mt-3 flex w-full items-center justify-between rounded-[16px] border border-white/85 bg-white/90 px-3 py-2 text-start text-xs font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <span className="truncate">{deliveryZone}</span>
            <span className="flex items-center gap-1 shrink-0 text-[#2C6E40]">
              <MapPin className="h-4 w-4" />
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showZones ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          <div
            className={`sb-accordion ${showZones ? "" : "pointer-events-none"}`}
            data-open={showZones}
            aria-hidden={!showZones}
          >
            <div>
              <div className="mt-1.5 space-y-1 rounded-[16px] border border-white/85 bg-white/95 p-1.5 dark:border-gray-700 dark:bg-gray-800">
                {VALENCIA_DELIVERY_ZONES.map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    tabIndex={isMenuDrawerOpen && showZones ? 0 : -1}
                    onClick={() => {
                      triggerHaptic("selection");
                      setDeliveryZone(zone);
                      setShowZones(false);
                    }}
                    className={`block w-full rounded-xl px-2.5 py-1.5 text-start text-xs transition-colors ${
                      deliveryZone === zone
                        ? "bg-[#DCE6DC] font-semibold text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "text-[#1B281E] hover:bg-[#ECF1EC] dark:text-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {zone}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          <div className="rounded-[20px] border border-white/85 bg-white/92 divide-y divide-[#7E9A80]/15 overflow-hidden dark:border-gray-800 dark:bg-gray-950/40 dark:divide-gray-800">
            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setFilterOnSaleOnly(false);
                setActiveCategory("all");
                setSearchQuery("");
                navigateHomeAndScroll("category-bar-section");
              }}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <LayoutGrid className="h-4 w-4" />
              </span>
              <span>{isEs ? "Categorías" : "Categories"}</span>
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setIsMenuDrawerOpen(false);
                setIsCartOpen(true);
              }}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <ShoppingCart className="h-4 w-4" />
              </span>
              <span className="flex-1 text-start">
                {isEs ? "Mi Cesta" : "My Cart"}
              </span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#2C6E40] px-1.5 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setIsMenuDrawerOpen(false);
                if (user) {
                  router.push("/grocery/profile");
                } else {
                  setIsAuthModalOpen(true);
                }
              }}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <UserCircle className="h-4 w-4" />
              </span>
              <span>{isEs ? "Mi Perfil" : "My Profile"}</span>
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setIsMenuDrawerOpen(false);
                router.push("/grocery/orders");
              }}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <ReceiptText className="h-4 w-4" />
              </span>
              <span>{isEs ? "Mis Pedidos" : "My Orders"}</span>
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setActiveCategory("all");
                setFilterOnSaleOnly(true);
                setSearchQuery("");
                navigateHomeAndScroll("grocery-catalog");
              }}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F5ECD9] text-[#B47A1C] dark:bg-amber-950/60 dark:text-amber-300">
                <Tag className="h-4 w-4" />
              </span>
              <span className="flex-1 text-start">
                {isEs ? "Ofertas Especiales" : "Special Offers"}
              </span>
              <span className="rounded-full bg-[#F5ECD9] px-2 py-0.5 text-[10px] font-bold text-[#B47A1C] dark:bg-amber-950/60 dark:text-amber-300">
                {onSaleCount}
              </span>
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setIsMenuDrawerOpen(false);
                window.dispatchEvent(new Event("open-ai-assistant"));
              }}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <LeafIcon className="h-4 w-4" />
              </span>
              <span className="flex-1 text-start">{isEs ? "Asistente IA" : "AI Assistant"}</span>
              <span className="rounded-full bg-[#DCE6DC] px-2 py-0.5 text-[10px] font-bold text-[#2C6E40]">
                {isEs ? "Nuevo" : "New"}
              </span>
            </button>

            <a
              href="https://wa.me/34632250561"
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={tabIndex}
              onClick={() => setIsMenuDrawerOpen(false)}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <HelpCircle className="h-4 w-4" />
              </span>
              <span>{isEs ? "Atención al Cliente" : "Customer Care"}</span>
            </a>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={handleShare}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                <Share2 className="h-4 w-4" />
              </span>
              <span>{isEs ? "Compartir" : "Share"}</span>
            </button>

            {!isStandalone && (
              <button
                type="button"
                tabIndex={tabIndex}
                onClick={handleInstallApp}
                className="flex w-full items-center gap-3 px-3.5 py-3 text-sm font-medium text-[#1B281E] hover:bg-[#F2F6F2] dark:text-gray-200 dark:hover:bg-gray-800"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/70">
                  <Smartphone className="h-4 w-4" />
                </span>
                <span className="flex-1 text-start">
                  {isEs ? "Instalar App" : "Install App"}
                </span>
                <span className="rounded-full bg-[#DCE6DC] px-2 py-0.5 text-[10px] font-bold text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-300">
                  {canPromptNatively
                    ? isEs
                      ? "1 toque"
                      : "1 tap"
                    : platform === "ios"
                      ? "iPhone"
                      : platform === "android"
                        ? "Android"
                        : "App"}
                </span>
              </button>
            )}
          </div>

          {/* Language & Dark Mode Controls inside Drawer */}
          <div className="rounded-[20px] border border-white/85 bg-white/92 p-3 space-y-3 dark:border-gray-800 dark:bg-gray-950/40">
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5A6B5C] dark:text-gray-400">
                {isEs ? "Idioma" : "Language"}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {languages.map((lang) => {
                  const Flag = lang.FlagIcon;
                  const active = locale === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      tabIndex={tabIndex}
                      onClick={() => {
                        triggerHaptic("selection");
                        switchLocale(lang.id);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-full border py-1.5 text-xs font-semibold ${
                        active
                          ? "border-[#2C6E40] bg-[#2C6E40] text-white"
                          : "border-[#7E9A80]/25 bg-[#F2F6F2] text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                      }`}
                    >
                      <span className="flex h-3.5 w-3.5 overflow-hidden rounded-full">
                        <Flag className="h-full w-full object-cover" />
                      </span>
                      <span>{lang.id.toUpperCase()}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5A6B5C] dark:text-gray-400">
                {isEs ? "Apariencia" : "Theme"}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  tabIndex={tabIndex}
                  onClick={() => {
                    triggerHaptic("selection");
                    setThemeMode("light");
                  }}
                  aria-pressed={!isDark}
                  className={`flex items-center justify-center gap-1.5 rounded-full border py-1.5 text-xs font-semibold ${
                    !isDark
                      ? "border-[#2C6E40] bg-[#2C6E40] text-white"
                      : "border-[#7E9A80]/25 bg-[#F2F6F2] text-[#5A6B5C] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>{isEs ? "Claro" : "Light"}</span>
                </button>
                <button
                  type="button"
                  tabIndex={tabIndex}
                  onClick={() => {
                    triggerHaptic("selection");
                    setThemeMode("dark");
                  }}
                  aria-pressed={isDark}
                  className={`flex items-center justify-center gap-1.5 rounded-full border py-1.5 text-xs font-semibold ${
                    isDark
                      ? "border-[#2C6E40] bg-[#2C6E40] text-white"
                      : "border-[#7E9A80]/25 bg-[#F2F6F2] text-[#5A6B5C] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>{isEs ? "Oscuro" : "Dark"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Legal & Company Links (Spain LSSI-CE / RGPD) */}
          <div className="rounded-[20px] border border-white/85 bg-white/92 p-3 dark:border-gray-800 dark:bg-gray-950/40">
            <div className="mb-1.5 flex items-center gap-1.5 px-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2C6E40] dark:text-emerald-400" />
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5A6B5C] dark:text-gray-400">
                {isEs ? "Legal y Empresa" : "Legal & Company"}
              </p>
            </div>
            <div className="divide-y divide-[#7E9A80]/15 dark:divide-gray-800">
              {legalLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={tabIndex}
                  onClick={() => {
                    triggerHaptic("selection");
                    setIsMenuDrawerOpen(false);
                  }}
                  className="flex items-center justify-between gap-2 px-1.5 py-2 text-xs font-medium text-[#1B281E] hover:text-[#2C6E40] dark:text-gray-300 dark:hover:text-emerald-400"
                >
                  <span>{item.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#7E9A80]" />
                </Link>
              ))}
            </div>
            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => {
                triggerHaptic("selection");
                setIsMenuDrawerOpen(false);
                openCookieSettings();
              }}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#7E9A80]/25 bg-[#F2F6F2] py-1.5 text-xs font-semibold text-[#2C6E40] hover:bg-[#DCE6DC] dark:border-gray-700 dark:bg-gray-900 dark:text-emerald-400"
            >
              <Cookie className="h-3.5 w-3.5" />
              <span>{isEs ? "Configurar Cookies" : "Cookie Preferences"}</span>
            </button>
            <p className="mt-2 text-center text-[10px] text-[#5A6B5C] dark:text-gray-500">
              © {new Date().getFullYear()} SuperBarrio España S.L.
            </p>
          </div>
        </nav>

        {/* Sign In / Sign Out Row */}
        <div className="border-t border-[#7E9A80]/20 p-3 dark:border-gray-800">
          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => {
              triggerHaptic("selection");
              setIsMenuDrawerOpen(false);
              if (user) {
                logout();
              } else {
                setIsAuthModalOpen(true);
              }
            }}
            className="flex w-full items-center gap-3.5 rounded-[16px] bg-white/85 px-3.5 py-2.5 text-sm font-medium text-[#1B281E] hover:bg-white dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Power className="h-4.5 w-4.5 text-[#5A6B5C] dark:text-gray-400" />
            <span>
              {user
                ? isEs
                  ? "Cerrar Sesión"
                  : "Sign Out"
                : isEs
                  ? "Iniciar Sesión"
                  : "Sign In"}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
};

export default MobileMenuDrawer;
