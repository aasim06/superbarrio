"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import {
  ShieldCheck,
  ArrowLeft,
  Lock,
  FileText,
  CheckCircle2,
  UserCheck,
  AlertTriangle,
} from "lucide-react";
import { COMPANY_INFO } from "@/config/company";

export default function PrivacidadPage() {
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
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1B281E] dark:text-white sm:text-2xl">
              {isEs
                ? "Política de Privacidad y Protección de Datos (RGPD)"
                : "Privacy Policy & GDPR"}
            </h1>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Conforme al Reglamento General de Protección de Datos (RGPD UE 2016/679) y LOPDGDD 3/2018 (España)"
                : "In compliance with EU GDPR 2016/679 and Spanish LOPDGDD 3/2018"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6 space-y-5 text-xs leading-relaxed text-[#475569] dark:text-gray-300">
        {/* Section 1: Responsable */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <UserCheck className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>1. Responsable del Tratamiento de sus Datos</span>
          </h2>
          <div className="space-y-1.5 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 text-[11px] dark:border-gray-800 dark:bg-gray-800/50">
            <p>
              <strong>Razón Social:</strong> {COMPANY_INFO.legalName}
            </p>
            <p>
              <strong>NIF / CIF:</strong> {COMPANY_INFO.cif}
            </p>
            <p>
              <strong>Domicilio Social:</strong> {COMPANY_INFO.streetAddress}, {COMPANY_INFO.postalCode} {COMPANY_INFO.city}, {COMPANY_INFO.country}
            </p>
            <p>
              <strong>Registro Mercantil:</strong> Inscrita en el {COMPANY_INFO.registroMercantil}
            </p>
            <p>
              <strong>Correo electrónico de contacto RGPD:</strong>{" "}
              <a href={`mailto:${COMPANY_INFO.email}`} className="text-[#2C6E40] underline">
                {COMPANY_INFO.email}
              </a>
            </p>
            <p>
              <strong>Teléfono de atención:</strong> {COMPANY_INFO.whatsappDisplay} / {COMPANY_INFO.landlinePhone}
            </p>
          </div>
        </section>

        {/* Section 2: Finalidad */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <FileText className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>2. ¿Con qué Finalidad Tratamos sus Datos Personales?</span>
          </h2>
          <p>
            En SuperBarrio tratamos la información que nos facilitan los clientes con las siguientes finalidades:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-[11px]">
            <li>
              <strong>Gestión y entrega de pedidos de supermercado:</strong> Tramitar la cesta de la compra, coordinar el reparto express refrigerado hasta su domicilio particular o establecimiento, y enviar notificaciones sobre el estado de la entrega.
            </li>
            <li>
              <strong>Facturación y contabilidad legal:</strong> Emisión de facturas simplificadas, albaranes de entrega y facturas completas requeridas por la normativa tributaria española (Agencia Tributaria - AEAT).
            </li>
            <li>
              <strong>Gestión de pagos y prevención del fraude:</strong> Tramitación segura de cobros mediante TPV virtual bancario, Bizum o cobro en efectivo contra entrega.
            </li>
            <li>
              <strong>Atención al cliente:</strong> Responder a sus consultas por WhatsApp, teléfono o email respecto a incidencias, devoluciones o productos de la tienda.
            </li>
            <li>
              <strong>Comunicaciones comerciales y promociones:</strong> Solo si usted lo ha autorizado expresamente (por ejemplo al suscribirse al boletín de ofertas o cupones locales).
            </li>
          </ul>
        </section>

        {/* Section 3: Base Jurídica */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <Lock className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>3. Base Jurídica que Legitima el Tratamiento</span>
          </h2>
          <p>
            El tratamiento de sus datos personales se fundamenta en las siguientes bases legales previstas en el Artículo 6 del RGPD:
          </p>
          <div className="grid grid-cols-1 gap-3 pt-1 text-[11px] sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3.5 dark:border-gray-800 dark:bg-gray-800/50">
              <span className="font-bold text-[#215431] dark:text-emerald-400">
                Ejecución del Contrato (Art. 6.1.b)
              </span>
              <p className="mt-1 text-[#6B7280] dark:text-gray-400">
                Necesario para cumplir con el pedido de compra de alimentos y la entrega en su dirección.
              </p>
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-3.5 dark:border-gray-800 dark:bg-gray-800/50">
              <span className="font-bold text-[#215431] dark:text-emerald-400">
                Obligación Legal (Art. 6.1.c)
              </span>
              <p className="mt-1 text-[#6B7280] dark:text-gray-400">
                Cumplimiento de las obligaciones fiscales, contables y mercantiles ante la legislación española.
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Conservación */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
            4. Plazo de Conservación de los Datos
          </h2>
          <p>
            Los datos personales proporcionados se conservarán mientras se mantenga la relación comercial con el supermercado. Una vez finalizada la relación, los datos se mantendrán debidamente bloqueados a disposición exclusiva de Administraciones Públicas, Juzgados y Tribunales y la Agencia Tributaria para la atención de posibles responsabilidades nacidas del tratamiento, durante el plazo de prescripción legal establecido en la Ley General Tributaria y el Código de Comercio español (mínimo de 4 a 6 años).
          </p>
        </section>

        {/* Section 5: Destinatarios */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
            5. Destinatarios y Cesión a Terceros
          </h2>
          <p>
            Sus datos no serán cedidos a terceros, salvo obligación legal o cuando sea estrictamente imprescindible para la ejecución del servicio contratado:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[11px]">
            <li>
              Empresas de mensajería y conductores de reparto local refrigerado adscritos a SuperBarrio.
            </li>
            <li>
              Entidades bancarias y pasarelas de pago seguro (Redsys, Bizum, Stripe) para procesar el abono de la compra.
            </li>
            <li>
              Agencia Estatal de Administración Tributaria (AEAT) en cumplimiento de obligaciones fiscales y facturación.
            </li>
          </ul>
        </section>

        {/* Section 6: Derechos ARCO */}
        <section className="space-y-4 rounded-xl border border-[#2C6E40]/25 bg-[#DCE6DC]/60 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <CheckCircle2 className="h-5 w-5 text-[#2C6E40] dark:text-emerald-400" />
            <span>6. Sus Derechos de Protección de Datos (Derechos ARCO+)</span>
          </h2>
          <p>
            De conformidad con el RGPD y la Ley Orgánica 3/2018 (LOPDGDD), usted tiene derecho a ejercer los siguientes derechos en cualquier momento y de forma totalmente gratuita:
          </p>
          <div className="grid grid-cols-1 gap-3 text-[11px] sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <strong className="text-[#215431] dark:text-emerald-400">
                Derecho de Acceso:
              </strong>{" "}
              Saber qué datos personales suyos estamos tratando.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <strong className="text-[#215431] dark:text-emerald-400">
                Derecho de Rectificación:
              </strong>{" "}
              Solicitar la corrección de datos inexactos o incompletos.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <strong className="text-[#215431] dark:text-emerald-400">
                Derecho de Supresión (&quot;al Olvido&quot;):
              </strong>{" "}
              Solicitar la eliminación de sus datos cuando ya no sean necesarios.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <strong className="text-[#215431] dark:text-emerald-400">
                Derecho de Oposición:
              </strong>{" "}
              Oponerse al tratamiento de sus datos con fines comerciales o de perfilado.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <strong className="text-[#215431] dark:text-emerald-400">
                Derecho de Portabilidad:
              </strong>{" "}
              Recibir sus datos en formato estructurado de uso común.
            </div>
            <div className="rounded-lg border border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <strong className="text-[#215431] dark:text-emerald-400">
                Derecho a la Limitación:
              </strong>{" "}
              Solicitar la limitación del tratamiento en casos específicos previstos por la ley.
            </div>
          </div>

          <div className="pt-2 text-[11px]">
            <p>
              Para ejercer cualquiera de estos derechos, basta con enviar una comunicación por escrito acreditando su identidad a:
            </p>
            <p className="mt-1 font-semibold text-[#215431] dark:text-emerald-400">
              Correo:{" "}
              <a href="mailto:privacidad@superbarrio.es" className="underline">
                privacidad@superbarrio.es
              </a>{" "}
              (Asunto: &quot;Ejercicio Derechos RGPD&quot;)
            </p>
            <p className="mt-0.5">
              Correo postal: {COMPANY_INFO.legalName}, {COMPANY_INFO.streetAddress}, {COMPANY_INFO.postalCode} {COMPANY_INFO.city}, {COMPANY_INFO.country}.
            </p>
          </div>
        </section>

        {/* Section 7: AEPD */}
        <section className="flex items-start gap-3 rounded-xl border border-[#E5E9ED] bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div className="space-y-1">
            <h4 className="font-bold text-[#1B281E] dark:text-white">
              Derecho a Reclamar ante la Autoridad de Control (AEPD)
            </h4>
            <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
              Si considera que el tratamiento de sus datos personales infringe la normativa o que no hemos atendido debidamente sus derechos, tiene derecho a presentar una reclamación ante la{" "}
              <strong>Agencia Española de Protección de Datos (AEPD)</strong> a través de su sede electrónica en{" "}
              <a
                href="https://www.aepd.es"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#2C6E40] underline"
              >
                www.aepd.es
              </a>{" "}
              o por correo postal en C/ Jorge Juan, 6, 28001 Madrid.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
