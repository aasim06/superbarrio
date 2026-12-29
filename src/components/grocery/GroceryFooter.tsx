"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { GROCERY_PRODUCTS, getAllProducts } from "@/data/groceryData";
import { GroceryProduct } from "@/types/grocery";
import {
  BoltIcon,
  LeafIcon,
  RefreshIcon,
  ShieldCheckIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  WhatsAppIcon,
  TimeIcon,
  CheckCircleIcon,
  TruckIcon,
} from "@/icons";
import { openCookieSettings } from "./CookieConsentBanner";
import {
  BizumLogo,
  VisaLogo,
  MastercardLogo,
  ApplePayLogo,
  PayPalLogo,
  CashBadgeIcon,
  PaymentBadge,
} from "./PaymentCardLogos";

export const GroceryFooter: React.FC = () => {
  const pathname = usePathname();
  const locale = useLocale();
  const isEs = locale === "es";
  const t = useTranslations("grocery");
  const [products, setProducts] = useState<GroceryProduct[]>(() => GROCERY_PRODUCTS);

  useEffect(() => {
    const loaded = getAllProducts();
    if (loaded !== GROCERY_PRODUCTS) {
      setProducts(loaded);
    }
    const handleUpdate = () => {
      setProducts(getAllProducts());
    };
    window.addEventListener("grocery-products-updated", handleUpdate);
    return () =>
      window.removeEventListener("grocery-products-updated", handleUpdate);
  }, []);

  const availableCategoryIds = useMemo(
    () => new Set(products.map((p) => p.category)),
    [products],
  );

  // Compact trust footer for checkout and confirmation screens
  if (pathname.includes("/checkout") || pathname.includes("/order-success")) {
    return (
      <footer className="mt-10 border-t border-[#E5E9ED] bg-white pb-20 lg:pb-0 dark:border-gray-800 dark:bg-gray-900 print:hidden">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-6 text-xs sm:text-sm font-medium text-[#172033] dark:text-gray-200">
            <span className="inline-flex items-center gap-2">
              <ShieldCheckIcon className="h-4 w-4 text-[#009B59]" />
              <span>{isEs ? "Pago 100% Seguro" : "Secure Payment"}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <TruckIcon className="h-4 w-4 text-[#009B59]" />
              <span>{isEs ? "Envío rápido" : "Fast Delivery"}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <LeafIcon className="h-4 w-4 text-[#009B59]" />
              <span>{isEs ? "Garantía de Frescura" : "Freshness Guarantee"}</span>
            </span>
          </div>
          <div className="border-t border-[#E5E9ED] py-5 text-center dark:border-gray-800">
            <p className="text-xs text-[#6B7280] dark:text-gray-400">
              © 2026, SuperBarrio España S.L. {isEs ? "Todos los derechos reservados." : "All rights reserved."}
            </p>
          </div>
        </div>
      </footer>
    );
  }

  const perks = [
    {
      icon: <LeafIcon className="h-5 w-5 text-[#009B59]" />,
      title: t("perks.fresh"),
      desc: t("perks.freshDesc"),
    },
    {
      icon: <BoltIcon className="h-5 w-5 text-[#009B59]" />,
      title: t("perks.speed"),
      desc: t("perks.speedDesc"),
    },
    {
      icon: <ShieldCheckIcon className="h-5 w-5 text-[#009B59]" />,
      title: t("perks.hygiene"),
      desc: t("perks.hygieneDesc"),
    },
    {
      icon: <RefreshIcon className="h-5 w-5 text-[#009B59]" />,
      title: t("perks.replacement"),
      desc: t("perks.replacementDesc"),
    },
  ];

  const categories = [
    { id: "fruits-vegetables", name: isEs ? "Frutas y Verduras" : "Fruits & Vegetables", href: "/?category=fruits-vegetables" },
    { id: "dairy-eggs", name: isEs ? "Lácteos y Huevos" : "Dairy & Eggs", href: "/?category=dairy-eggs" },
    { id: "bakery", name: isEs ? "Panadería y Panes" : "Bakery & Breads", href: "/?category=bakery" },
    { id: "meat-poultry", name: isEs ? "Carnes y Aves" : "Meat & Poultry", href: "/?category=meat-poultry" },
    { id: "pantry-cooking", name: isEs ? "Despensa y Especias" : "Pantry & Spices", href: "/?category=pantry-cooking" },
    { id: "beverages", name: isEs ? "Bebidas y Jugos" : "Drinks & Juices", href: "/?category=beverages" },
    { id: "snacks", name: isEs ? "Aperitivos y Snacks" : "Snacks & Munchies", href: "/?category=snacks" },
  ].filter((cat) => availableCategoryIds.has(cat.id));

  const supportLinks = [
    { name: isEs ? "¿Cómo funciona el reparto?" : "How delivery works", href: "/#grocery-catalog", external: false },
    { name: isEs ? "Horarios y Zonas de Envío" : "Delivery times & zones", href: "/grocery/terminos", external: false },
    { name: isEs ? "Garantía de Devolución" : "Refund & Freshness Policy", href: "/grocery/terminos", external: false },
    { name: isEs ? "Seguimiento de Pedido" : "Order Tracking", href: "/grocery/orders", external: false },
    { name: isEs ? "Contacto por WhatsApp" : "WhatsApp Support", href: "https://wa.me/34612345678", external: true },
  ];

  const legalLinks = [
    { name: isEs ? "Aviso Legal" : "Legal Notice", href: "/grocery/aviso-legal" },
    { name: isEs ? "Política de Privacidad (RGPD)" : "Privacy Policy (GDPR)", href: "/grocery/privacidad" },
    { name: isEs ? "Política de Cookies" : "Cookie Policy", href: "/grocery/politica-cookies" },
    { name: isEs ? "Términos y Condiciones" : "Terms & Conditions", href: "/grocery/terminos" },
  ];

  return (
    <footer className="mt-12 border-t border-[#E5E9ED] bg-white pb-32 pt-2 dark:border-gray-800 dark:bg-gray-900 md:pb-10 print:hidden">
      {/* 1. Store Perks Strip */}
      <div className="mx-auto w-full max-w-[1920px] border-b border-[#E5E9ED] px-3 py-8 sm:px-6 lg:px-8 xl:px-10 dark:border-gray-800">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
          {perks.map((p, idx) => (
            <div
              key={idx}
              className="flex flex-row items-start gap-3 rounded-xl border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/40"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF8F1] dark:bg-emerald-950/60">
                {p.icon}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-semibold text-[#172033] dark:text-white leading-snug">
                  {p.title}
                </h4>
                <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Main Multi-Column Footer Grid */}
      <div className="mx-auto w-full max-w-[1920px] border-b border-[#E5E9ED] px-3 py-10 sm:px-6 lg:px-8 xl:px-10 dark:border-gray-800">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#009B59] text-white">
                <LeafIcon className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-[#172033] dark:text-white">
                Super<span className="text-[#009B59]">Barrio</span>
              </span>
            </Link>

            <p className="text-xs text-[#6B7280] dark:text-gray-400 leading-relaxed max-w-sm">
              {isEs
                ? "Tu supermercado de barrio online en España. Frutas, verduras y alimentos frescos de la huerta a tu cocina en menos de 30 minutos."
                : "Your local online grocery store in Spain. Farm-fresh fruits, vegetables and everyday essentials delivered in under 30 minutes."}
            </p>

            <div className="space-y-2 text-xs text-[#6B7280] dark:text-gray-400">
              <div className="flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 shrink-0 text-[#009B59]" />
                <span>Calle Gran Vía, 28, 28013 Madrid, España (CIF: B-87654321)</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 shrink-0 text-[#009B59]" />
                <a href="tel:+34612345678" className="font-medium text-[#172033] hover:text-[#009B59] dark:text-gray-200">
                  +34 612 345 678
                </a>
                <span>·</span>
                <span className="text-[#009B59] font-medium">
                  {isEs ? "Lun-Dom 08:00 - 23:00" : "Mon-Sun 08:00 - 23:00"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MailIcon className="h-4 w-4 shrink-0 text-[#009B59]" />
                <a href="mailto:hola@superbarrio.es" className="hover:text-[#009B59]">
                  hola@superbarrio.es
                </a>
              </div>
            </div>
          </div>

          {/* Departments */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#172033] dark:text-white">
              {isEs ? "Categorías" : "Departments"}
            </h4>
            <ul className="space-y-2 text-xs">
              {categories.map((c, i) => (
                <li key={i}>
                  <Link
                    href={c.href}
                    className="text-[#6B7280] hover:text-[#009B59] dark:text-gray-400 dark:hover:text-emerald-400"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#172033] dark:text-white">
              {isEs ? "Atención al Cliente" : "Customer Care"}
            </h4>
            <ul className="space-y-2 text-xs">
              {supportLinks.map((s, i) => (
                <li key={i}>
                  {s.external ? (
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6B7280] hover:text-[#009B59] dark:text-gray-400 dark:hover:text-emerald-400"
                    >
                      {s.name}
                    </a>
                  ) : (
                    <Link
                      href={s.href}
                      className="text-[#6B7280] hover:text-[#009B59] dark:text-gray-400 dark:hover:text-emerald-400"
                    >
                      {s.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#172033] dark:text-white">
              {isEs ? "Legal y Empresa" : "Legal & Company"}
            </h4>
            <ul className="space-y-2 text-xs">
              {legalLinks.map((l, i) => (
                <li key={i}>
                  <Link
                    href={l.href}
                    className="text-[#6B7280] hover:text-[#009B59] dark:text-gray-400 dark:hover:text-emerald-400"
                  >
                    {l.name}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="text-xs font-medium text-[#009B59] hover:underline"
                >
                  {isEs ? "Configurar Cookies" : "Cookie Preferences"}
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Orders */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#172033] dark:text-white">
              {isEs ? "Pedidos Rápidos" : "Quick Orders"}
            </h4>
            <div className="rounded-xl border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/40">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#172033] dark:text-white">
                <TimeIcon className="h-4 w-4 shrink-0 text-[#009B59]" />
                <span>{isEs ? "Reparto Express" : "Express Delivery"}</span>
              </div>
              <p className="mt-1.5 text-xs text-[#6B7280] dark:text-gray-400 leading-snug">
                {isEs
                  ? "Entregas en 25 minutos con furgonetas refrigeradas."
                  : "25-minute deliveries in refrigerated vans."}
              </p>
              <a
                href="https://wa.me/34612345678?text=Hola%20SuperBarrio,%20quiero%20hacer%20un%20pedido%20fresco."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#009B59] hover:bg-[#007D48] px-3 text-xs font-medium text-white whitespace-nowrap"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>{isEs ? "Pedir por WhatsApp" : "Order via WhatsApp"}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Copyright & Payment Methods */}
      <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center justify-between gap-4 px-3 pt-6 text-xs sm:flex-row sm:px-6 lg:px-8 xl:px-10 md:pe-20 xl:pe-20 text-[#6B7280] dark:text-gray-400">
        <div className="text-center sm:text-start">
          <p>
            © {new Date().getFullYear()} SuperBarrio España S.L. · {isEs ? "Todos los derechos reservados." : "All rights reserved."}
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            {isEs
              ? "Inscrita en el Registro Mercantil de Madrid. IVA incluido en todos los precios mostrados."
              : "Registered in the Mercantile Registry of Madrid. VAT included in all displayed prices."}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <PaymentBadge title="Bizum España">
            <BizumLogo className="h-3.5 w-auto" />
          </PaymentBadge>
          <PaymentBadge title="Visa">
            <VisaLogo className="h-3.5 w-auto" />
          </PaymentBadge>
          <PaymentBadge title="Mastercard">
            <MastercardLogo className="h-4 w-auto" />
          </PaymentBadge>
          <PaymentBadge title="Apple Pay">
            <ApplePayLogo className="h-3.5 w-auto text-[#172033] dark:text-white" />
          </PaymentBadge>
          <PaymentBadge title="PayPal">
            <PayPalLogo className="h-3.5 w-auto" />
          </PaymentBadge>
          <PaymentBadge title="Cash on Delivery" label={isEs ? "Efectivo" : "Cash"}>
            <CashBadgeIcon className="h-3.5 w-3.5 text-[#009B59]" />
          </PaymentBadge>
          <div className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E9ED] bg-[#EAF8F1] px-2.5 text-[11px] font-medium text-[#007D48] dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircleIcon className="h-3.5 w-3.5 text-[#009B59]" />
            <span>SSL 256-Bit</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default GroceryFooter;
