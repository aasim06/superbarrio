"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useLocale } from "next-intl";
import { LeafIcon, ShieldCheckIcon } from "@/icons";

export const NewsletterSection: React.FC = () => {
  const locale = useLocale();
  const isEs = locale === "es";
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error(
        isEs
          ? "Por favor, introduce una dirección de correo válida."
          : "Please enter a valid email address.",
      );
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(
        isEs
          ? "¡Bienvenido a SuperBarrio! Revisa tu correo para tu cupón de 10 € de bienvenida."
          : "Welcome to SuperBarrio! Check your email for your 10 € welcome voucher.",
        { duration: 4000 },
      );
      setEmail("");
    }, 500);
  };

  return (
    <section className="mt-10 sm:mt-12 w-full">
      <div className="rounded-xl border border-[#E5E9ED] bg-white p-6 sm:p-10 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF8F1] text-[#009B59] dark:bg-emerald-950/60 dark:text-emerald-400">
            <LeafIcon className="h-5 w-5" />
          </div>

          <span className="text-xs font-semibold uppercase tracking-wider text-[#009B59]">
            {isEs ? "Únete a SuperBarrio" : "Join SuperBarrio"}
          </span>

          <h3 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-[#172033] dark:text-white">
            {isEs
              ? "Consigue 10 € de Descuento en tu Primer Pedido"
              : "Get 10 € Off Your First Farm-Fresh Order"}
          </h3>

          <p className="mt-2 text-xs sm:text-sm text-[#6B7280] dark:text-gray-400 leading-relaxed max-w-md">
            {isEs
              ? "Suscríbete a nuestro boletín semanal de cosechas para recibir descuentos exclusivos y novedades del campo español."
              : "Subscribe to our weekly harvest newsletter for exclusive seasonal discounts and fresh arrivals."}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-5 flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isEs ? "Introduce tu correo electrónico..." : "Enter your email address..."}
              required
              className="h-11 flex-1 rounded-lg border border-[#E5E9ED] bg-white px-3.5 text-sm text-[#172033] placeholder-[#94A3B8] focus:border-[#009B59] focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 rounded-lg bg-[#009B59] hover:bg-[#007D48] px-5 text-sm font-medium text-white disabled:opacity-50"
            >
              {isSubmitting
                ? isEs
                  ? "Suscribiendo..."
                  : "Subscribing..."
                : isEs
                ? "¡Quiero mis 10 €!"
                : "Get My 10 €"}
            </button>
          </form>

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-gray-400">
            <ShieldCheckIcon className="h-3.5 w-3.5 text-[#009B59] shrink-0" />
            <span>
              {isEs
                ? "Cero spam. Cancela tu suscripción en cualquier momento."
                : "Zero spam. Unsubscribe anytime."}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
