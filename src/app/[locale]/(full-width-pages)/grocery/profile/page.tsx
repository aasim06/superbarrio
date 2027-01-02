"use client";

import React, { useState, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { CustomerOrder } from "@/types/grocery";
import { formatPrice } from "@/utils/currency";
import { useLocale } from "next-intl";
import {
  User as UserIcon,
  Mail,
  MapPin,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  LogOut,
  LogIn,
  ArrowLeft,
  Edit2,
  Check,
} from "lucide-react";
import { toast } from "sonner";

interface SavedAddress {
  label: string;
  fullName: string;
  street: string;
  apartment?: string;
  city: string;
  postalCode: string;
  province: string;
  phone: string;
  isDefault?: boolean;
}

export default function CustomerProfilePage() {
  const { user, logout, setIsAuthModalOpen } = useCustomerAuth();
  const locale = useLocale();
  const isEs = locale === "es";

  const [orderCount, setOrderCount] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<SavedAddress>({
    label: isEs ? "Casa" : "Home",
    fullName: user?.displayName || "",
    street: "CL/ Martín el Humano nº 11",
    apartment: "3º B",
    city: "Valencia",
    postalCode: "46008",
    province: "Valencia",
    phone: "632 250 561",
    isDefault: true,
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("tailgrocery_orders");
      if (stored) {
        const list: CustomerOrder[] = JSON.parse(stored);
        const filtered = user?.email
          ? list.filter((o) => o.email?.toLowerCase() === user.email?.toLowerCase())
          : list;
        const validList = user?.email ? filtered : list;
        setOrderCount(validList.length);
        const sum = validList.reduce((acc, curr) => acc + (curr.total || 0), 0);
        setTotalSpent(sum);
      }
    } catch {
      // ignore storage errors
    }

    try {
      const saved = localStorage.getItem("tailgrocery_saved_address");
      if (saved) {
        const parsed = JSON.parse(saved);
        const addr: SavedAddress = {
          label: isEs ? "Dirección principal" : "Primary Delivery",
          fullName:
            parsed.fullName ||
            user?.displayName ||
            (isEs ? "Cliente SuperBarrio" : "SuperBarrio Customer"),
          street: parsed.street || "CL/ Martín el Humano nº 11",
          apartment: parsed.apartment || "Piso 3º B",
          city: parsed.city || "Valencia",
          postalCode: parsed.postalCode || "46008",
          province: parsed.province || "Valencia",
          phone: parsed.phone || "632 250 561",
          isDefault: true,
        };
        setSavedAddresses([addr]);
        setAddressForm(addr);
      } else {
        const defaultAddr: SavedAddress = {
          label: isEs ? "Casa" : "Home",
          fullName:
            user?.displayName ||
            (isEs ? "Cliente SuperBarrio" : "SuperBarrio Customer"),
          street: "CL/ Martín el Humano nº 11",
          apartment: "Piso 3º B",
          city: "Valencia",
          postalCode: "46008",
          province: "Valencia",
          phone: "632 250 561",
          isDefault: true,
        };
        setSavedAddresses([defaultAddr]);
        setAddressForm(defaultAddr);
      }
    } catch {
      // ignore storage errors
    }
  }, [user, isEs]);

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("tailgrocery_saved_address", JSON.stringify(addressForm));
      setSavedAddresses([addressForm]);
      setIsEditingAddress(false);
      toast.success(
        isEs
          ? "Dirección de entrega actualizada correctamente"
          : "Delivery address updated successfully!",
      );
    } catch {
      toast.error(
        isEs
          ? "No se pudo guardar la dirección."
          : "Could not save address.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#1B281E] dark:bg-[#0B1220] dark:text-white pb-24 pt-6 md:pb-16">
      <div className="mx-auto max-w-4xl px-3 sm:px-6">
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
                {isEs ? "Perfil y Direcciones" : "Customer Profile & Addresses"}
              </h1>
              <p className="text-xs text-[#6B7280] dark:text-gray-400">
                {isEs
                  ? "Gestiona tus datos de contacto, direcciones de entrega y puntos"
                  : "Manage your personal details, delivery addresses and reward balance."}
              </p>
            </div>
          </div>

          <Link
            href="/grocery/orders"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2C6E40] bg-[#DCE6DC] px-3.5 text-xs font-semibold text-[#215431] hover:bg-[#2C6E40] hover:text-white dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span>
              {isEs ? `Mis Pedidos (${orderCount})` : `My Orders (${orderCount})`}
            </span>
          </Link>
        </div>

        {!user ? (
          /* Guest State */
          <div className="rounded-xl border border-[#E5E9ED] bg-white p-10 sm:p-12 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-400">
              <UserIcon className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-[#1B281E] dark:text-white">
              {isEs ? "Estás navegando como invitado" : "You are browsing as Guest"}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Inicia sesión con tu cuenta de Google o correo para guardar tus direcciones de envío y consultar tus pedidos."
                : "Sign in with Google or email to save delivery addresses, view invoices, and track orders."}
            </p>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-5 text-xs font-semibold text-white cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>{isEs ? "Iniciar Sesión" : "Sign In"}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Profile Summary Card */}
            <div className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E9ED] pb-5 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#2C6E40] bg-[#F8FAF9] dark:bg-gray-800">
                    <img
                      src={user.photoURL || "/images/user/user-01.jpg"}
                      alt={user.displayName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-[#1B281E] dark:text-white">
                        {user.displayName}
                      </h2>
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-[#2C6E40]/20 bg-[#DCE6DC] px-2 py-0.5 text-[10px] font-semibold text-[#215431] dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3 shrink-0" />
                        {isEs ? "Cliente Verificado" : "Verified Customer"}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-gray-400">
                      <Mail className="h-3.5 w-3.5 text-[#2C6E40]" />
                      <span>{user.email}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-[#DC2626] hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isEs ? "Cerrar Sesión" : "Sign Out"}</span>
                </button>
              </div>

              {/* Stats Grid */}
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3 sm:p-3.5 text-center dark:border-gray-800 dark:bg-gray-800/50">
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                    {isEs ? "Pedidos" : "Orders"}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-base sm:text-lg font-bold text-[#2C6E40] dark:text-emerald-400">
                    {orderCount}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                    {isEs ? "Puntos" : "Points"}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-base sm:text-lg font-bold text-amber-600 dark:text-amber-400">
                    {user.points || 250} pts
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                    {isEs ? "Gastado" : "Spent"}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-base sm:text-lg font-bold text-[#1B281E] dark:text-white">
                    {formatPrice(totalSpent, locale)}
                  </p>
                </div>
              </div>
            </div>

            {/* Loyalty Progress */}
            <div className="rounded-xl border border-[#2C6E40]/25 bg-[#DCE6DC]/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2C6E40] text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1B281E] dark:text-white">
                      {isEs ? "Puntos SuperBarrio Club" : "SuperBarrio Club Rewards"}
                    </h4>
                    <p className="text-[11px] text-[#475569] dark:text-gray-300">
                      {isEs
                        ? "Gana 10 puntos por cada 1 € en frutas, verduras y compra fresca."
                        : "Earn 10 points for every €1 spent on organic vegetables and fruits."}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap text-sm font-bold text-[#215431] dark:text-emerald-300">
                  {user.points || 250} / 500 pts
                </span>
              </div>
              <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-gray-800 border border-[#E5E9ED] dark:border-gray-700">
                <div
                  className="h-full rounded-full bg-[#2C6E40] transition-all duration-300"
                  style={{ width: `${Math.min(100, ((user.points || 250) / 500) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] font-medium text-[#475569] dark:text-gray-300">
                {isEs
                  ? "Alcanza 500 puntos para desbloquear un cupón de 10 € de descuento en tu próximo pedido."
                  : "Reach 500 points to unlock a €10 OFF coupon on your next checkout!"}
              </p>
            </div>

            {/* Delivery Addresses Section */}
            <div className="rounded-xl border border-[#E5E9ED] bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                    {isEs ? "Direcciones de Entrega Guardadas" : "Saved Delivery Addresses"}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
                    {isEs
                      ? "Tus compras llegarán aquí en menos de 25 minutos."
                      : "Your orders will be delivered here in 25 minutes."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingAddress((prev) => !prev)}
                  className="inline-flex h-8.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] px-3 text-xs font-semibold text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 cursor-pointer"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  <span>
                    {isEditingAddress
                      ? isEs
                        ? "Cancelar"
                        : "Cancel"
                      : isEs
                      ? "Editar Dirección"
                      : "Edit Address"}
                  </span>
                </button>
              </div>

              {isEditingAddress ? (
                <form
                  onSubmit={handleSaveAddress}
                  className="space-y-3.5 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/50"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-[#1B281E] dark:text-gray-300">
                        {isEs ? "Nombre completo" : "Recipient Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.fullName}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, fullName: e.target.value })
                        }
                        className="mt-1 h-9.5 w-full rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs text-[#1B281E] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#1B281E] dark:text-gray-300">
                        {isEs ? "Teléfono (+34)" : "Phone Number"}
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.phone}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, phone: e.target.value })
                        }
                        className="mt-1 h-9.5 w-full rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs text-[#1B281E] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#1B281E] dark:text-gray-300">
                      {isEs ? "Calle y número" : "Street Address"}
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.street}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, street: e.target.value })
                      }
                      className="mt-1 h-9.5 w-full rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs text-[#1B281E] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-medium text-[#1B281E] dark:text-gray-300">
                        {isEs ? "Piso / Puerta" : "Apartment / Floor"}
                      </label>
                      <input
                        type="text"
                        value={addressForm.apartment}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, apartment: e.target.value })
                        }
                        className="mt-1 h-9.5 w-full rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs text-[#1B281E] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#1B281E] dark:text-gray-300">
                        {isEs ? "Código Postal" : "Postal Code"}
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.postalCode}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, postalCode: e.target.value })
                        }
                        className="mt-1 h-9.5 w-full rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs text-[#1B281E] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#1B281E] dark:text-gray-300">
                        {isEs ? "Ciudad" : "City"}
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, city: e.target.value })
                        }
                        className="mt-1 h-9.5 w-full rounded-lg border border-[#E5E9ED] bg-white px-3 text-xs text-[#1B281E] focus:border-[#2C6E40] focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(false)}
                      className="h-9 rounded-lg border border-[#E5E9ED] bg-white px-4 text-xs font-medium text-[#1B281E] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 cursor-pointer"
                    >
                      {isEs ? "Cancelar" : "Cancel"}
                    </button>
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-4 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{isEs ? "Guardar Dirección" : "Save Address"}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  {savedAddresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between rounded-lg border border-[#2C6E40]/25 bg-[#DCE6DC]/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2C6E40] text-white">
                          <MapPin className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-[#1B281E] dark:text-white">
                              {addr.label}
                            </h4>
                            <span className="rounded-md bg-[#DCE6DC] border border-[#2C6E40]/20 px-2 py-0.5 text-[9px] font-semibold text-[#215431] dark:bg-emerald-950 dark:text-emerald-300">
                              {isEs ? "Principal" : "Default"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#1B281E] dark:text-gray-200">
                            {addr.street}
                            {addr.apartment ? `, ${addr.apartment}` : ""}
                          </p>
                          <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
                            {addr.postalCode} {addr.city} ({addr.province})
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-[#475569] dark:text-gray-300">
                            {isEs ? "Contacto" : "Contact"}: {addr.fullName} · +34 {addr.phone}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
