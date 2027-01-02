"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { Building2, ArrowLeft, Scale, Shield, FileCheck, CheckCircle } from "lucide-react";
import { COMPANY_INFO } from "@/config/company";

export default function AvisoLegalPage() {
  const locale = useLocale();
  const isEs = locale === "es";

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#2C6E40] hover:text-[#215431] dark:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{isEs ? "Volver a la tienda" : "Back to grocery store"}</span>
      </Link>

      {/* Header */}
      <div className="rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <div className="flex items-center gap-3.5 text-[#2C6E40] dark:text-emerald-400">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCE6DC] text-[#2C6E40] dark:bg-emerald-950/60 dark:text-emerald-300">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1B281E] dark:text-white sm:text-2xl">
              {isEs ? "Aviso Legal y Datos Identificativos" : "Legal Notice"}
            </h1>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Conforme al artículo 10 de la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI-CE)"
                : "In compliance with Article 10 of Spanish Law 34/2002 (LSSI-CE)"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6 space-y-5 text-xs leading-relaxed text-[#475569] dark:text-gray-300">
        {/* Section 1: Datos Identificativos */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <Building2 className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>1. Datos del Titular de la Web</span>
          </h2>
          <p>
            En cumplimiento del deber de información contemplado en el artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se facilitan a continuación los datos del titular:
          </p>
          <div className="space-y-1.5 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 text-[11px] dark:border-gray-800 dark:bg-gray-800/50">
            <p><strong>Titular:</strong> {COMPANY_INFO.legalName}</p>
            <p><strong>Número de Identificación Fiscal (NIF / CIF):</strong> {COMPANY_INFO.cif}</p>
            <p><strong>Domicilio Social:</strong> {COMPANY_INFO.streetAddress}, {COMPANY_INFO.postalCode} {COMPANY_INFO.city}, {COMPANY_INFO.country}</p>
            <p><strong>Datos Registrales:</strong> {COMPANY_INFO.registroMercantil}</p>
            <p><strong>Actividad Mercantil:</strong> Comercio al por menor y distribución online de productos de alimentación, bebidas y droguería a domicilio (CNAE 4711 / 4791)</p>
            <p><strong>Email de contacto:</strong> <a href={`mailto:${COMPANY_INFO.email}`} className="text-[#2C6E40] underline">{COMPANY_INFO.email}</a></p>
            <p><strong>Teléfono / WhatsApp de atención:</strong> {COMPANY_INFO.whatsappDisplay} / {COMPANY_INFO.landlinePhone}</p>
          </div>
        </section>

        {/* Section 2: Objeto y Ámbito */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <FileCheck className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>2. Condiciones de Acceso y Uso del Servicio</span>
          </h2>
          <p>
            El presente Aviso Legal regula el acceso, navegación y uso del sitio web de SuperBarrio. La condición de usuario se adquiere mediante la navegación por el portal y atribuye la aceptación plena y sin reservas de todas y cada una de las disposiciones incluidas en este aviso.
          </p>
          <p>
            El usuario se compromete a hacer un uso adecuado de los contenidos y servicios (tales como la selección de productos de cesta, realización de pedidos, y solicitud de asistencia vía chatbot/WhatsApp), no empleándolos para incurrir en actividades ilícitas o contrarias a la buena fe y al orden público.
          </p>
        </section>

        {/* Section 3: Propiedad Intelectual */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <Shield className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>3. Propiedad Intelectual e Industrial</span>
          </h2>
          <p>
            Todos los contenidos del portal (incluyendo, a título enunciativo, marcas comerciales, logotipos, denominaciones de fantasía &ldquo;SuperBarrio&rdquo;, software, código fuente, fotografías de productos, textos y diseño gráfico) son propiedad de {COMPANY_INFO.legalName} o de terceros que han autorizado legítimamente su uso, estando protegidos por la legislación española e internacional sobre propiedad intelectual e industrial.
          </p>
        </section>

        {/* Section 4: Precios e IVA */}
        <section className="space-y-3 rounded-xl border border-[#2C6E40]/25 bg-[#DCE6DC]/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <CheckCircle className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>4. Precios, Impuestos (IVA) y Moneda</span>
          </h2>
          <p className="text-[11px] text-[#475569] dark:text-gray-300">
            De conformidad con la normativa de consumo española y la Ley General Tributaria, todos los precios mostrados en el catálogo de SuperBarrio se expresan en <strong>Euros (€)</strong> e <strong>incluyen el Impuesto sobre el Valor Añadido (IVA)</strong> correspondiente según la naturaleza de cada alimento: 4% (superreducido: pan, huevos, leche, harina), 10% (reducido: alimentación general, aceites, carnes, frutas) y 21% (general: refrescos, bebidas alcohólicas y droguería).
          </p>
        </section>

        {/* Section 5: Legislación y Jurisdicción */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
            5. Legislación Aplicable y Fuero Judicial
          </h2>
          <p>
            Las relaciones establecidas entre {COMPANY_INFO.legalName} y los usuarios de la plataforma se regirán por la normativa española vigente. Para la resolución de cualquier controversia o discrepancia, las partes se someten a los <strong>Juzgados y Tribunales de la ciudad de {COMPANY_INFO.city} ({COMPANY_INFO.country})</strong>, sin perjuicio de los fueros imperativos aplicables a consumidores y usuarios según el Real Decreto Legislativo 1/2007.
          </p>
        </section>
      </div>
    </div>
  );
}
