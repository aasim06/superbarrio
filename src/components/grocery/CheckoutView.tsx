"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { SPAIN_PROVINCES } from "@/data/spainCheckoutData";
import { CustomerOrder, PaymentMethod } from "@/types/grocery";
import { KhataCustomer } from "@/types/khata";
import { getProductLocalized } from "@/data/groceryData";
import { recordKhataPurchase, getKhataCustomers } from "@/data/khataStore";
import {
  WhatsAppIcon,
  CreditCardIcon,
  DollarLineIcon,
  LeafIcon,
  CartIcon,
  EsFlagIcon,
} from "@/icons";
import {
  BizumLogo,
  VisaLogo,
  MastercardLogo,
  ApplePayLogo,
  PayPalLogo,
} from "./PaymentCardLogos";
import { useLocale, useTranslations } from "next-intl";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { formatPrice } from "@/utils/currency";
import {
  formatClientToCompanyOrderMessage,
  getClientToCompanyWhatsAppUrl,
  SUPERBARRIO_WHATSAPP_NUMBER,
} from "@/utils/whatsappMessages";
import { toast } from "sonner";
import { z } from "zod";
import CustomSelect from "../ui/dropdown/CustomSelect";
import Select from "@/components/form/Select";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";

// Zod Validation Schema for Spain Checkout Form
const spainCheckoutSchema = z.object({
  fullName: z
    .string()
    .min(3, "Por favor, introduce tu nombre y apellidos completos."),
  email: z
    .string()
    .email("Introduce una dirección de correo electrónico válida (p. ej. maria@email.es)."),
  phone: z
    .string()
    .refine(
      (val) => val.replace(/\D/g, "").length === 9,
      "El teléfono móvil debe tener exactamente 9 dígitos de España (p. ej. 612 345 678).",
    ),
  street: z
    .string()
    .min(4, "Introduce la calle, avenida o plaza y el número exterior."),
  apartment: z.string().optional(),
  postalCode: z
    .string()
    .refine(
      (val) => /^[0-9]{5}$/.test(val.trim()),
      "El código postal debe contener exactamente 5 dígitos numéricos (p. ej. 46004).",
    ),
  city: z
    .string()
    .min(2, "Introduce tu ciudad o municipio de residencia."),
  province: z
    .string()
    .min(2, "Selecciona una provincia de España."),
  notes: z.string().optional(),
});

