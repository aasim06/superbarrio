"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useLocale } from "next-intl";
import { X, ShoppingBag, ShieldCheck, ArrowRight, Mail, User as UserIcon } from "lucide-react";

export const CustomerAuthModal: React.FC = () => {
  const { isAuthModalOpen, dismissModal, loginWithGoogle, loginWithEmail, isLoading } =
    useCustomerAuth();
  const locale = useLocale();
  const isEs = locale === "es";

  const [mode, setMode] = useState<"main" | "manual">("main");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail(name, email);
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={dismissModal}
            className="fixed inset-0 bg-[#1B281E]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-xl sm:rounded-xl border border-[#E5E9ED] bg-white shadow-2xl text-[#1B281E] will-change-transform dark:border-gray-800 dark:bg-gray-900 dark:text-white max-h-[92vh] overflow-y-auto"
          >
        <div className="relative border-b border-[#E5E9ED] px-6 py-6 text-center dark:border-gray-800">
          <button
            type="button"
            onClick={dismissModal}
            aria-label={isEs ? "Cerrar" : "Close"}
            className="absolute top-4 end-4 flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E9ED] bg-white text-[#6B7280] hover:text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60">
            <ShoppingBag className="h-6 w-6" />
          </div>

          <h3 className="text-xl font-bold tracking-tight">
            {isEs ? "Bienvenido a SuperBarrio" : "Welcome to SuperBarrio"}
          </h3>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            {isEs
              ? "Frutas y compra fresca de barrio en tu puerta en 25 minutos"
              : "Fresh neighborhood groceries delivered to your door in 25 minutes"}
          </p>

          <div className="mt-3 inline-flex items-center rounded-md border border-[#2C6E40]/20 bg-[#DCE6DC] px-3 py-1 text-xs font-medium text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <span>
              {isEs
                ? "Usa FRESH20 y obtén 20% DTO en tu primer pedido"
                : "Use FRESH20 for 20% OFF your first order"}
            </span>
          </div>
        </div>

        <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {mode === "main" && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => loginWithGoogle()}
                disabled={isLoading}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-[#E5E9ED] bg-white px-4 text-sm font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-white cursor-pointer"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.07.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.13C3.27 21.39 7.35 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.13z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.27 2.61 1.25 6.58l4.03 3.13c.95-2.83 3.6-4.96 6.72-4.96z" />
                </svg>
                <span>{isEs ? "Continuar con Google" : "Continue with Google"}</span>
              </button>

              <div className="relative flex items-center justify-center py-1">
                <div className="w-full border-t border-[#E5E9ED] dark:border-gray-800" />
                <span className="absolute bg-white px-3 text-[11px] font-medium uppercase tracking-wider text-[#94A3B8] dark:bg-gray-900">
                  {isEs ? "o" : "or"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMode("manual")}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 cursor-pointer"
              >
                <Mail className="h-4 w-4 text-[#2C6E40]" />
                <span>{isEs ? "Acceder con tu correo electrónico" : "Enter email address manually"}</span>
              </button>
            </div>
          )}

          {mode === "manual" && (
            <form onSubmit={handleManualSubmit} className="sb-fade-slide-up space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#1B281E] dark:text-gray-300">
                  {isEs ? "Tu Nombre" : "Your Name"}
                </label>
                <div className="relative">
                  <UserIcon className="absolute start-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    placeholder={isEs ? "Ej. María García" : "e.g. Maria Garcia"}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#E5E9ED] bg-white ps-10 pe-3.5 text-sm text-[#1B281E] placeholder-[#94A3B8] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#1B281E] dark:text-gray-300">
                  {isEs ? "Correo Electrónico" : "Email Address"} <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute start-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="email"
                    required
                    placeholder="maria.garcia@email.es"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#E5E9ED] bg-white ps-10 pe-3.5 text-sm text-[#1B281E] placeholder-[#94A3B8] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setMode("main")}
                  className="h-11 w-1/3 rounded-lg border border-[#E5E9ED] bg-white text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 cursor-pointer"
                >
                  {isEs ? "Atrás" : "Back"}
                </button>
                <button
                  type="submit"
                  className="h-11 w-2/3 rounded-lg bg-[#2C6E40] hover:bg-[#215431] text-sm font-medium text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{isEs ? "Iniciar Sesión" : "Sign In"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 border-t border-[#E5E9ED] pt-3.5 text-center dark:border-gray-800">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#6B7280] dark:text-gray-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2C6E40]" />
              <span>
                {isEs
                  ? "Tus datos están 100% protegidos en SuperBarrio"
                  : "Your details are 100% secure with SuperBarrio"}
              </span>
            </div>
            <button
              type="button"
              onClick={dismissModal}
              className="mt-2.5 text-xs font-medium text-[#6B7280] underline underline-offset-4 hover:text-[#1B281E] dark:text-gray-400 dark:hover:text-white cursor-pointer"
            >
              {isEs ? "Continuar sin cuenta" : "Skip for now & browse groceries"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
      )}
    </AnimatePresence>
  );
};

export default CustomerAuthModal;
