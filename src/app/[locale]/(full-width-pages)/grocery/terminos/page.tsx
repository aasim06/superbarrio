"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { ShoppingBag, ArrowLeft, Truck, RefreshCw, CreditCard, ShieldCheck } from "lucide-react";

export default function TerminosPage() {
  const locale = useLocale();
  const isEs = locale === "es";

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#009B59] hover:text-[#007D48] dark:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{isEs ? "Volver a la tienda" : "Back to grocery store"}</span>
      </Link>

      {/* Header */}
      <div className="rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <div className="flex items-center gap-3.5 text-[#009B59] dark:text-emerald-400">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF8F1] text-[#009B59] dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#172033] dark:text-white sm:text-2xl">
              {isEs ? "Términos y Condiciones de Compra" : "Terms & Conditions"}
            </h1>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Condiciones generales de contratación y entrega a domicilio de supermercado"
                : "General sales terms and home delivery conditions"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6 space-y-5 text-xs leading-relaxed text-[#475569] dark:text-gray-300">
        {/* Section 1 */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#172033] dark:text-white">
            <ShieldCheck className="h-4 w-4 text-[#009B59] dark:text-emerald-400" />
            <span>1. Objeto del Servicio</span>
          </h2>
          <p>
            Las presentes Condiciones Generales de Contratación regulan la compraventa a distancia de productos de alimentación, bebidas, productos frescos de huerta y droguería a través del supermercado online SuperBarrio, operado por SuperBarrio España S.L.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#172033] dark:text-white">
            <Truck className="h-4 w-4 text-[#009B59] dark:text-emerald-400" />
            <span>2. Envíos, Plazos de Entrega y Cadena de Frío</span>
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-[11px]">
            <li>
              <strong>Tiempo de entrega:</strong> Los repartos express se realizan en un tiempo estimado de 25 a 30 minutos desde la confirmación del pedido, dentro del radio operativo de reparto de nuestras tiendas.
            </li>
            <li>
              <strong>Cadena de frío garantizada:</strong> Todos los alimentos refrigerados (lácteos, carnes, pescados) y congelados se transportan en cajas isotérmicas y vehículos refrigerados cumpliendo la normativa higiénico-sanitaria española y comunitaria.
            </li>
            <li>
              <strong>Gastos de envío:</strong> El envío es <strong>gratuito</strong> en pedidos iguales o superiores a 25,00€. Para pedidos inferiores, se aplicará una tarifa estándar de entrega express indicada en la pantalla de pago antes de confirmar la compra.
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#172033] dark:text-white">
            <CreditCard className="h-4 w-4 text-[#009B59] dark:text-emerald-400" />
            <span>3. Formas de Pago Seguras</span>
          </h2>
          <p>
            SuperBarrio ofrece métodos de pago adaptados a los hábitos del consumidor en España:
          </p>
          <div className="grid grid-cols-1 gap-3 pt-1 text-[11px] sm:grid-cols-3">
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3.5 dark:border-gray-800 dark:bg-gray-800/50">
              <strong className="text-[#007D48] dark:text-emerald-400">Bizum:</strong> Pago instantáneo mediante el número de teléfono autorizado.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3.5 dark:border-gray-800 dark:bg-gray-800/50">
              <strong className="text-[#007D48] dark:text-emerald-400">Tarjeta Bancaria (TPV):</strong> Visa, Mastercard y Apple Pay mediante protocolo seguro 3D Secure con encriptación SSL de 256 bits.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3.5 dark:border-gray-800 dark:bg-gray-800/50">
              <strong className="text-[#007D48] dark:text-emerald-400">Efectivo al Repartidor:</strong> Pago en metálico contra entrega del pedido.
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#172033] dark:text-white">
            <RefreshCw className="h-4 w-4 text-[#009B59] dark:text-emerald-400" />
            <span>4. Política de Devoluciones y Productos Perecederos</span>
          </h2>
          <p>
            De conformidad con el <strong>artículo 103, letra d) del Real Decreto Legislativo 1/2007</strong> (Ley General para la Defensa de los Consumidores y Usuarios de España), el derecho de desistimiento no es aplicable al suministro de bienes que puedan deteriorarse o caducar con rapidez (tales como alimentos frescos, frutas, verduras, carnes, pescados, lácteos y panadería).
          </p>
          <div className="rounded-lg border border-[#009B59]/25 bg-[#EAF8F1]/60 p-4 text-[11px] dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <strong className="text-[#007D48] dark:text-emerald-300">Garantía de Frescura 100% SuperBarrio:</strong>
            <p className="mt-1 text-[#475569] dark:text-gray-300">
              No obstante lo anterior, si al recibir su pedido cualquier alimento llega defectuoso, golpeado, en mal estado o no se corresponde con lo solicitado, nos comprometemos a su reposición inmediata gratuita o al reembolso íntegro del importe en un plazo máximo de 24 horas tras notificárnoslo con una fotografía por WhatsApp o al email <span className="font-semibold text-[#009B59] dark:text-emerald-400">hola@superbarrio.es</span>.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
