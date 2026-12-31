"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { CartIcon } from "@/icons";
import { Home, Package, Sprout, User } from "lucide-react";
import { useLocale } from "next-intl";
import { formatPrice } from "@/utils/currency";
import { triggerHaptic } from "@/utils/haptics";

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const isEs = locale === "es";
  const {
    totalItems,
    subtotal,
    discountAmount,
    setIsCartOpen,
    setIsMenuDrawerOpen,
    setActiveCategory,
    setFilterOnSaleOnly,
    setSearchQuery,
  } = useGroceryCart();
  const basketAmount = Math.max(0, subtotal - discountAmount);
  const { user, setIsAuthModalOpen } = useCustomerAuth();

  type TabType = "home" | "categories" | "orders" | "account";
  const [activeTab, setActiveTab] = useState<TabType>("home");

  useEffect(() => {
    if (pathname.includes("/orders")) {
      setActiveTab("orders");
    } else if (pathname.includes("/profile")) {
      setActiveTab("account");
    } else if (typeof window !== "undefined" && window.scrollY < 200) {
      setActiveTab("home");
    }
  }, [pathname]);

  useEffect(() => {
    if (pathname.includes("/orders") || pathname.includes("/profile")) return;

    const handleScroll = () => {
      const catEl = document.getElementById("category-bar-section");
      if (catEl) {
        const rect = catEl.getBoundingClientRect();
        if (rect.top <= 140 && rect.bottom >= 0) {
          setActiveTab("categories");
          return;
        }
      }
      if (window.scrollY < 200) {
        setActiveTab("home");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  if (pathname.includes("/checkout") || pathname.includes("/order-success")) {
    return null;
  }

  const handleHome = () => {
    triggerHaptic("selection");
    setIsMenuDrawerOpen(false);
    setFilterOnSaleOnly(false);
    setActiveCategory("all");
    setSearchQuery("");
    setActiveTab("home");
    if (pathname === "/" || pathname === "") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  };

  const handleCategories = () => {
    triggerHaptic("selection");
    setIsMenuDrawerOpen(false);
    setFilterOnSaleOnly(false);
    setActiveCategory("all");
    setSearchQuery("");
    setActiveTab("categories");
    if (pathname !== "/" && pathname !== "") {
      router.push("/");
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleOrders = () => {
    triggerHaptic("selection");
    setIsMenuDrawerOpen(false);
    setActiveTab("orders");
    router.push("/grocery/orders");
  };

  const handleAccount = () => {
    triggerHaptic("selection");
    setIsMenuDrawerOpen(false);
    setActiveTab("account");
    if (user) {
      router.push("/grocery/profile");
    } else {
      setIsAuthModalOpen(true);
    }
  };

  return (
    <>
      {totalItems > 0 && (
        <div className="fixed bottom-[calc(78px+env(safe-area-inset-bottom,0px))] inset-x-4 mx-auto max-w-md z-40 md:hidden">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("medium");
              setIsCartOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-[20px] bg-[#2C6E40] hover:bg-[#215431] px-4 py-2.5 text-white shadow-[0_10px_28px_rgba(44,110,64,0.28)] select-none transition-colors"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xs font-semibold">
                <CartIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0 text-start">
                <p className="truncate text-xs font-semibold leading-tight">
                  {totalItems} {totalItems === 1 ? (isEs ? "artículo" : "item") : (isEs ? "artículos" : "items")} · {formatPrice(basketAmount, locale)}
                </p>
                <p className="truncate text-[10px] text-white/85">
                  {isEs ? "Subtotal cesta · Reparto 25 Min" : "Basket subtotal · 25-Min Delivery"}
                </p>
              </div>
            </div>

            <span className="shrink-0 whitespace-nowrap rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold">
              {isEs ? "Ver Cesta" : "View Cart"} →
            </span>
          </button>
        </div>
      )}

      {/* Floating Botanical Frosted Pill Dock */}
      <nav
        aria-label={isEs ? "Barra de navegación móvil" : "Mobile navigation bar"}
        className="md:hidden fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] inset-x-4 mx-auto max-w-md z-40 rounded-[28px] bg-[#F2F6F2]/92 backdrop-blur-xl sb-glow-dock px-3 py-1.5 dark:bg-gray-900/92"
      >
        <div className="flex items-center justify-around h-[46px]">
          <button
            type="button"
            onClick={handleHome}
            aria-label={isEs ? "Inicio" : "Home"}
            title={isEs ? "Inicio" : "Home"}
            className="relative flex h-11 flex-1 flex-col items-center justify-center rounded-full select-none"
          >
            <Home
              strokeWidth={activeTab === "home" ? 2.2 : 1.8}
              className={`h-[22px] w-[22px] transition-colors ${
                activeTab === "home"
                  ? "fill-[#2C6E40] text-[#2C6E40] dark:fill-emerald-400 dark:text-emerald-400"
                  : "text-[#1B281E]/75 dark:text-gray-300"
              }`}
            />
            {activeTab === "home" && (
              <span className="mt-1 h-1 w-1 rounded-full bg-[#2C6E40] dark:bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleCategories}
            aria-label={isEs ? "Categorías" : "Categories"}
            title={isEs ? "Categorías" : "Categories"}
            className="relative flex h-11 flex-1 flex-col items-center justify-center rounded-full select-none"
          >
            <Sprout
              strokeWidth={activeTab === "categories" ? 2.2 : 1.8}
              className={`h-[22px] w-[22px] transition-colors ${
                activeTab === "categories"
                  ? "fill-[#2C6E40]/20 text-[#2C6E40] dark:text-emerald-400"
                  : "text-[#1B281E]/75 dark:text-gray-300"
              }`}
            />
            {activeTab === "categories" && (
              <span className="mt-1 h-1 w-1 rounded-full bg-[#2C6E40] dark:bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleOrders}
            aria-label={isEs ? "Pedidos" : "Orders"}
            title={isEs ? "Pedidos" : "Orders"}
            className="relative flex h-11 flex-1 flex-col items-center justify-center rounded-full select-none"
          >
            <Package
              strokeWidth={activeTab === "orders" ? 2.2 : 1.8}
              className={`h-[22px] w-[22px] transition-colors ${
                activeTab === "orders"
                  ? "fill-[#2C6E40]/20 text-[#2C6E40] dark:text-emerald-400"
                  : "text-[#1B281E]/75 dark:text-gray-300"
              }`}
            />
            {activeTab === "orders" && (
              <span className="mt-1 h-1 w-1 rounded-full bg-[#2C6E40] dark:bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleAccount}
            aria-label={isEs ? "Cuenta" : "Account"}
            title={isEs ? "Cuenta" : "Account"}
            className="relative flex h-11 flex-1 flex-col items-center justify-center rounded-full select-none"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "User"}
                className={`h-6 w-6 rounded-full object-cover border-2 ${
                  activeTab === "account"
                    ? "border-[#2C6E40]"
                    : "border-white/80 dark:border-gray-700"
                }`}
              />
            ) : (
              <User
                strokeWidth={activeTab === "account" ? 2.2 : 1.8}
                className={`h-[22px] w-[22px] transition-colors ${
                  activeTab === "account"
                    ? "fill-[#2C6E40]/20 text-[#2C6E40] dark:text-emerald-400"
                    : "text-[#1B281E]/75 dark:text-gray-300"
                }`}
              />
            )}
            {activeTab === "account" && (
              <span className="mt-1 h-1 w-1 rounded-full bg-[#2C6E40] dark:bg-emerald-400" />
            )}
          </button>
        </div>
      </nav>
    </>
  );
};

export default MobileBottomNav;
