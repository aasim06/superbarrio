"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { HomeIcon, SearchIcon, StoreIcon, CartIcon } from "@/icons";
import { Package, User } from "lucide-react";
import { useLocale } from "next-intl";
import { formatPrice } from "@/utils/currency";
import { triggerHaptic } from "@/utils/haptics";

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const isEs = locale === "es";
  const { totalItems, total, setIsCartOpen } = useGroceryCart();
  const { user, setIsAuthModalOpen } = useCustomerAuth();

  type TabType = "home" | "categories" | "search" | "orders" | "account";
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
    setActiveTab("home");
    if (pathname === "/" || pathname === "") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  };

  const handleCategories = () => {
    triggerHaptic("selection");
    setActiveTab("categories");
    if (pathname !== "/" && pathname !== "") {
      router.push("/");
      setTimeout(() => {
        const el = document.getElementById("category-bar-section");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 350);
    } else {
      const el = document.getElementById("category-bar-section");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSearch = () => {
    triggerHaptic("selection");
    setActiveTab("search");
    if (pathname !== "/" && pathname !== "") {
      router.push("/");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      const searchInputs = document.querySelectorAll<HTMLInputElement>(
        'header input[type="text"]',
      );
      if (searchInputs.length > 0) {
        searchInputs[searchInputs.length - 1]?.focus();
      }
    }, 250);
  };

  const handleOrders = () => {
    triggerHaptic("selection");
    setActiveTab("orders");
    router.push("/grocery/orders");
  };

  const handleAccount = () => {
    triggerHaptic("selection");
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
        <div className="fixed bottom-[calc(62px+env(safe-area-inset-bottom,0px))] inset-x-3 z-40 md:hidden">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("medium");
              setIsCartOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-xl bg-[#009B59] hover:bg-[#007D48] px-4 py-2.5 text-white select-none"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-xs font-semibold">
                <CartIcon className="h-4 w-4" />
              </div>
              <div className="text-start">
                <p className="text-xs font-semibold leading-tight">
                  {totalItems} {totalItems === 1 ? (isEs ? "artículo" : "item") : (isEs ? "artículos" : "items")} · {formatPrice(total, locale)}
                </p>
                <p className="text-[10px] text-white/85">
                  {isEs ? "Reparto Exprés 25 Min" : "25-Min Express Delivery"}
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium">
              {isEs ? "Ver Cesta" : "View Cart"} →
            </span>
          </button>
        </div>
      )}

      <nav
        aria-label="Barra de navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E5E9ED] bg-white px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex items-center justify-between max-w-md mx-auto">
          <button
            type="button"
            onClick={handleHome}
            className={`flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] select-none ${
              activeTab === "home"
                ? "bg-[#EAF8F1] text-[#009B59] font-semibold dark:bg-emerald-950/60 dark:text-emerald-400"
                : "text-[#6B7280] font-medium dark:text-gray-400"
            }`}
          >
            <HomeIcon className="h-4.5 w-4.5 stroke-[2]" />
            <span>{isEs ? "Inicio" : "Home"}</span>
          </button>

          <button
            type="button"
            onClick={handleCategories}
            className={`flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] select-none ${
              activeTab === "categories"
                ? "bg-[#EAF8F1] text-[#009B59] font-semibold dark:bg-emerald-950/60 dark:text-emerald-400"
                : "text-[#6B7280] font-medium dark:text-gray-400"
            }`}
          >
            <StoreIcon className="h-4.5 w-4.5 stroke-[2]" />
            <span>{isEs ? "Catálogo" : "Catalog"}</span>
          </button>

          <button
            type="button"
            onClick={handleSearch}
            className={`flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] select-none ${
              activeTab === "search"
                ? "bg-[#EAF8F1] text-[#009B59] font-semibold dark:bg-emerald-950/60 dark:text-emerald-400"
                : "text-[#6B7280] font-medium dark:text-gray-400"
            }`}
          >
            <SearchIcon className="h-4.5 w-4.5 stroke-[2]" />
            <span>{isEs ? "Buscar" : "Search"}</span>
          </button>

          <button
            type="button"
            onClick={handleOrders}
            className={`flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] select-none ${
              activeTab === "orders"
                ? "bg-[#EAF8F1] text-[#009B59] font-semibold dark:bg-emerald-950/60 dark:text-emerald-400"
                : "text-[#6B7280] font-medium dark:text-gray-400"
            }`}
          >
            <Package className="h-4.5 w-4.5 stroke-[2]" />
            <span>{isEs ? "Pedidos" : "Orders"}</span>
          </button>

          <button
            type="button"
            onClick={handleAccount}
            className={`flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] select-none ${
              activeTab === "account"
                ? "bg-[#EAF8F1] text-[#009B59] font-semibold dark:bg-emerald-950/60 dark:text-emerald-400"
                : "text-[#6B7280] font-medium dark:text-gray-400"
            }`}
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "User"}
                className="h-4.5 w-4.5 rounded-full object-cover border border-[#E5E9ED]"
              />
            ) : (
              <User className="h-4.5 w-4.5 stroke-[2]" />
            )}
            <span>{isEs ? "Cuenta" : "Account"}</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default MobileBottomNav;
