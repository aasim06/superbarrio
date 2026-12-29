"use client";

import React, { useState, useRef, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import {
  User as UserIcon,
  ShoppingBag,
  LogIn,
  LogOut,
} from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

interface GroceryUserDropdownProps {
  className?: string;
  minimal?: boolean;
}

export const GroceryUserDropdown: React.FC<GroceryUserDropdownProps> = ({
  className = "",
}) => {
  const locale = useLocale();
  const isEs = locale === "es";
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, logout, setIsAuthModalOpen } = useCustomerAuth();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleDropdown = () => setIsOpen((prev) => !prev);
  const closeDropdown = () => setIsOpen(false);

  const displayName = user?.displayName || (isEs ? "Cliente Invitado" : "Guest Customer");
  const userEmail =
    user?.email || (isEs ? "Inicia sesión para ver pedidos" : "Sign in to manage orders");

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-label={isEs ? "Menú de Cuenta" : "User Profile Menu"}
        aria-expanded={isOpen}
        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center overflow-hidden rounded-full border border-[#E5E9ED] bg-white text-[#172033] hover:border-[#009B59] hover:text-[#009B59] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 cursor-pointer"
      >
        {user && user.photoURL ? (
          <img
            src={user.photoURL}
            alt={displayName}
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                displayName
              )}&background=009B59&color=fff&bold=true`;
            }}
          />
        ) : (
          <UserIcon className="h-4 w-4" />
        )}
      </button>

      {isOpen && (
        <div className="absolute end-0 mt-1.5 w-64 rounded-xl border border-[#E5E9ED] bg-white p-2 dark:border-gray-700 dark:bg-gray-900 z-50">
          <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3 dark:border-gray-800 dark:bg-gray-800/60">
            <p className="truncate text-xs font-semibold text-[#172033] dark:text-white">{displayName}</p>
            <p className="truncate text-[11px] text-[#6B7280] dark:text-gray-400">{userEmail}</p>
          </div>
          <div className="mt-1.5 space-y-0.5">
            <Link
              href="/grocery/orders"
              onClick={closeDropdown}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#172033] hover:bg-[#F8FAF9] hover:text-[#009B59] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <ShoppingBag className="h-4 w-4 text-[#009B59]" />
              <span>{isEs ? "Mis Pedidos" : "My Orders"}</span>
            </Link>
            <Link
              href="/grocery/profile"
              onClick={closeDropdown}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#172033] hover:bg-[#F8FAF9] hover:text-[#009B59] dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <UserIcon className="h-4 w-4 text-[#009B59]" />
              <span>{isEs ? "Perfil y Direcciones" : "Profile & Addresses"}</span>
            </Link>
          </div>
          <div className="my-1 border-t border-[#E5E9ED] dark:border-gray-800" />
          {user ? (
            <button
              type="button"
              onClick={() => {
                closeDropdown();
                logout();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{isEs ? "Cerrar Sesión" : "Sign Out"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                closeDropdown();
                setIsAuthModalOpen(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#009B59] hover:bg-[#EAF8F1] dark:hover:bg-emerald-950/30 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>{isEs ? "Iniciar Sesión" : "Sign In"}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default GroceryUserDropdown;
