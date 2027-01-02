"use client";

import React, { useState, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { CustomerOrder, CartItem } from "@/types/grocery";
import { formatPrice } from "@/utils/currency";
import { useLocale } from "next-intl";
import {
  ShoppingBag,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ChevronRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  LogIn,
} from "lucide-react";
import { toast } from "sonner";
import { OrdersSkeleton } from "@/components/grocery/GrocerySkeleton";

export default function CustomerOrdersPage() {
  const { user, setIsAuthModalOpen } = useCustomerAuth();
  const { addToCart, setIsCartOpen } = useGroceryCart();
  const locale = useLocale();
  const isEs = locale === "es";

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load customer orders from browser storage and, when signed in, matching server orders
  useEffect(() => {
    const loadOrders = async () => {
      setIsLoading(true);
      try {
        let localOrders: CustomerOrder[] = [];

        const local = localStorage.getItem("tailgrocery_orders");
        if (local) {
          try {
            const parsed = JSON.parse(local);
            if (Array.isArray(parsed)) {
              localOrders = parsed;
            }
          } catch {
            localOrders = [];
          }
        }

        const visibleOrders: CustomerOrder[] = [...localOrders];
        const queryParts: string[] = [];
        if (localOrders.length > 0) {
          const orderIds = localOrders
            .map((o) => o.orderId)
            .filter(Boolean)
            .slice(0, 25);
          if (orderIds.length > 0) {
            queryParts.push(`orderIds=${encodeURIComponent(orderIds.join(","))}`);
          }
        }
        if (user && user.email) {
          queryParts.push(`email=${encodeURIComponent(user.email)}`);
        }

        if (queryParts.length > 0) {
          try {
            const res = await fetch(`/api/orders?${queryParts.join("&")}`, {
              cache: "no-store",
            });
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
              const serverMap = new Map<string, CustomerOrder>(
                (json.data as CustomerOrder[]).map((o) => [o.orderId, o]),
              );
              // Update local order statuses with authoritative server statuses
              for (let i = 0; i < visibleOrders.length; i++) {
                const match = serverMap.get(visibleOrders[i].orderId);
                if (match) {
                  visibleOrders[i] = { ...visibleOrders[i], status: match.status };
                }
              }
              const ids = new Set(visibleOrders.map((o) => o.orderId));
              json.data.forEach((serverOrder: CustomerOrder) => {
                if (!ids.has(serverOrder.orderId)) {
                  visibleOrders.push(serverOrder);
                }
              });
            }
          } catch {
            // Keep local session orders when offline
          }
        }

        setOrders(visibleOrders);
        setSelectedOrder(visibleOrders.length > 0 ? visibleOrders[0] : null);
      } catch (err) {
        console.error("Error loading customer orders:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [user]);

  const handleReorder = (items: CartItem[]) => {
    items.forEach((item) => {
      addToCart(item, item.quantity);
    });
    toast.success(
      isEs
        ? "Productos añadidos de nuevo a tu cesta"
        : "Items added back to your basket!",
    );
    setIsCartOpen(true);
  };

  const getStatusStepIndex = (status?: string) => {
    const st = (status || "placed").toLowerCase();
    if (st === "delivered" || st === "completed" || st === "entregado") return 3;
    if (st === "dispatching" || st === "out_for_delivery" || st === "en_camino") return 2;
    if (st === "packing" || st === "processing" || st === "preparing") return 1;
    return 0;
  };

  const getStatusBadge = (status?: string) => {
    const st = (status || "placed").toLowerCase();
    if (st === "delivered" || st === "completed" || st === "entregado") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-[#2C6E40]/20 bg-[#DCE6DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3 shrink-0" />
          {isEs ? "Entregado" : "Delivered"}
        </span>
      );
    }
    if (st === "dispatching" || st === "out_for_delivery" || st === "en_camino") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300">
          <Truck className="h-3 w-3 shrink-0" />
          {isEs ? "En camino" : "Out for Delivery"}
        </span>
      );
    }
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300">
        <Clock className="h-3 w-3 shrink-0" />
        {isEs ? "En preparación" : "Preparing Order"}
      </span>
    );
  };

  const getPaymentLabel = (method?: string) => {
    const m = (method || "card").toLowerCase();
    if (m === "cod" || m === "cash") return isEs ? "Efectivo al recibir" : "Cash on delivery";
    if (m === "bizum") return "Bizum";
    if (m === "paypal") return "PayPal";
    return isEs ? "Tarjeta bancaria" : "Bank Card";
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#1B281E] dark:bg-[#0B1220] dark:text-white pb-24 pt-6 md:pb-16">
      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        {/* Header Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label={isEs ? "Volver a la tienda" : "Back to store"}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E9ED] bg-white text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                {isEs ? "Mis Pedidos y Entregas" : "My Orders & Deliveries"}
              </h1>
              <p className="text-xs text-[#6B7280] dark:text-gray-400">
                {user
                  ? isEs
                    ? `Cuenta: ${user.email}`
                    : `Account: ${user.email}`
                  : isEs
                  ? "Historial de pedidos guardados en este navegador"
                  : "Order history saved in this browser"}
              </p>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#E5E9ED] bg-white p-2 px-3 dark:border-gray-800 dark:bg-gray-900">
              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#2C6E40]">
                <img
                  src={user.photoURL || "/images/user/user-01.jpg"}
                  alt={user.displayName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="text-start">
                <p className="text-xs font-semibold leading-tight">{user.displayName}</p>
                <p className="text-[10px] font-medium text-[#2C6E40] dark:text-emerald-400">
                  {user.points || 250} {isEs ? "Puntos SuperBarrio" : "Reward Points"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sign in banner */}
        {!user && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#2C6E40]/25 bg-[#DCE6DC] p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2C6E40] text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#1B281E] dark:text-white">
                  {isEs
                    ? "Inicia sesión para guardar tus facturas"
                    : "Sign in to sync your order history"}
                </h4>
                <p className="text-xs text-[#475569] dark:text-gray-300">
                  {isEs
                    ? "Consulta todos tus pedidos desde cualquier dispositivo y repite tu compra en 1 clic."
                    : "Access invoices across devices, repeat orders fast, and earn SuperBarrio points."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-4 text-xs font-semibold text-white cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{isEs ? "Iniciar Sesión" : "Sign In Now"}</span>
            </button>
          </div>
        )}

        {/* Main Content */}
        {isLoading ? (
          <OrdersSkeleton />
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-[#E5E9ED] bg-white p-10 sm:p-12 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-[#1B281E] dark:text-white">
              {isEs ? "Aún no tienes pedidos realizados" : "No orders found yet"}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Todavía no has completado ningún pedido en SuperBarrio. Descubre nuestra fruta y compra fresca con entrega en 25 min."
                : "You haven't placed any grocery orders yet. Explore fresh produce and get delivery in 25 minutes!"}
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-5 text-xs font-semibold text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{isEs ? "Explorar Catálogo" : "Start Shopping"}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Orders List */}
            <div className="space-y-3 lg:col-span-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                {isEs ? `Historial (${orders.length})` : `Order History (${orders.length})`}
              </h3>
              <div className="space-y-2.5">
                {orders.map((item) => {
                  const isSelected = selectedOrder?.orderId === item.orderId;
                  const dateStr = item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString(
                        isEs ? "es-ES" : "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )
                    : isEs
                    ? "Pedido reciente"
                    : "Recent Order";

                  const count = item.items?.length || 0;

                  return (
                    <button
                      type="button"
                      key={item.orderId}
                      onClick={() => setSelectedOrder(item)}
                      className={`w-full text-start cursor-pointer rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? "border-[#2C6E40] bg-white dark:border-emerald-500 dark:bg-gray-900"
                          : "border-[#E5E9ED] bg-white hover:border-[#2C6E40]/50 dark:border-gray-800 dark:bg-gray-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0 whitespace-nowrap font-mono text-xs font-bold text-[#2C6E40] dark:text-emerald-400">
                          #{item.orderId}
                        </span>
                        {getStatusBadge(item.status)}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-[#6B7280] dark:text-gray-400">{dateStr}</span>
                        <span className="shrink-0 whitespace-nowrap font-bold text-[#1B281E] dark:text-white">
                          {formatPrice(item.total, locale)}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#6B7280] dark:text-gray-400">
                        <Package className="h-3.5 w-3.5" />
                        <span>
                          {count}{" "}
                          {count === 1
                            ? isEs
                              ? "producto"
                              : "item"
                            : isEs
                            ? "productos"
                            : "items"}
                        </span>
                        <ChevronRight className="ms-auto h-4 w-4 text-[#94A3B8]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Order Details */}
            <div className="lg:col-span-7">
              {selectedOrder ? (
                <div className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                        {isEs ? "Detalles del Pedido" : "Order Details"}
                      </span>
                      <h2 className="text-lg font-bold text-[#1B281E] dark:text-white">
                        {isEs ? "Pedido" : "Order"} #{selectedOrder.orderId}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleReorder(selectedOrder.items || [])}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2C6E40] bg-[#DCE6DC] px-3.5 text-xs font-semibold text-[#215431] hover:bg-[#2C6E40] hover:text-white dark:bg-emerald-950/50 dark:text-emerald-300 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                      <span>{isEs ? "Volver a pedir" : "Re-order Items"}</span>
                    </button>
                  </div>

                  {/* Delivery Status Timeline */}
                  {(() => {
                    const activeStep = getStatusStepIndex(selectedOrder.status);
                    const steps = [
                      {
                        label: isEs ? "Confirmado" : "Placed",
                        Icon: CheckCircle2,
                      },
                      {
                        label: isEs ? "Preparando" : "Packing",
                        Icon: Package,
                      },
                      {
                        label: isEs ? "En camino" : "On Route",
                        Icon: Truck,
                      },
                      {
                        label: isEs ? "Entregado" : "Delivered",
                        Icon: CheckCircle2,
                      },
                    ];

                    return (
                      <div className="my-5 rounded-xl border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/50">
                        <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[#1B281E] dark:text-white">
                          <Truck className="h-4 w-4 text-[#2C6E40]" />
                          <span>{isEs ? "Estado del envío" : "Delivery progress"}</span>
                        </p>
                        <div className="grid grid-cols-4 gap-2 text-center">
                          {steps.map(({ label, Icon }, idx) => {
                            const done = idx <= activeStep;
                            return (
                              <div key={label} className="flex flex-col items-center">
                                <div
                                  className={`flex h-7 w-7 items-center justify-center rounded-full ${
                                    done
                                      ? "bg-[#2C6E40] text-white"
                                      : "border border-[#E5E9ED] bg-white text-[#94A3B8] dark:border-gray-700 dark:bg-gray-900"
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </div>
                                <span
                                  className={`mt-1.5 whitespace-nowrap text-[9.5px] sm:text-[10px] font-semibold ${
                                    done
                                      ? "text-[#215431] dark:text-emerald-400"
                                      : "text-[#94A3B8]"
                                  }`}
                                >
                                  {label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Items Ordered */}
                  <div className="space-y-3 border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                      {isEs ? "Productos del pedido" : "Items in this delivery"}
                    </h4>
                    <div className="divide-y divide-[#E5E9ED] dark:divide-gray-800">
                      {(selectedOrder.items || []).map((prod) => (
                        <div key={prod.id} className="flex items-center justify-between gap-3 py-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-800 dark:bg-gray-800">
                              <img
                                src={prod.imageUrl || "/images/user/owner.png"}
                                alt={isEs ? prod.name : prod.nameEn || prod.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#1B281E] dark:text-white">
                                {isEs ? prod.name : prod.nameEn || prod.name}
                              </p>
                              <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
                                {prod.quantity} × {formatPrice(prod.price, locale)} / {prod.unit}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[#1B281E] dark:text-white">
                            {formatPrice(prod.price * prod.quantity, locale)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery & Customer Info */}
                  <div className="mt-4 grid grid-cols-1 gap-4 border-b border-[#E5E9ED] pb-4 text-xs sm:grid-cols-2 dark:border-gray-800">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                        {isEs ? "Dirección de entrega" : "Delivery Address"}
                      </p>
                      <p className="mt-1 flex items-start gap-1.5 font-medium text-[#1B281E] dark:text-white">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2C6E40]" />
                        <span>
                          {selectedOrder.address ||
                            (isEs ? "Dirección en España" : "Spain Delivery Address")}
                        </span>
                      </p>
                      {selectedOrder.deliverySlot && (
                        <p className="mt-1 text-[11px] text-[#2C6E40] dark:text-emerald-400">
                          {isEs ? "Franja" : "Slot"}: {selectedOrder.deliverySlot}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                        {isEs ? "Pago y cliente" : "Payment & Customer"}
                      </p>
                      <p className="mt-1 font-medium text-[#1B281E] dark:text-white">
                        {selectedOrder.customerName}
                      </p>
                      <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
                        {selectedOrder.phone}
                      </p>
                      <p className="mt-1 font-medium text-[#2C6E40] dark:text-emerald-400">
                        {isEs ? "Método" : "Method"}: {getPaymentLabel(selectedOrder.paymentMethod)}
                      </p>
                    </div>
                  </div>

                  {/* Price Summary */}
                  <div className="mt-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2 text-[#6B7280] dark:text-gray-400">
                      <span>{isEs ? "Subtotal" : "Subtotal"}</span>
                      <span className="shrink-0 whitespace-nowrap">{formatPrice(selectedOrder.subtotal, locale)}</span>
                    </div>
                    {selectedOrder.discount ? (
                      <div className="flex items-center justify-between gap-2 font-medium text-[#2C6E40] dark:text-emerald-400">
                        <span>
                          {isEs ? "Descuento" : "Discount"}{" "}
                          {selectedOrder.promoCode ? `(${selectedOrder.promoCode})` : ""}
                        </span>
                        <span className="shrink-0 whitespace-nowrap">-{formatPrice(selectedOrder.discount, locale)}</span>
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between gap-2 text-[#6B7280] dark:text-gray-400">
                      <span>{isEs ? "Envío" : "Delivery Fee"}</span>
                      <span className="shrink-0 whitespace-nowrap">
                        {selectedOrder.deliveryFee
                          ? formatPrice(selectedOrder.deliveryFee, locale)
                          : isEs
                          ? "Gratis"
                          : "Free"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#E5E9ED] pt-2.5 text-sm font-bold text-[#1B281E] dark:border-gray-800 dark:text-white">
                      <span>{isEs ? "Total pagado" : "Total Paid"}</span>
                      <span className="shrink-0 whitespace-nowrap text-[#2C6E40] dark:text-emerald-400">
                        {formatPrice(selectedOrder.total, locale)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