// Clean static skeleton loader matching the 3-step minimal checkout layout
export const CheckoutSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando proceso de compra"
      className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6"
    >
      <div className="mx-auto mb-8 max-w-lg">
        <div className="h-2 w-full rounded bg-[#E5E9ED]" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E9ED] bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900">
          <div className="h-6 w-48 rounded bg-[#E5E9ED] dark:bg-gray-800" />
          <div className="mt-2 h-4 w-64 rounded bg-[#F8FAF9] dark:bg-gray-800" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-11 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
            <div className="h-11 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
            <div className="sm:col-span-2 h-11 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
            <div className="sm:col-span-2 h-11 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
            <div className="h-11 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
            <div className="h-11 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
          </div>
          <div className="mt-6 h-11 rounded-lg bg-[#E5E9ED] dark:bg-gray-800" />
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900 space-y-4">
          <div className="flex justify-between">
            <div className="h-5 w-36 rounded bg-[#E5E9ED] dark:bg-gray-800" />
            <div className="h-4 w-16 rounded bg-[#E5E9ED] dark:bg-gray-800" />
          </div>
          <div className="h-10 rounded-lg bg-[#DCE6DC] dark:bg-gray-800" />
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 rounded bg-[#E5E9ED] dark:bg-gray-800" />
                    <div className="h-3 w-20 rounded bg-[#F8FAF9] dark:bg-gray-800" />
                  </div>
                </div>
                <div className="h-4 w-14 rounded bg-[#E5E9ED] dark:bg-gray-800" />
              </div>
            ))}
          </div>
          <div className="border-t border-[#E5E9ED] pt-4 space-y-2 dark:border-gray-800">
            <div className="h-4 w-full rounded bg-[#F8FAF9] dark:bg-gray-800" />
            <div className="h-4 w-full rounded bg-[#F8FAF9] dark:bg-gray-800" />
            <div className="h-6 w-full rounded bg-[#E5E9ED] dark:bg-gray-800" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const CheckoutView: React.FC = () => {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("checkout");
  const isEs = locale === "es";
  const formRef = useRef<HTMLFormElement>(null);

  const {
    cart,
    isLoaded,
    subtotal,
    deliveryFee,
    discountAmount,
    promoCode,
    applyPromoCode,
    removePromoCode,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
    freeDeliveryThreshold,
    amountNeededForFreeDelivery,
  } = useGroceryCart();

  // 3-Step Checkout Wizard State: 1 = Delivery Address, 2 = Payment Method (Step 3 = Confirmation route)
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1);

  // Delivery Form State (Spanish Address — default Valencia launch market)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    street: "",
    apartment: "",
    postalCode: "",
    city: "Valencia",
    province: "Valencia",
    notes: "",
    saveData: true,
    createAccount: false,
  });

  const [selectedDeliverySlot, setSelectedDeliverySlot] = useState<string>("express");

  // Per-field Zod validation errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bizum");

  // B2B Khata Customers (Hotels & Clubs) State
  const [availableKhataClients, setAvailableKhataClients] = useState<KhataCustomer[]>([]);
  const [selectedKhataClientId, setSelectedKhataClientId] = useState<string>("");

  useEffect(() => {
    try {
      const list = getKhataCustomers();
      setAvailableKhataClients(list);
      if (list.length > 0) {
        setSelectedKhataClientId(list[0].id);
      }
    } catch {
      // ignore
    }
  }, []);

  const selectedKhataClient = useMemo(() => {
    return availableKhataClients.find((c) => c.id === selectedKhataClientId);
  }, [availableKhataClients, selectedKhataClientId]);

  const khataClientSelectOptions = useMemo(() => {
    return availableKhataClients.map((client) => {
      const available = Math.max(0, client.creditLimit - client.currentBalance);
      return {
        value: client.id,
        label: `${client.commercialName} (${client.contactPerson})`,
        sublabel: `Available Credit: €${available.toFixed(2)}`,
      };
    });
  }, [availableKhataClients]);

  const handleSelectKhataClient = (id: string) => {
    setSelectedKhataClientId(id);
    const client = availableKhataClients.find((c) => c.id === id);
    if (client) {
      setFormData((prev) => ({
        ...prev,
        fullName: client.commercialName,
        phone: client.phone.replace("+34", "").trim(),
        street: client.address,
        city: client.city || "Valencia",
        province: client.province || "Valencia",
        notes: `B2B Order - Chef/Contact: ${client.contactPerson}`,
      }));
    }
  };

  // Promo code in checkout
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(false);
  const { user } = useCustomerAuth();

  // Load saved address and auto-populate logged-in customer details; jump straight to express step 2 when complete
  useEffect(() => {
    let loadedAddr: Record<string, unknown> | null = null;
    try {
      const saved = localStorage.getItem("tailgrocery_saved_address");
      if (saved) {
        loadedAddr = JSON.parse(saved);
      }
    } catch {
      // Ignore
    }

    setFormData((prev) => {
      const merged = {
        ...prev,
        ...(loadedAddr || {}),
        fullName: (loadedAddr?.fullName as string) || prev.fullName || user?.displayName || "",
        email: (loadedAddr?.email as string) || prev.email || user?.email || "",
      };
      if (loadedAddr && spainCheckoutSchema.safeParse(merged).success) {
        setCheckoutStep(2);
      }
      return merged;
    });
  }, [user]);

  const handleFieldChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    const res = applyPromoCode(couponInput);
    if (res.success) {
      toast.success(res.message);
      setCouponError("");
      setCouponInput("");
    } else {
      setCouponError(res.message);
      toast.error(res.message);
    }
  };

  const handleRemoveCoupon = () => {
    removePromoCode();
    toast.info(isEs ? "Código promocional eliminado." : "Promo code removed.");
  };

  // Form Validation using Zod
  const validateWithZod = () => {
    const parseResult = spainCheckoutSchema.safeParse(formData);

    if (!parseResult.success) {
      const errorsMap: Record<string, string> = {};
      parseResult.error.issues.forEach((err) => {
        const fieldName = String(err.path[0] || "");
        if (fieldName && !errorsMap[fieldName]) {
          errorsMap[fieldName] = err.message;
        }
      });
      setFormErrors(errorsMap);

      const firstError = Object.values(errorsMap)[0];
      if (firstError) {
        toast.error(firstError);
      }
      return false;
    }

    setFormErrors({});
    return true;
  };

  const persistSavedAddressIfOpted = () => {
    if (!formData.saveData) return;
    try {
      localStorage.setItem(
        "tailgrocery_saved_address",
        JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          street: formData.street,
          apartment: formData.apartment,
          postalCode: formData.postalCode,
          city: formData.city,
          province: formData.province,
        }),
      );
    } catch {
      // Ignore
    }
  };

  const handleContinueToPayment = () => {
    if (!validateWithZod()) return;
    persistSavedAddressIfOpted();
    setCheckoutStep(2);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const submitOrder = async () => {
    if (!validateWithZod()) {
      setCheckoutStep(1);
      return;
    }

    if (cart.length === 0) {
      toast.error(isEs ? "Tu cesta está vacía." : "Your basket is empty.");
      return;
    }

    setIsSubmitting(true);
    persistSavedAddressIfOpted();

    const slotLabelMap: Record<string, string> = isEs
      ? {
          express: "Ahora (25 min · Express)",
          afternoon: "Hoy (17:00 - 19:00)",
          evening: "Hoy (20:00 - 22:00)",
          tomorrow: "Mañana (10:00 - 13:00)",
        }
      : {
          express: "Now (25 min · Express)",
          afternoon: "Today (17:00 - 19:00)",
          evening: "Today (20:00 - 22:00)",
          tomorrow: "Tomorrow (10:00 - 13:00)",
        };

    const chosenSlotLabel = slotLabelMap[selectedDeliverySlot] || slotLabelMap.express;

    const fullStreetAddress = `${formData.street}${
      formData.apartment ? `, ${formData.apartment}` : ""
    }, ${formData.postalCode} ${formData.city} (${formData.province})`;

    let createdOrderId = `ES-${Math.floor(100000 + Math.random() * 900000)}`;
    let serverTotal = total;
    let serverSubtotal = subtotal;
    let serverFee = deliveryFee;

    // Server-side verification & persistence
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.fullName,
          email: formData.email || user?.email || undefined,
          customerUid: user?.uid || undefined,
          phone: `+34 ${formData.phone}`,
          address: fullStreetAddress,
          streetAddress: formData.street,
          apartment: formData.apartment || "",
          postalCode: formData.postalCode,
          city: formData.city,
          province: formData.province,
          notes: formData.notes || "",
          deliverySlot: chosenSlotLabel,
          paymentMethod:
            paymentMethod === "khata" || paymentMethod === "bizum"
              ? "bizum"
              : paymentMethod === "cod"
              ? "cash"
              : "card",
          items: cart.map((it) => ({ id: it.id, quantity: it.quantity })),
          couponCode: promoCode || undefined,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        createdOrderId = resData.data.orderId;
        serverTotal = resData.data.total;
        serverSubtotal = resData.data.subtotal;
        serverFee = resData.data.deliveryFee;
      }
    } catch (err) {
      console.warn("Server order endpoint fallback:", err);
    }

    const newOrder: CustomerOrder = {
      orderId: createdOrderId,
      customerName: formData.fullName || user?.displayName || "Customer",
      email: formData.email || user?.email || "",
      customerUid: user?.uid,
      phone: `+34 ${formData.phone}`,
      address: fullStreetAddress,
      streetAddress: formData.street,
      apartment: formData.apartment,
      postalCode: formData.postalCode,
      city: formData.city,
      province: formData.province,
      notes: formData.notes,
      deliverySlot: chosenSlotLabel,
      paymentMethod,
      items: cart,
      subtotal: serverSubtotal,
      discount: discountAmount,
      promoCode: promoCode || undefined,
      deliveryFee: serverFee,
      total: serverTotal,
      status: "placed",
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = localStorage.getItem("tailgrocery_orders");
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(newOrder);
      localStorage.setItem("tailgrocery_orders", JSON.stringify(list));
      localStorage.setItem("tailgrocery_last_order", JSON.stringify(newOrder));

      if (user) {
        try {
          const earned = Math.max(50, Math.round(serverTotal * 10));
          const storedCust = localStorage.getItem("superbarrio_customer_user");
          if (storedCust) {
            const parsed = JSON.parse(storedCust);
            parsed.points = (parsed.points || 250) + earned;
            localStorage.setItem("superbarrio_customer_user", JSON.stringify(parsed));
          }
        } catch {
          // ignore
        }
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("grocery-orders-updated"));
      }
    } catch {
      // Ignore
    }

    // If customer selected Monthly Khata, record directly into their ledger
    if (paymentMethod === "khata") {
      try {
        const client =
          selectedKhataClient ||
          availableKhataClients.find(
            (c) =>
              c.phone.replace(/\D/g, "").includes(formData.phone.replace(/\D/g, "")) ||
              (c.name || c.commercialName || "").toLowerCase().includes(formData.fullName.toLowerCase()),
          ) ||
          availableKhataClients[0];

        if (client) {
          const breakdown = cart.map((it) => ({
            id: it.id,
            name: it.nameEn || it.name,
            quantity: it.quantity,
            unit: it.unitEn || it.unit,
            price: it.price,
            total: Number((it.price * it.quantity).toFixed(2)),
          }));
          recordKhataPurchase(
            client.id,
            breakdown,
            total,
            `Online B2B Order #${newOrder.orderId}`,
            newOrder.orderId,
            `Delivery to ${client.address} (Chef/Contact: ${client.contactPerson})`,
          );
        }
      } catch (err) {
        console.warn("Khata recording error:", err);
      }
    }

    const clientOrderMsg = formatClientToCompanyOrderMessage(newOrder, locale);
    const clientWhatsAppUrl = getClientToCompanyWhatsAppUrl(newOrder, SUPERBARRIO_WHATSAPP_NUMBER, locale);
    try {
      localStorage.setItem("tailgrocery_last_order_msg", clientOrderMsg);
      localStorage.setItem("tailgrocery_last_order_wa_url", clientWhatsAppUrl);
    } catch {
      // ignore
    }

    try {
      if (typeof window !== "undefined") {
        window.open(clientWhatsAppUrl, "_blank");
      }
    } catch {
      // ignore popup blocker
    }

    setIsSuccess(true);
    clearCart();
    router.push(`/grocery/order-success?orderId=${newOrder.orderId}`);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkoutStep === 1) {
      handleContinueToPayment();
      return;
    }
    await submitOrder();
  };

  const getWhatsAppOrderUrl = () => {
    const slotLabelMap: Record<string, string> = isEs
      ? {
          express: "Ahora (25 min · Express)",
          afternoon: "Hoy (17:00 - 19:00)",
          evening: "Hoy (20:00 - 22:00)",
          tomorrow: "Mañana (10:00 - 13:00)",
        }
      : {
          express: "Now (25 min · Express)",
          afternoon: "Today (17:00 - 19:00)",
          evening: "Today (20:00 - 22:00)",
          tomorrow: "Tomorrow (10:00 - 13:00)",
        };

    const dummyOrder: CustomerOrder = {
      orderId: `ES-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: formData.fullName || user?.displayName || "Cliente",
      phone: formData.phone ? `+34 ${formData.phone}` : "+34 632 250 561",
      address: `${formData.street || ""}${formData.apartment ? `, ${formData.apartment}` : ""}, ${formData.postalCode || ""} ${formData.city || ""} (${formData.province || ""})`.trim() || "España",
      city: formData.city || "Valencia",
      notes: formData.notes,
      deliverySlot: slotLabelMap[selectedDeliverySlot] || slotLabelMap.express,
      paymentMethod,
      items: cart,
      subtotal,
      discount: discountAmount,
      promoCode: promoCode || undefined,
      deliveryFee,
      total,
      status: "placed",
      createdAt: new Date().toISOString(),
    };
    return getClientToCompanyWhatsAppUrl(dummyOrder, SUPERBARRIO_WHATSAPP_NUMBER, locale);
  };

  if (!isLoaded) {
    return <CheckoutSkeleton />;
  }

  // Clean Empty Cart State (zero shadows, zero animations, zero decorative clutter)
  if (cart.length === 0 && !isSubmitting && !isSuccess) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#E5E9ED] bg-white p-8 sm:p-10 text-center dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-xl sm:text-2xl font-bold text-[#1B281E] dark:text-white">
            {t("emptyTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#6B7280] dark:text-gray-400">
            {t("emptySubtitle")}
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-6 text-sm font-medium text-white"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{t("startShopping")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate 10% food VAT (IVA) included in Spain
  const vatAmount = Number((total - total / 1.1).toFixed(2));
  const totalProductUnits = cart.reduce((acc, item) => acc + item.quantity, 0);

  const inputBaseClass =
    "mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#1B281E] placeholder-[#94A3B8] focus:outline-none dark:bg-gray-900 dark:text-white dark:placeholder-gray-500";

  const getFieldClass = (hasError: boolean) =>
    `${inputBaseClass} ${
      hasError
        ? "border-[#DC2626] focus:border-[#DC2626] dark:border-red-500"
        : "border-[#E5E9ED] focus:border-[#2C6E40] dark:border-gray-700 dark:focus:border-emerald-500"
    }`;

  const steps = [
    { number: 1, label: t("stepper.delivery") },
    { number: 2, label: t("stepper.payment") },
    { number: 3, label: t("stepper.confirmation") },
  ];

  // Shared Order Summary Content for Mobile Accordion & Desktop Sidebar
  const renderOrderSummaryContent = () => (
    <>
      {/* Free Delivery Status Notice */}
      <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#2C6E40]/20 bg-[#DCE6DC] px-3.5 py-2.5 text-xs font-medium text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
        <Tag className="h-4 w-4 shrink-0 text-[#2C6E40]" />
        <span>
          {amountNeededForFreeDelivery === 0
            ? t("summary.freeDeliveryGoal")
            : t("summary.freeDeliveryLeft", {
                amount: formatPrice(amountNeededForFreeDelivery, locale),
              })}
        </span>
      </div>

      {/* Product Items */}
      <div
        className={`mt-4 divide-y divide-[#E5E9ED] dark:divide-gray-800 ${
          cart.length > 5 ? "max-h-[320px] overflow-y-auto pe-1" : ""
        }`}
      >
        {cart.map((item) => {
          const loc = getProductLocalized(item, locale);
          return (
            <div key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-700 dark:bg-gray-800">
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
                  <p className="text-xs text-[#6B7280] dark:text-gray-400">
                    {loc.unit} · {formatPrice(item.price, locale)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap text-sm font-semibold text-[#1B281E] dark:text-white">
                    {formatPrice(item.price * item.quantity, locale)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Eliminar ${loc.name} de la cesta`}
                    className="text-[#94A3B8] hover:text-[#DC2626]"
                    title={isEs ? "Eliminar artículo" : "Remove item"}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="inline-flex h-7 items-center rounded-md border border-[#E5E9ED] bg-white dark:border-gray-700 dark:bg-gray-800">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    aria-label={`Disminuir cantidad de ${loc.name}`}
                    className="flex h-full w-6 items-center justify-center text-xs font-medium text-[#6B7280] hover:text-[#2C6E40] dark:text-gray-300"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-xs font-semibold text-[#1B281E] dark:text-white">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    aria-label={`Aumentar cantidad de ${loc.name}`}
                    className="flex h-full w-6 items-center justify-center text-xs font-medium text-[#6B7280] hover:text-[#2C6E40] dark:text-gray-300"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Promo Code Input */}
      <div className="mt-4 border-t border-[#E5E9ED] pt-4 dark:border-gray-800">
        {discountAmount > 0 ? (
          <div className="flex items-center justify-between rounded-lg border border-[#2C6E40]/30 bg-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span>{promoCode} (20% OFF)</span>
            <button
              type="button"
              onClick={handleRemoveCoupon}
              className="font-medium text-[#DC2626] hover:underline"
            >
              {isEs ? "Eliminar" : "Remove"}
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <label htmlFor="checkout-coupon" className="sr-only">
                {t("summary.promoPlaceholder")}
              </label>
              <input
                id="checkout-coupon"
                name="coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyCoupon(e);
                  }
                }}
                placeholder={t("summary.promoPlaceholder")}
                className="h-10 flex-1 rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs uppercase tracking-wide text-[#1B281E] placeholder-[#94A3B8] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="h-10 rounded-lg border border-[#E5E9ED] bg-white px-4 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              >
                {t("summary.apply")}
              </button>
            </div>
            {couponError && (
              <p className="text-xs font-medium text-[#DC2626]">{couponError}</p>
            )}
          </div>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="mt-4 space-y-2.5 border-t border-[#E5E9ED] pt-4 text-sm text-[#6B7280] dark:border-gray-800 dark:text-gray-400">
        <div className="flex items-center justify-between gap-3">
          <span>{t("summary.subtotal")}</span>
          <span className="shrink-0 whitespace-nowrap font-medium text-[#1B281E] dark:text-white">
            {formatPrice(subtotal, locale)}
          </span>
        </div>

        {discountAmount > 0 && (
          <div className="flex items-center justify-between gap-3 font-medium text-[#2C6E40]">
            <span>{t("summary.discount")} (20%)</span>
            <span className="shrink-0 whitespace-nowrap">-{formatPrice(discountAmount, locale)}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span>{t("summary.delivery")}</span>
          <span className="shrink-0 whitespace-nowrap font-medium text-[#1B281E] dark:text-white">
            {deliveryFee === 0 ? (
              <span className="text-[#2C6E40]">{t("summary.free")}</span>
            ) : (
              formatPrice(deliveryFee, locale)
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs text-[#6B7280] dark:text-gray-400">
          <span>{t("summary.vatIncluded")}</span>
          <span className="shrink-0 whitespace-nowrap">{formatPrice(vatAmount, locale)}</span>
        </div>

        <div className="flex items-baseline justify-between gap-3 border-t border-[#E5E9ED] pt-4 dark:border-gray-800">
          <span className="text-base font-bold text-[#1B281E] dark:text-white">
            {t("summary.total")}
          </span>
          <span className="shrink-0 whitespace-nowrap text-2xl font-bold text-[#2C6E40] dark:text-emerald-400">
            {formatPrice(total, locale)}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 md:py-8 pb-24 lg:pb-12">
      {/* Top Return Navigation */}
      <div className="mb-4 flex items-center justify-between gap-2 print:hidden">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-medium text-[#6B7280] hover:text-[#2C6E40] dark:text-gray-400 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
          <span>{t("backToStore")}</span>
        </Link>
        {checkoutStep === 2 && (
          <span className="shrink-0 whitespace-nowrap text-[11px] sm:text-xs font-medium text-[#6B7280] dark:text-gray-400">
            {isEs ? `Envío gratis desde ${freeDeliveryThreshold}\u00A0€` : `Free delivery from €${freeDeliveryThreshold}`}
          </span>
        )}
      </div>

      {/* Horizontal 3-Step Checkout Progress Indicator */}
      <nav aria-label="Checkout progress" className="mx-auto mb-8 max-w-lg print:hidden">
        <div className="relative grid grid-cols-3 items-start">
          {/* Background horizontal connector */}
          <div
            aria-hidden="true"
            className="absolute top-4 start-[16.67%] end-[16.67%] h-[1px] bg-[#E5E9ED] dark:bg-gray-700"
          />
          {/* Active horizontal connector */}
          <div
            aria-hidden="true"
            className="absolute top-4 start-[16.67%] h-[1px] bg-[#2C6E40]"
            style={{
              width: checkoutStep === 1 ? "0%" : "33.333%",
            }}
          />

          {steps.map((step) => {
            const isCompleted = step.number < checkoutStep;
            const isActive = step.number === checkoutStep;
            const canClick = step.number === 1 && checkoutStep === 2;

            const circleContent = isCompleted ? (
              <Check className="h-4 w-4 stroke-[2.5]" />
            ) : (
              step.number
            );

            return (
              <div key={step.number} className="relative z-10 flex flex-col items-center px-1 text-center">
                {canClick ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2C6E40] text-xs font-semibold text-white cursor-pointer"
                    aria-label={step.label}
                  >
                    {circleContent}
                  </button>
                ) : (
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                      isCompleted || isActive
                        ? "bg-[#2C6E40] text-white"
                        : "border border-[#E5E9ED] bg-white text-[#94A3B8] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-500"
                    }`}
                  >
                    {circleContent}
                  </div>
                )}

                <span
                  className={`mt-2 whitespace-nowrap text-xs leading-tight ${
                    isActive
                      ? "font-semibold text-[#1B281E] dark:text-white"
                      : isCompleted
                      ? "font-medium text-[#2C6E40] dark:text-emerald-400"
                      : "font-normal text-[#94A3B8] dark:text-gray-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Mobile Collapsible Order Summary */}
      <div className="mb-6 lg:hidden">
        <div className="rounded-xl border border-[#E5E9ED] bg-white dark:border-gray-800 dark:bg-gray-900">
          <button
            type="button"
            onClick={() => setIsMobileSummaryOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-sm font-medium text-[#1B281E] dark:text-white"
            aria-expanded={isMobileSummaryOpen}
          >
            <div className="flex min-w-0 items-center gap-2">
              <CartIcon className="h-4 w-4 shrink-0 text-[#2C6E40]" />
              <span className="truncate">
                {t("summary.title")} ({totalProductUnits})
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="whitespace-nowrap font-bold text-[#2C6E40]">
                {formatPrice(total, locale)}
              </span>
              {isMobileSummaryOpen ? (
                <ChevronUp className="h-4 w-4 text-[#6B7280]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#6B7280]" />
              )}
            </div>
          </button>

          {isMobileSummaryOpen && (
            <div className="border-t border-[#E5E9ED] px-4 pb-4 dark:border-gray-800">
              {renderOrderSummaryContent()}
            </div>
          )}
        </div>
      </div>

      {/* Main Two-Column Desktop Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Active Checkout Step */}
        <div className="lg:col-span-7">
          <form ref={formRef} onSubmit={handleSubmitOrder} noValidate>
            {checkoutStep === 1 && (
              <div className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-8 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-start gap-3 pb-5 border-b border-[#E5E9ED] dark:border-gray-800">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <Home className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1B281E] dark:text-white">
                      {t("deliverySection.title")}
                    </h1>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#6B7280] dark:text-gray-400">
                      {t("deliverySection.subtitle")}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="checkout-fullName"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.fullName")}
                    </label>
                    <input
                      id="checkout-fullName"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      aria-required="true"
                      aria-invalid={!!formErrors.fullName}
                      value={formData.fullName}
                      onChange={(e) => handleFieldChange("fullName", e.target.value)}
                      placeholder={t("deliverySection.fullNamePlaceholder")}
                      className={getFieldClass(!!formErrors.fullName)}
                    />
                    {formErrors.fullName && (
                      <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.email")}
                    </label>
                    <input
                      id="checkout-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      aria-required="true"
                      aria-invalid={!!formErrors.email}
                      value={formData.email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      placeholder={t("deliverySection.emailPlaceholder")}
                      className={getFieldClass(!!formErrors.email)}
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                        {formErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Mobile Number (+34 Spain) */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.phone")}
                    </label>
                    <div
                      className={`mt-1.5 flex h-11 w-full items-center overflow-hidden rounded-lg border bg-white dark:bg-gray-900 ${
                        formErrors.phone
                          ? "border-[#DC2626] dark:border-red-500"
                          : "border-[#E5E9ED] focus-within:border-[#2C6E40] dark:border-gray-700"
                      }`}
                    >
                      <span className="flex h-full shrink-0 items-center gap-1.5 border-e border-[#E5E9ED] px-3 text-xs font-medium text-[#1B281E] dark:border-gray-700 dark:text-gray-200">
                        <EsFlagIcon className="h-3.5 w-4.5 rounded-[2px] object-cover" />
                        <span>+34</span>
                      </span>
                      <input
                        id="checkout-phone"
                        name="tel"
                        type="tel"
                        required
                        autoComplete="tel"
                        aria-required="true"
                        aria-invalid={!!formErrors.phone}
                        value={formData.phone}
                        onChange={(e) =>
                          handleFieldChange(
                            "phone",
                            e.target.value.replace(/[^0-9\s]/g, ""),
                          )
                        }
                        placeholder={t("deliverySection.phonePlaceholder")}
                        className="h-full w-full bg-transparent px-3.5 text-sm text-[#1B281E] placeholder-[#94A3B8] focus:outline-none dark:text-white dark:placeholder-gray-500"
                      />
                    </div>
                    {formErrors.phone ? (
                      <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                        {formErrors.phone}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
                        {t("deliverySection.phoneHelp")}
                      </p>
                    )}
                  </div>

                  {/* Street Address */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.street")}
                    </label>
                    <input
                      id="checkout-street"
                      name="street-address"
                      type="text"
                      required
                      autoComplete="street-address"
                      aria-required="true"
                      aria-invalid={!!formErrors.street}
                      value={formData.street}
                      onChange={(e) => handleFieldChange("street", e.target.value)}
                      placeholder={t("deliverySection.streetPlaceholder")}
                      className={getFieldClass(!!formErrors.street)}
                    />
                    {formErrors.street && (
                      <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                        {formErrors.street}
                      </p>
                    )}
                  </div>

                  {/* Floor / Apartment (Optional) */}
                  <div>
                    <label
                      htmlFor="checkout-apartment"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.apartment")}
                    </label>
                    <input
                      id="checkout-apartment"
                      type="text"
                      value={formData.apartment}
                      onChange={(e) => handleFieldChange("apartment", e.target.value)}
                      placeholder={t("deliverySection.apartmentPlaceholder")}
                      className={getFieldClass(false)}
                    />
                  </div>

                  {/* Postal Code */}
                  <div>
                    <label
                      htmlFor="checkout-postalCode"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.postalCode")}
                    </label>
                    <input
                      id="checkout-postalCode"
                      name="postal-code"
                      type="text"
                      maxLength={5}
                      required
                      autoComplete="postal-code"
                      aria-required="true"
                      aria-invalid={!!formErrors.postalCode}
                      value={formData.postalCode}
                      onChange={(e) =>
                        handleFieldChange(
                          "postalCode",
                          e.target.value.replace(/\D/g, "").slice(0, 5),
                        )
                      }
                      placeholder={t("deliverySection.postalCodePlaceholder")}
                      className={getFieldClass(!!formErrors.postalCode)}
                    />
                    {formErrors.postalCode && (
                      <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                        {formErrors.postalCode}
                      </p>
                    )}
                    {/* Quick 1-Tap Valencia CP Chips for Mobile */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-[#6B7280] dark:text-gray-400">
                        Valencia CP:
                      </span>
                      {["46001", "46004", "46005", "46010", "46022"].map((cp) => (
                        <button
                          key={cp}
                          type="button"
                          onClick={() => {
                            handleFieldChange("postalCode", cp);
                            handleFieldChange("city", "Valencia");
                            handleFieldChange("province", "Valencia");
                          }}
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            formData.postalCode === cp
                              ? "border-[#2C6E40] bg-[#DCE6DC] text-[#215431] dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "border-[#E5E9ED] bg-[#F8FAF9] text-[#475569] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                          }`}
                        >
                          {cp}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* City */}
                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.city")}
                    </label>
                    <input
                      id="checkout-city"
                      name="city"
                      type="text"
                      required
                      autoComplete="address-level2"
                      aria-required="true"
                      aria-invalid={!!formErrors.city}
                      value={formData.city}
                      onChange={(e) => handleFieldChange("city", e.target.value)}
                      placeholder={t("deliverySection.cityPlaceholder")}
                      className={getFieldClass(!!formErrors.city)}
                    />
                    {formErrors.city && (
                      <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                        {formErrors.city}
                      </p>
                    )}
                  </div>

                  {/* Province */}
                  <div>
                    <label
                      htmlFor="checkout-province"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.province")}
                    </label>
                    <div className="mt-1.5">
                      <CustomSelect
                        minimal
                        options={SPAIN_PROVINCES.map((prov) => ({
                          value: prov,
                          label: prov,
                        }))}
                        value={formData.province}
                        onChange={(val) => handleFieldChange("province", val)}
                      />
                    </div>
                  </div>

                  {/* Delivery Instructions (Optional) */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-medium text-[#1B281E] dark:text-gray-200"
                    >
                      {t("deliverySection.instructions")}
                    </label>
                    <input
                      id="checkout-notes"
                      type="text"
                      value={formData.notes}
                      onChange={(e) => handleFieldChange("notes", e.target.value)}
                      placeholder={t("deliverySection.instructionsPlaceholder")}
                      className={getFieldClass(false)}
                    />
                  </div>

                  {/* Optional Address / Account Checkboxes */}
                  <div className="sm:col-span-2 space-y-2 border-t border-[#E5E9ED] pt-3 dark:border-gray-800">
                    <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#6B7280] dark:text-gray-400 select-none">
                      <input
                        type="checkbox"
                        checked={formData.saveData}
                        onChange={(e) => handleFieldChange("saveData", e.target.checked)}
                        className="h-4 w-4 rounded border-[#E5E9ED] accent-[#2C6E40]"
                      />
                      <span>{t("deliverySection.saveData")}</span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#6B7280] dark:text-gray-400 select-none">
                      <input
                        type="checkbox"
                        checked={formData.createAccount}
                        onChange={(e) => handleFieldChange("createAccount", e.target.checked)}
                        className="h-4 w-4 rounded border-[#E5E9ED] accent-[#2C6E40]"
                      />
                      <span>{t("deliverySection.createAccount")}</span>
                    </label>
                  </div>
                </div>

                {/* Step 1 Primary CTA & WhatsApp Secondary Button */}
                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-5 text-sm font-medium text-white"
                  >
                    <span>{t("summary.continueToPayment")}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </button>

                  <a
                    href={getWhatsAppOrderUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E9ED] bg-white hover:border-[#2C6E40] hover:text-[#2C6E40] px-4 text-sm font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                  >
                    <WhatsAppIcon className="h-4 w-4 fill-current text-[#2C6E40]" />
                    <span>{t("summary.orderViaWhatsApp")}</span>
                  </a>
                </div>
              </div>
            )}

            {checkoutStep === 2 && (
              <div className="space-y-4">
                {/* Compact Address Summary Bar */}
                <div className="flex items-start justify-between gap-4 rounded-xl border border-[#E5E9ED] bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-gray-900">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#6B7280] dark:text-gray-400">
                      {t("deliverySection.title")}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#1B281E] dark:text-white">
                      {formData.fullName}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">
                      {formData.street}
                      {formData.apartment ? `, ${formData.apartment}` : ""}, {formData.postalCode} {formData.city} ({formData.province})
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                      +34 {formData.phone} · {formData.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className="shrink-0 text-xs font-medium text-[#2C6E40] hover:underline"
                  >
                    {isEs ? "Cambiar" : t("summary.edit")}
                  </button>
                </div>

                {/* Delivery Slot Quick Chips */}
                <div className="rounded-xl border border-[#E5E9ED] bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-gray-900">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h2 className="text-sm font-bold text-[#1B281E] dark:text-white">
                          {t("slotSection.title")}
                        </h2>
                        <span className="whitespace-nowrap text-[11px] font-medium text-[#2C6E40]">
                          Valencia · {isEs ? "Envío refrigerado" : "Cold delivery"}
                        </span>
                      </div>
                      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
                        {[
                          { id: "express", label: isEs ? "Ahora 25 min" : "Now 25 min" },
                          { id: "afternoon", label: isEs ? "17:00 - 19:00" : "17:00 - 19:00" },
                          { id: "evening", label: isEs ? "20:00 - 22:00" : "20:00 - 22:00" },
                          { id: "tomorrow", label: isEs ? "Mañana 10-13h" : "Tomorrow 10-13h" },
                        ].map((slot) => {
                          const active = selectedDeliverySlot === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setSelectedDeliverySlot(slot.id)}
                              className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium ${
                            active
                              ? "border-[#2C6E40] bg-[#2C6E40] text-white"
                              : "border-[#E5E9ED] bg-[#F8FAF9] text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                          }`}
                        >
                          {active && <span>✓</span>}
                          <span>{slot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Method Selection Card */}
                <div className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-8 dark:border-gray-800 dark:bg-gray-900">
                  <div className="pb-5 border-b border-[#E5E9ED] dark:border-gray-800">
                    <h1 className="text-xl font-bold tracking-tight text-[#1B281E] dark:text-white">
                      {t("paymentSection.title")}
                    </h1>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#6B7280] dark:text-gray-400">
                      {t("paymentSection.subtitle")}
                    </p>
                  </div>

                  <div role="radiogroup" aria-label={t("paymentSection.title")} className="mt-5 space-y-2.5">
                    {/* 1. Credit / Debit Card */}
                    <div
                      role="radio"
                      tabIndex={0}
                      aria-checked={paymentMethod === "card"}
                      onClick={() => setPaymentMethod("card")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPaymentMethod("card");
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        paymentMethod === "card"
                          ? "border-[#2C6E40] bg-[#DCE6DC]/60 dark:border-emerald-500 dark:bg-emerald-950/30"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-700 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E9ED] bg-white text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                          <CreditCardIcon className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#1B281E] dark:text-white">
                              {t("paymentSection.card")}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <VisaLogo className="h-2.5 w-auto" />
                              <MastercardLogo className="h-3 w-auto" />
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                            {t("paymentSection.cardDesc")}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "card"
                            ? "border-[#2C6E40] bg-[#2C6E40]"
                            : "border-[#CBD5E1] bg-white dark:border-gray-600 dark:bg-gray-800"
                        }`}
                      >
                        {paymentMethod === "card" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>

                    {/* 2. Bizum */}
                    <div
                      role="radio"
                      tabIndex={0}
                      aria-checked={paymentMethod === "bizum"}
                      onClick={() => setPaymentMethod("bizum")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPaymentMethod("bizum");
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        paymentMethod === "bizum"
                          ? "border-[#2C6E40] bg-[#DCE6DC]/60 dark:border-emerald-500 dark:bg-emerald-950/30"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-700 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E9ED] bg-white dark:border-gray-700 dark:bg-gray-800">
                          <BizumLogo className="h-3.5 w-auto" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-semibold text-[#1B281E] dark:text-white">
                            {t("paymentSection.bizum")}
                          </span>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                            {t("paymentSection.bizumDesc")}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "bizum"
                            ? "border-[#2C6E40] bg-[#2C6E40]"
                            : "border-[#CBD5E1] bg-white dark:border-gray-600 dark:bg-gray-800"
                        }`}
                      >
                        {paymentMethod === "bizum" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>

                    {/* 3. PayPal */}
                    <div
                      role="radio"
                      tabIndex={0}
                      aria-checked={paymentMethod === "paypal"}
                      onClick={() => setPaymentMethod("paypal")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPaymentMethod("paypal");
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        paymentMethod === "paypal"
                          ? "border-[#2C6E40] bg-[#DCE6DC]/60 dark:border-emerald-500 dark:bg-emerald-950/30"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-700 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E9ED] bg-white dark:border-gray-700 dark:bg-gray-800">
                          <PayPalLogo className="h-3.5 w-auto" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-semibold text-[#1B281E] dark:text-white">
                            {t("paymentSection.paypal")}
                          </span>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                            {t("paymentSection.paypalDesc")}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "paypal"
                            ? "border-[#2C6E40] bg-[#2C6E40]"
                            : "border-[#CBD5E1] bg-white dark:border-gray-600 dark:bg-gray-800"
                        }`}
                      >
                        {paymentMethod === "paypal" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>

                    {/* 4. Apple Pay / Google Pay */}
                    <div
                      role="radio"
                      tabIndex={0}
                      aria-checked={paymentMethod === "apple_google"}
                      onClick={() => setPaymentMethod("apple_google")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPaymentMethod("apple_google");
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        paymentMethod === "apple_google"
                          ? "border-[#2C6E40] bg-[#DCE6DC]/60 dark:border-emerald-500 dark:bg-emerald-950/30"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-700 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E9ED] bg-white text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                          <ApplePayLogo className="h-3.5 w-auto" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-semibold text-[#1B281E] dark:text-white">
                            {t("paymentSection.appleGoogle")}
                          </span>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                            {t("paymentSection.appleGoogleDesc")}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "apple_google"
                            ? "border-[#2C6E40] bg-[#2C6E40]"
                            : "border-[#CBD5E1] bg-white dark:border-gray-600 dark:bg-gray-800"
                        }`}
                      >
                        {paymentMethod === "apple_google" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>

                    {/* 5. Cash on Delivery */}
                    <div
                      role="radio"
                      tabIndex={0}
                      aria-checked={paymentMethod === "cod"}
                      onClick={() => setPaymentMethod("cod")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPaymentMethod("cod");
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        paymentMethod === "cod"
                          ? "border-[#2C6E40] bg-[#DCE6DC]/60 dark:border-emerald-500 dark:bg-emerald-950/30"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-700 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E9ED] bg-white text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                          <DollarLineIcon className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-semibold text-[#1B281E] dark:text-white">
                            {t("paymentSection.cod")}
                          </span>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                            {t("paymentSection.codDesc")}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "cod"
                            ? "border-[#2C6E40] bg-[#2C6E40]"
                            : "border-[#CBD5E1] bg-white dark:border-gray-600 dark:bg-gray-800"
                        }`}
                      >
                        {paymentMethod === "cod" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>

                    {/* 6. B2B Credit Invoice */}
                    <div
                      role="radio"
                      tabIndex={0}
                      aria-checked={paymentMethod === "khata"}
                      onClick={() => setPaymentMethod("khata")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPaymentMethod("khata");
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        paymentMethod === "khata"
                          ? "border-[#2C6E40] bg-[#DCE6DC]/60 dark:border-emerald-500 dark:bg-emerald-950/30"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-700 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E9ED] bg-white text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800">
                          <LeafIcon className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#1B281E] dark:text-white">
                              B2B Credit Invoice / Crédito Mensual
                            </span>
                            <span className="rounded bg-[#DCE6DC] px-2 py-0.5 text-[11px] font-medium text-[#215431] dark:bg-emerald-950/60 dark:text-emerald-300">
                              15/30 Days
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                            Hospitality & Regular Customers · Consolidated monthly invoice & settlement
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "khata"
                            ? "border-[#2C6E40] bg-[#2C6E40]"
                            : "border-[#CBD5E1] bg-white dark:border-gray-600 dark:bg-gray-800"
                        }`}
                      >
                        {paymentMethod === "khata" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>

                    {/* B2B Khata Account Selection Box */}
                    {paymentMethod === "khata" && (
                      <div className="mt-3 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 text-xs dark:border-gray-700 dark:bg-gray-800/60">
                        <p className="font-semibold text-[#1B281E] dark:text-white">
                          Select Corporate Client Account (B2B Commercial Credit)
                        </p>

                        <label className="mt-2.5 mb-1.5 block text-xs font-medium text-[#6B7280] dark:text-gray-400">
                          Client / Business Account:
                        </label>
                        <Select
                          minimal
                          options={khataClientSelectOptions}
                          value={selectedKhataClientId}
                          onChange={handleSelectKhataClient}
                          placeholder="Select Client Account"
                        />

                        {selectedKhataClient && (
                          <div className="mt-3.5 space-y-1.5 border-t border-[#E5E9ED] pt-3 dark:border-gray-700">
                            <div className="flex justify-between">
                              <span className="text-[#6B7280] dark:text-gray-400">Total Credit Line:</span>
                              <span className="font-semibold text-[#1B281E] dark:text-gray-200">
                                €{selectedKhataClient.creditLimit.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#6B7280] dark:text-gray-400">Outstanding Balance:</span>
                              <span className="font-semibold text-[#DC2626]">
                                €{selectedKhataClient.currentBalance.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#6B7280] dark:text-gray-400">Available Credit:</span>
                              <span className="font-semibold text-[#2C6E40]">
                                €{Math.max(0, selectedKhataClient.creditLimit - selectedKhataClient.currentBalance).toFixed(2)}
                              </span>
                            </div>

                            {selectedKhataClient.status === "blocked" ? (
                              <div className="mt-2 rounded-lg border border-[#DC2626]/30 bg-red-50 p-2.5 text-xs font-medium text-[#DC2626] dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                                <strong>Account Blocked:</strong> This corporate account is currently frozen. Please contact store management to clear pending settlements.
                              </div>
                            ) : total > (selectedKhataClient.creditLimit - selectedKhataClient.currentBalance) ? (
                              <div className="mt-2 rounded-lg border border-[#E5E9ED] bg-white p-2.5 text-xs font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-amber-300">
                                <strong>Credit Limit Warning:</strong> This order (€{total.toFixed(2)}) exceeds your available credit line. Order requires store manager pre-approval.
                              </div>
                            ) : (
                              <div className="mt-2 rounded-lg border border-[#2C6E40]/20 bg-[#DCE6DC] p-2.5 text-xs font-medium text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                                Within Credit Limit: Order approved for direct delivery with delivery note and slip.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Step 2 Action Buttons */}
                  <div className="mt-6 space-y-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || isSuccess}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>{t("summary.processing")}</span>
                      ) : isSuccess ? (
                        <span>{isEs ? "¡Pedido Realizado con Éxito!" : "Order Placed Successfully!"}</span>
                      ) : (
                        <span>
                          {t("summary.placeOrder")} · {formatPrice(total, locale)}
                        </span>
                      )}
                    </button>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setCheckoutStep(1)}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E5E9ED] bg-white hover:border-[#2C6E40] px-4 text-sm font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                      >
                        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                        <span>{t("summary.backToDelivery")}</span>
                      </button>

                      <a
                        href={getWhatsAppOrderUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E5E9ED] bg-white hover:border-[#2C6E40] hover:text-[#2C6E40] px-4 text-sm font-medium text-[#1B281E] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                      >
                        <WhatsAppIcon className="h-4 w-4 fill-current text-[#2C6E40]" />
                        <span>{t("summary.orderViaWhatsApp")}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Compact Order Summary Sidebar */}
        <aside className="hidden lg:block lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
              <h2 className="text-lg font-bold text-[#1B281E] dark:text-white">
                {t("summary.title")}
              </h2>
              <span className="text-xs font-medium text-[#2C6E40] dark:text-emerald-400">
                {t("summary.itemsCount", { count: totalProductUnits })}
              </span>
            </div>

            {renderOrderSummaryContent()}
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar synced with Active Step */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E5E9ED] bg-white px-3.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900 print:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="shrink-0">
            <span className="block whitespace-nowrap text-[11px] font-medium text-[#6B7280] dark:text-gray-400">
              {t("summary.total")}
            </span>
            <span className="whitespace-nowrap text-lg font-bold text-[#2C6E40] dark:text-emerald-400">
              {formatPrice(total, locale)}
            </span>
          </div>

          {checkoutStep === 1 ? (
            <button
              type="button"
              onClick={handleContinueToPayment}
              className="flex-1 inline-flex h-11 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-3.5 text-xs sm:text-sm font-medium text-white"
            >
              <span className="sm:hidden">{isEs ? "Continuar al pago" : "Continue to Payment"}</span>
              <span className="hidden sm:inline">{t("summary.continueToPayment")}</span>
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting || isSuccess}
              onClick={() => submitOrder()}
              className="flex-1 inline-flex h-11 min-w-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-3.5 text-xs sm:text-sm font-medium text-white disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>{t("summary.processing")}</span>
              ) : isSuccess ? (
                <span>{isEs ? "¡Éxito!" : "Confirmed!"}</span>
              ) : (
                <span>
                  {t("summary.placeOrder")} · {formatPrice(total, locale)}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutView;
