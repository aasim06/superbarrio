"use client";

import React, { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { CustomerOrder } from "@/types/grocery";
import { getProductLocalized } from "@/data/groceryData";
import {
  WhatsAppIcon,
  CreditCardIcon,
  DollarLineIcon,
  BoltIcon,
  LeafIcon,
} from "@/icons";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/utils/currency";
import { toast } from "sonner";
import { useGroceryCart } from "@/context/GroceryCartContext";
import {
  getClientToCompanyWhatsAppUrl,
  SUPERBARRIO_WHATSAPP_NUMBER,
} from "@/utils/whatsappMessages";
import { COMPANY_INFO } from "@/config/company";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Home,
  MapPin,
  Package,
  Printer,
  RefreshCw,
  Truck,
} from "lucide-react";

export const OrderSuccessView: React.FC = () => {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("orderSuccess");
  const tCheckout = useTranslations("checkout");
  const isEs = locale === "es";

  const { addToCart } = useGroceryCart();

  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [pastOrders, setPastOrders] = useState<CustomerOrder[]>([]);
  const [activeTab, setActiveTab] = useState<"current" | "history">("current");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    let active = true;
    let currentOrderId: string | undefined;
    let allOrderIds: string[] = [];

    try {
      const urlOrderId =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("orderId")?.trim()
          : undefined;

      const storedAll = localStorage.getItem("tailgrocery_orders");
      const parsedAll: CustomerOrder[] = storedAll ? JSON.parse(storedAll) : [];
      if (Array.isArray(parsedAll)) {
        setPastOrders(parsedAll);
        allOrderIds = parsedAll.map((o) => o.orderId).filter(Boolean);
      }

      const storedLast = localStorage.getItem("tailgrocery_last_order");
      const parsedLast: CustomerOrder | null = storedLast
        ? JSON.parse(storedLast)
        : null;

      const initialOrder =
        (urlOrderId && parsedAll.find((o) => o.orderId === urlOrderId)) ||
        parsedLast ||
        null;

      if (initialOrder) {
        setOrder(initialOrder);
        currentOrderId = initialOrder.orderId;
      } else if (urlOrderId) {
        currentOrderId = urlOrderId;
      }
    } catch {
      // Ignore storage parse errors
    }

    const idsToFetch = Array.from(
      new Set([
        ...(currentOrderId ? [currentOrderId] : []),
        ...allOrderIds.slice(0, 20),
      ]),
    );

    const fetchLiveStatuses = async () => {
      if (idsToFetch.length === 0) return;
      try {
        const res = await fetch(
          `/api/orders?orderIds=${encodeURIComponent(idsToFetch.join(","))}`,
          { cache: "no-store" },
        );
        if (!res.ok) return;
        const json = await res.json();
        if (!active || !json?.success || !Array.isArray(json.data)) return;

        const serverOrders = json.data as CustomerOrder[];
        const byId = new Map<string, CustomerOrder>(
          serverOrders.map((o) => [o.orderId, o]),
        );

        if (currentOrderId && byId.has(currentOrderId)) {
          const freshCurrent = byId.get(currentOrderId)!;
          setOrder(freshCurrent);
          try {
            localStorage.setItem(
              "tailgrocery_last_order",
              JSON.stringify(freshCurrent),
            );
          } catch {
            // ignore
          }
        }

        setPastOrders((prev) => {
          const updated = prev.map((o) => byId.get(o.orderId) || o);
          try {
            localStorage.setItem("tailgrocery_orders", JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      } catch {
        // Ignore network interruption and retain local copy
      }
    };

    void fetchLiveStatuses();
    const interval = window.setInterval(() => {
      void fetchLiveStatuses();
    }, 15_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const orderStatus = order?.status || "placed";

  const activeStepIndex =
    orderStatus === "delivered"
      ? 3
      : orderStatus === "on_the_way"
        ? 2
        : orderStatus === "packing"
          ? 1
          : 0;

  const liveStatusLabel = (() => {
    switch (orderStatus) {
      case "packing":
        return isEs ? "Preparando en Almacén" : "Packing in Warehouse";
      case "on_the_way":
        return isEs ? "En Camino" : "On the Way";
      case "delivered":
        return isEs ? "Entregado" : "Delivered";
      case "placed":
      default:
        return isEs ? "Confirmado" : "Confirmed";
    }
  })();

  const timelineStages = [
    {
      idx: 0,
      title: t("step1Title"),
      desc: t("step1Desc"),
      Icon: Check,
    },
    {
      idx: 1,
      title: t("step2Title"),
      desc: t("step2Desc"),
      Icon: Package,
    },
    {
      idx: 2,
      title: t("step3Title"),
      desc: t("step3Desc"),
      Icon: Truck,
    },
    {
      idx: 3,
      title: t("step4Title"),
      desc: t("step4Desc"),
      Icon: Home,
    },
  ];

  const orderId = order?.orderId || "ES-583921";
  const items = order?.items || [];
  const subtotal = order?.subtotal || 24.5;
  const discount = order?.discount || 0;
  const deliveryFee = order?.deliveryFee ?? 0;
  const total = order?.total || 24.5;
  const address =
    order?.address ||
    `${COMPANY_INFO.streetAddress}, ${COMPANY_INFO.postalCode} ${COMPANY_INFO.city} (${COMPANY_INFO.province})`;
  const slot = order?.deliverySlot || "Entrega Express (25-35 min)";
  const customerName = order?.customerName || "Cliente SuperBarrio";
  const phone = order?.phone || COMPANY_INFO.whatsappDisplay;

  // Calculate 10% VAT included
  const vatAmount = Number((total - total / 1.1).toFixed(2));

  const getPaymentMethodDisplay = (method?: string) => {
    switch (method) {
      case "bizum":
        return {
          label: "Bizum",
          icon: <BoltIcon className="h-4 w-4 text-[#2C6E40]" />,
        };
      case "card":
        return {
          label: isEs ? "Tarjeta Bancaria (3D Secure)" : "Credit/Debit Card",
          icon: <CreditCardIcon className="h-4 w-4 text-[#2C6E40]" />,
        };
      case "paypal":
        return {
          label: "PayPal",
          icon: <span className="text-xs font-bold text-[#1B281E] dark:text-white">P</span>,
        };
      case "apple_google":
        return {
          label: "Apple Pay / Google Pay",
          icon: <span className="text-xs font-semibold text-[#1B281E] dark:text-white">Pay</span>,
        };
      case "khata":
        return {
          label: isEs ? "Crédito B2B / Mensual" : "B2B Credit Invoice",
          icon: <CheckCircle2 className="h-4 w-4 text-[#2C6E40]" />,
        };
      case "cod":
      default:
        return {
          label: isEs
            ? "Efectivo al recibir"
            : "Cash on Delivery",
          icon: <DollarLineIcon className="h-4 w-4 text-[#2C6E40]" />,
        };
    }
  };

  const paymentInfo = getPaymentMethodDisplay(order?.paymentMethod);

  const handleCopyOrderId = () => {
    navigator.clipboard.writeText(orderId);
    setHasCopied(true);
    toast.success(
      isEs
        ? `Nº de pedido #${orderId} copiado al portapapeles`
        : `Order #${orderId} copied to clipboard!`,
    );
    setTimeout(() => setHasCopied(false), 2500);
  };

  const getShareWhatsAppUrl = () => {
    if (order) {
      return getClientToCompanyWhatsAppUrl(order, SUPERBARRIO_WHATSAPP_NUMBER, locale);
    }
    const text = isEs
      ? `¡Hola! Acabo de hacer un pedido de alimentos frescos en SuperBarrio España.\n\n*Nº de Pedido:* #${orderId}\n*Total:* ${formatPrice(total, locale)}\n*Franja de entrega:* ${slot}\n*Dirección:* ${address}\n\n¿Podrían confirmarme la hora aproximada de llegada? ¡Muchas gracias!`
      : `Hi! I just placed a fresh grocery order at SuperBarrio Spain.\n\n*Order ID:* #${orderId}\n*Total:* ${formatPrice(total, locale)}\n*Delivery Slot:* ${slot}\n*Address:* ${address}\n\nCould you please update me on arrival? Thank you!`;

    return `https://wa.me/34632250561?text=${encodeURIComponent(text)}`;
  };

  const handleReorder = (pastOrder: CustomerOrder) => {
    if (!pastOrder.items || pastOrder.items.length === 0) return;
    pastOrder.items.forEach((it) => {
      addToCart(it, it.quantity);
    });
    toast.success(t("reorderedSuccess"));
    router.push("/grocery/checkout");
  };

  const checkoutSteps = [
    { number: 1, label: tCheckout("stepper.delivery") },
    { number: 2, label: tCheckout("stepper.payment") },
    { number: 3, label: tCheckout("stepper.confirmation") },
  ];

  return (
    <>
      {/* ── DEDICATED A4 PRINT RECEIPT (Visible only when printing) ── */}
      <section
        aria-label={isEs ? "Comprobante de pedido" : "Order receipt"}
        className="hidden print:block w-full bg-white text-[#1B281E]"
      >
        {/* Top Store & Receipt Metadata */}
        <div className="flex items-start justify-between border-b border-[#E5E9ED] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2C6E40] text-white">
              <LeafIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#1B281E]">
                Super<span className="text-[#2C6E40]">Barrio</span>
              </h1>
              <p className="text-[11px] text-[#6B7280]">
                {COMPANY_INFO.legalName} · CIF: {COMPANY_INFO.cif}
              </p>
              <p className="text-[11px] text-[#6B7280]">
                {COMPANY_INFO.streetAddress}, {COMPANY_INFO.postalCode} {COMPANY_INFO.city} · {COMPANY_INFO.whatsappDisplay} · {COMPANY_INFO.email}
              </p>
            </div>
          </div>

          <div className="text-end">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {isEs ? "Comprobante de Pedido" : "Order Receipt"}
            </p>
            <p className="mt-0.5 text-base font-bold text-[#1B281E]">
              #{orderId}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              {order?.createdAt
                ? new Date(order.createdAt).toLocaleString(isEs ? "es-ES" : "en-US", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : new Date().toLocaleDateString(isEs ? "es-ES" : "en-US")}
            </p>
            <span className="mt-1 inline-block rounded border border-[#2C6E40]/30 bg-[#DCE6DC] px-2 py-0.5 text-[10px] font-semibold text-[#215431]">
              {liveStatusLabel}
            </span>
          </div>
        </div>

        {/* Customer Delivery & Payment Summary Grid */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {t("deliveryAddressTitle")}
            </p>
            <p className="mt-1 text-xs font-bold text-[#1B281E]">{customerName}</p>
            <p className="mt-0.5 text-[11px] text-[#6B7280] leading-snug">{address}</p>
            <p className="mt-1 text-[11px] font-medium text-[#1B281E]">
              {phone}
              {order?.email ? ` · ${order.email}` : ""}
            </p>
            {order?.notes && (
              <p className="mt-1 text-[10px] text-[#6B7280]">
                {isEs ? "Nota:" : "Note:"} {order.notes}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {isEs ? "Pago y Entrega" : "Payment & Delivery"}
            </p>
            <p className="mt-1 text-xs font-bold text-[#1B281E]">{paymentInfo.label}</p>
            <p className="mt-0.5 text-[11px] text-[#2C6E40] font-medium">
              {isEs ? "Estado:" : "Status:"} {liveStatusLabel}
            </p>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              {slot} · 25–35 min
            </p>
            {order?.promoCode && (
              <p className="mt-1 text-[10px] font-medium text-[#215431]">
                {isEs ? "Cupón aplicado:" : "Promo applied:"} {order.promoCode}
              </p>
            )}
          </div>
        </div>

        {/* Structured Items Table */}
        <div className="mt-4 overflow-hidden rounded-lg border border-[#E5E9ED]">
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-[#E5E9ED] bg-[#F8FAF9] text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <th className="py-2 px-3 text-start w-8">#</th>
                <th className="py-2 px-3 text-start">{isEs ? "Producto" : "Product"}</th>
                <th className="py-2 px-3 text-start">{isEs ? "Formato" : "Unit"}</th>
                <th className="py-2 px-3 text-end">{isEs ? "Cant." : "Qty"}</th>
                <th className="py-2 px-3 text-end">{isEs ? "Precio" : "Price"}</th>
                <th className="py-2 px-3 text-end">{isEs ? "Total" : "Total"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9ED]">
              {items.map((item, idx) => {
                const loc = getProductLocalized(item, locale);
                return (
                  <tr key={item.id} className="break-inside-avoid">
                    <td className="py-2 px-3 text-[#6B7280]">{idx + 1}</td>
                    <td className="py-2 px-3 font-medium text-[#1B281E]">{loc.name}</td>
                    <td className="py-2 px-3 text-[#6B7280]">{loc.unit}</td>
                    <td className="py-2 px-3 text-end font-medium text-[#1B281E]">
                      {item.quantity}
                    </td>
                    <td className="py-2 px-3 text-end text-[#6B7280]">
                      {formatPrice(item.price, locale)}
                    </td>
                    <td className="py-2 px-3 text-end font-semibold text-[#1B281E]">
                      {formatPrice(item.price * item.quantity, locale)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right-Aligned Totals */}
        <div className="mt-4 flex justify-end">
          <div className="w-64 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3 space-y-1.5 text-xs text-[#6B7280]">
            <div className="flex justify-between">
              <span>{t("subtotal")}</span>
              <span className="font-medium text-[#1B281E]">
                {formatPrice(subtotal, locale)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-medium text-[#2C6E40]">
                <span>{t("discount")}</span>
                <span>-{formatPrice(discount, locale)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>{t("delivery")}</span>
              <span className="font-medium text-[#1B281E]">
                {deliveryFee === 0 ? (
                  <span className="text-[#2C6E40]">{t("free")}</span>
                ) : (
                  formatPrice(deliveryFee, locale)
                )}
              </span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>{t("vatIncluded")}</span>
              <span>{formatPrice(vatAmount, locale)}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#E5E9ED] pt-2">
              <span className="text-sm font-bold text-[#1B281E]">{t("total")}</span>
              <span className="text-base font-bold text-[#2C6E40]">
                {formatPrice(total, locale)}
              </span>
            </div>
          </div>
        </div>

        {/* Minimal Print Receipt Footer */}
        <div className="mt-6 border-t border-[#E5E9ED] pt-3 text-center text-[10px] text-[#6B7280]">
          <p>
            {isEs
              ? "Gracias por confiar en SuperBarrio España · Reparto en furgoneta refrigerada · 100% Garantía de Frescura"
              : "Thank you for shopping with SuperBarrio Spain · Temperature-controlled delivery · 100% Freshness Guarantee"}
          </p>
        </div>
      </section>

      {/* ── INTERACTIVE WEB CONFIRMATION VIEW (Hidden during Print) ── */}
      <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 md:py-8 print:hidden">
      {/* Top Return Navigation */}
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#6B7280] hover:text-[#2C6E40] dark:text-gray-400 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          <span>{tCheckout("backToStore")}</span>
        </Link>
      </div>

      {/* Horizontal 3-Step Checkout Progress Indicator (Step 3 Active/Done) */}
      <nav aria-label="Checkout progress" className="mx-auto mb-8 max-w-lg">
        <div className="relative grid grid-cols-3 items-start">
          <div
            aria-hidden="true"
            className="absolute top-4 start-[16.67%] end-[16.67%] h-[1px] bg-[#2C6E40]"
          />
          {checkoutSteps.map((step) => (
            <div key={step.number} className="relative z-10 flex flex-col items-center px-1 text-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-semibold text-white">
                <Check className="h-4 w-4 stroke-[2.5]" />
              </div>
              <span
                className={`mt-2 whitespace-nowrap text-xs leading-tight ${
                  step.number === 3
                    ? "font-semibold text-[#1B281E] dark:text-white"
                    : "font-medium text-[#2C6E40] dark:text-emerald-400"
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </nav>

      {/* Main Confirmation Card */}
      <div className="overflow-hidden rounded-xl border border-[#E5E9ED] bg-white dark:border-gray-800 dark:bg-gray-900">
        {/* Top Confirmation Header */}
        <div className="border-b border-[#E5E9ED] px-4 py-7 text-center sm:px-10 sm:py-10 dark:border-gray-800">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
            <Check className="h-7 w-7 stroke-[2.2]" />
          </div>

          <h1 className="mt-4 text-balance text-2xl sm:text-3xl font-bold tracking-tight text-[#1B281E] dark:text-white">
            {t("title")}
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-xs sm:text-sm leading-relaxed text-[#6B7280] dark:text-gray-400">
            {t("subtitle")}
          </p>

          {/* Order ID Badge */}
          <div className="mx-auto mt-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1.5 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] px-3.5 py-2 text-xs dark:border-gray-700 dark:bg-gray-800 sm:px-4">
            <span className="shrink-0 whitespace-nowrap text-[#6B7280] dark:text-gray-400">
              {t("orderNumber")}:
            </span>
            <span className="shrink-0 whitespace-nowrap text-sm font-bold text-[#1B281E] dark:text-white">
              #{orderId}
            </span>
            <button
              type="button"
              onClick={handleCopyOrderId}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[#E5E9ED] bg-white px-2.5 py-0.5 text-xs font-medium text-[#2C6E40] hover:border-[#2C6E40] dark:border-gray-600 dark:bg-gray-900"
            >
              <Copy className="h-3 w-3 shrink-0" />
              <span>{hasCopied ? t("copied") : t("copy")}</span>
            </button>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div className="border-b border-[#E5E9ED] bg-[#F8FAF9] px-3 py-2.5 dark:border-gray-800 dark:bg-gray-800/40 sm:px-10">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("current")}
              className={`h-9 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-medium sm:px-4 ${
                activeTab === "current"
                  ? "bg-[#2C6E40] text-white"
                  : "border border-[#E5E9ED] bg-white text-[#6B7280] hover:text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
              }`}
            >
              <span className="sm:hidden">{isEs ? "Pedido Actual" : "Current Order"}</span>
              <span className="hidden sm:inline">{t("tabCurrent")}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-medium sm:px-4 ${
                activeTab === "history"
                  ? "bg-[#2C6E40] text-white"
                  : "border border-[#E5E9ED] bg-white text-[#6B7280] hover:text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
              }`}
            >
              <Package className="h-3.5 w-3.5 shrink-0" />
              <span>{t("tabHistory", { count: pastOrders.length || 1 })}</span>
            </button>
          </div>
        </div>

        {/* TAB 1: CURRENT ORDER */}
        {activeTab === "current" && (
          <div className="p-5 sm:p-8 space-y-6">
            {/* Estimated Arrival Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#E5E9ED] bg-[#DCE6DC]/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2C6E40] text-white">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-wide text-[#215431] dark:text-emerald-300">
                    {t("estimatedArrival")}
                  </span>
                  <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
                    {slot}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                    {t("arrivalNotice")}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#E5E9ED] bg-white px-4 py-2 text-start sm:text-center shrink-0 dark:border-gray-700 dark:bg-gray-900">
                <span className="block text-[11px] text-[#6B7280] dark:text-gray-400">
                  {isEs ? "Tiempo estimado" : "Estimated window"}
                </span>
                <span className="text-sm font-bold text-[#2C6E40]">
                  25–35 min
                </span>
              </div>
            </div>

            {/* Order Status Stages (Live Synced with Admin Panel) */}
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-5 dark:border-gray-800 dark:bg-gray-800/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1B281E] dark:text-white">
                  {t("timelineTitle")}
                </h3>
                <span className="rounded-full bg-[#DCE6DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#215431] dark:bg-emerald-950/60 dark:text-emerald-300">
                  {liveStatusLabel}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
                {timelineStages.map(({ idx, title, desc, Icon }) => {
                  const isCompleted =
                    idx < activeStepIndex ||
                    (idx === 0 && activeStepIndex === 0) ||
                    activeStepIndex === 3;
                  const isCurrentStage =
                    idx === activeStepIndex && activeStepIndex > 0 && activeStepIndex < 3;
                  const isPending = idx > activeStepIndex;

                  return (
                    <div
                      key={title}
                      className={`flex items-start gap-3 sm:flex-col sm:gap-2 transition-opacity ${
                        isPending ? "opacity-55" : "opacity-100"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          isCompleted
                            ? "bg-[#2C6E40] text-white"
                            : isCurrentStage
                              ? "border border-[#2C6E40] bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400"
                              : "border border-[#E5E9ED] bg-white text-[#94A3B8] dark:border-gray-700 dark:bg-gray-900"
                        }`}
                      >
                        {isCompleted && idx < activeStepIndex ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Icon className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <h4
                          className={`text-xs ${
                            isCurrentStage || isCompleted
                              ? "font-semibold"
                              : "font-medium"
                          } ${
                            isCurrentStage
                              ? "text-[#2C6E40] dark:text-emerald-400"
                              : "text-[#1B281E] dark:text-white"
                          }`}
                        >
                          {title}
                        </h4>
                        <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
                          {desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items & Breakdown */}
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E9ED] pb-3 dark:border-gray-800">
                <h3 className="whitespace-nowrap text-xs sm:text-sm font-bold text-[#1B281E] dark:text-white">
                  {t("summaryTitle")} ({items.length})
                </h3>
                <span className="shrink-0 whitespace-nowrap text-[11px] sm:text-xs font-medium text-[#2C6E40]">
                  SuperBarrio España
                </span>
              </div>

              <div className="divide-y divide-[#E5E9ED] max-h-72 overflow-y-auto dark:divide-gray-800">
                {items.map((item) => {
                  const loc = getProductLocalized(item, locale);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-700">
                          <img
                            src={item.imageUrl}
                            alt={loc.name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="truncate text-sm font-medium text-[#1B281E] dark:text-white">
                            {loc.name}
                          </h5>
                          <span className="block truncate text-xs text-[#6B7280] dark:text-gray-400">
                            {item.quantity} × {formatPrice(item.price, locale)} ({loc.unit})
                          </span>
                        </div>
                      </div>

                      <span className="shrink-0 whitespace-nowrap font-semibold text-[#1B281E] dark:text-white">
                        {formatPrice(item.price * item.quantity, locale)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#E5E9ED] pt-4 text-sm text-[#6B7280] dark:border-gray-800 dark:text-gray-400">
                <div className="flex items-center justify-between gap-3">
                  <span>{t("subtotal")}</span>
                  <span className="shrink-0 whitespace-nowrap font-medium text-[#1B281E] dark:text-white">
                    {formatPrice(subtotal, locale)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between gap-3 font-medium text-[#2C6E40]">
                    <span>{t("discount")}</span>
                    <span className="shrink-0 whitespace-nowrap">-{formatPrice(discount, locale)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span>{t("delivery")}</span>
                  <span className="shrink-0 whitespace-nowrap font-medium text-[#1B281E] dark:text-white">
                    {deliveryFee === 0 ? (
                      <span className="text-[#2C6E40]">{t("free")}</span>
                    ) : (
                      formatPrice(deliveryFee, locale)
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-xs text-[#6B7280] dark:text-gray-400">
                  <span>{t("vatIncluded")}</span>
                  <span className="shrink-0 whitespace-nowrap">{formatPrice(vatAmount, locale)}</span>
                </div>

                <div className="flex items-baseline justify-between gap-3 border-t border-[#E5E9ED] pt-3 dark:border-gray-800">
                  <span className="text-base font-bold text-[#1B281E] dark:text-white">
                    {t("total")}
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-xl font-bold text-[#2C6E40] dark:text-emerald-400">
                    {formatPrice(total, locale)}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Address & Payment Method Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 text-xs dark:border-gray-800 dark:bg-gray-800/40">
                <div className="flex items-center gap-1.5 font-semibold text-[#1B281E] dark:text-white mb-2">
                  <MapPin className="h-4 w-4 text-[#2C6E40]" />
                  <span>{t("deliveryAddressTitle")}</span>
                </div>
                <p className="font-semibold text-[#1B281E] dark:text-gray-200">
                  {customerName}
                </p>
                <p className="mt-0.5 text-[#6B7280] dark:text-gray-400">
                  {address}
                </p>
                <p className="mt-1 font-medium text-[#2C6E40]">{phone}</p>
              </div>

              <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 text-xs dark:border-gray-800 dark:bg-gray-800/40">
                <div className="flex items-center gap-1.5 font-semibold text-[#1B281E] dark:text-white mb-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2C6E40]" />
                  <span>{t("paymentMethodTitle")}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  {paymentInfo.icon}
                  <span className="font-semibold text-[#1B281E] dark:text-white">
                    {paymentInfo.label}
                  </span>
                </div>
                <p className="mt-1 text-[#6B7280] dark:text-gray-400">
                  {isEs ? "Estado:" : "Status:"}{" "}
                  <span className="font-medium text-[#2C6E40]">
                    {liveStatusLabel}
                  </span>
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 border-t border-[#E5E9ED] pt-5 dark:border-gray-800">
              <Link
                href="/"
                className="inline-flex h-11 w-full sm:w-auto shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-6 text-sm font-medium text-white"
              >
                {t("continueShopping")}
              </Link>

              <a
                href={getShareWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full sm:w-auto shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E9ED] bg-white hover:border-[#2C6E40] hover:text-[#2C6E40] px-5 text-sm font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 fill-current text-[#2C6E40]" />
                <span>{t("shareWhatsApp")}</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 w-full sm:w-auto shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E9ED] bg-white hover:border-[#2C6E40] px-5 text-sm font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span>{t("printReceipt")}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: PAST ORDERS HISTORY */}
        {activeTab === "history" && (
          <div className="p-4 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
              <div>
                <h3 className="text-base font-bold text-[#1B281E] dark:text-white">
                  {isEs ? "Historial de Compras" : "Order History"}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-gray-400">
                  {isEs ? "Pedidos guardados en tu dispositivo" : "Orders saved on this browser"}
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded bg-[#DCE6DC] px-2.5 py-1 text-xs font-medium text-[#215431] dark:bg-emerald-950/60 dark:text-emerald-300">
                {pastOrders.length} {pastOrders.length === 1 ? "pedido" : "pedidos"}
              </span>
            </div>

            {pastOrders.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-[#6B7280]">{t("noOrders")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pastOrders.map((pOrder) => {
                  const isExpanded = expandedOrderId === pOrder.orderId;
                  const orderDate = new Date(pOrder.createdAt).toLocaleDateString(
                    isEs ? "es-ES" : "en-US",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  );

                  return (
                    <div
                      key={pOrder.orderId}
                      className="rounded-lg border border-[#E5E9ED] bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="shrink-0 whitespace-nowrap text-sm font-bold text-[#2C6E40]">
                              #{pOrder.orderId}
                            </span>
                            <span className="shrink-0 whitespace-nowrap rounded bg-[#DCE6DC] px-2 py-0.5 text-[11px] font-medium text-[#215431] dark:bg-emerald-950 dark:text-emerald-300">
                              {pOrder.status === "placed"
                                ? "Recibido"
                                : pOrder.status === "packing"
                                ? "En Almacén"
                                : pOrder.status === "on_the_way"
                                ? "En Reparto"
                                : "Entregado"}
                            </span>
                          </div>
                          <p className="text-xs text-[#6B7280] dark:text-gray-400">
                            {t("orderPlacedAt")} {orderDate} · {pOrder.items?.length || 0} artículos
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="shrink-0 whitespace-nowrap text-sm font-bold text-[#1B281E] dark:text-white">
                            {formatPrice(pOrder.total, locale)}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderId(
                                isExpanded ? null : pOrder.orderId,
                              )
                            }
                            className="h-9 shrink-0 whitespace-nowrap rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                          >
                            {isExpanded ? t("hideDetails") : t("viewDetails")}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleReorder(pOrder)}
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-3.5 text-xs font-medium text-white"
                          >
                            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                            <span>{t("reorder")}</span>
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 border-t border-[#E5E9ED] pt-3 dark:border-gray-800">
                          <div className="divide-y divide-[#E5E9ED] dark:divide-gray-800">
                            {pOrder.items?.map((it) => (
                              <div
                                key={it.id}
                                className="flex items-center justify-between gap-2 py-2 text-xs"
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-2">
                                  {it.imageUrl && (
                                    <img
                                      src={it.imageUrl}
                                      alt={it.name}
                                      className="h-7 w-7 shrink-0 rounded border border-[#E5E9ED] object-cover"
                                    />
                                  )}
                                  <span className="truncate font-medium text-[#1B281E] dark:text-gray-200">
                                    {it.name} ({it.unit})
                                  </span>
                                </div>
                                <span className="shrink-0 whitespace-nowrap text-[#6B7280]">
                                  {it.quantity} × {formatPrice(it.price, locale)}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-gray-400">
                            <MapPin className="h-3.5 w-3.5 text-[#2C6E40] shrink-0" />
                            <span>{pOrder.address}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </>
  );
};

export default OrderSuccessView;
