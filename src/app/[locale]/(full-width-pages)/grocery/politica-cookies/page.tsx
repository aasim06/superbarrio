"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { Cookie, ShieldCheck, ArrowLeft, Settings, CheckCircle2, AlertCircle } from "lucide-react";
import { openCookieSettings } from "@/components/grocery/CookieConsentBanner";
import { COMPANY_INFO } from "@/config/company";

export default function PoliticaCookiesPage() {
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
            <Cookie className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1B281E] dark:text-white sm:text-2xl">
              {isEs ? "Política de Cookies" : "Cookie Policy"}
            </h1>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-gray-400">
              {isEs
                ? "Actualizado conforme a las directrices de la AEPD y el RGPD (UE 2016/679)"
                : "Compliant with Spanish AEPD guidelines and EU GDPR 2016/679"}
            </p>
          </div>
        </div>

        {/* Quick action bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/50">
          <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-gray-300">
            <ShieldCheck className="h-4 w-4 text-[#2C6E40] dark:text-emerald-400" />
            <span>{isEs ? "Puedes modificar tus consentimientos en cualquier momento:" : "You can change your consent at any time:"}</span>
          </div>
          <button
            type="button"
            onClick={openCookieSettings}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2C6E40] hover:bg-[#215431] px-4 text-xs font-medium text-white cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>{isEs ? "Abrir Panel de Cookies" : "Open Cookie Settings"}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6 space-y-5 text-xs leading-relaxed text-[#475569] dark:text-gray-300">
        {/* Section 1 */}
        <section className="space-y-3 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#1B281E] dark:text-white">
            <span>1. ¿Qué son las Cookies?</span>
          </h2>
          <p>
            Una cookie es un pequeño fichero de texto que los sitios web descargan en su dispositivo (ordenador, tablet o smartphone) al visitarlos. Las cookies permiten a una página web, entre otras cosas, almacenar y recuperar información sobre los hábitos de navegación de un usuario o de su equipo y, dependiendo de la información que contengan y de la forma en que utilice su equipo, pueden utilizarse para reconocer al usuario.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-4 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
            2. Tipos de Cookies que Utiliza SuperBarrio
          </h2>
          <p>
            En cumplimiento del artículo 22 de la Ley 34/2002, de 11 de julio, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), y de la Guía sobre el uso de cookies de la Agencia Española de Protección de Datos (AEPD), le informamos de las categorías de cookies empleadas en este sitio:
          </p>

          <div className="space-y-3 pt-1">
            {/* Category A */}
            <div className="rounded-lg border border-[#2C6E40]/25 bg-[#DCE6DC]/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#215431] dark:text-emerald-300">A. Cookies Técnicas y Estrictamente Necesarias</span>
                <span className="rounded-md bg-[#DCE6DC] border border-[#2C6E40]/20 px-2 py-0.5 text-[10px] font-semibold text-[#215431] dark:bg-emerald-950 dark:text-emerald-300">
                  Exentas de consentimiento
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#475569] dark:text-gray-300">
                Son aquellas que permiten al usuario la navegación a través de la página web y la utilización de las diferentes opciones o servicios que en ella existen: controlar el tráfico y la comunicación de datos, identificar la sesión, acceder al carrito de compra de supermercado, realizar el proceso de compra de un pedido, gestionar el pago y almacenar contenidos.
              </p>
            </div>

            {/* Category B */}
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#1B281E] dark:text-white">B. Cookies Analíticas y de Medición</span>
                <span className="text-[10px] font-semibold text-[#6B7280] dark:text-gray-400">Requieren consentimiento</span>
              </div>
              <p className="mt-2 text-[11px] text-[#6B7280] dark:text-gray-400">
                Permiten al responsable de las mismas el seguimiento y análisis del comportamiento de los usuarios en los sitios web. La información recogida mediante este tipo de cookies se utiliza en la medición de la actividad del supermercado para introducir mejoras en función del análisis de los datos de uso que hacen los usuarios del servicio.
              </p>
            </div>

            {/* Category C */}
            <div className="rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] p-4 dark:border-gray-800 dark:bg-gray-800/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#1B281E] dark:text-white">C. Cookies de Personalización y Preferencias</span>
                <span className="text-[10px] font-semibold text-[#6B7280] dark:text-gray-400">Requieren consentimiento</span>
              </div>
              <p className="mt-2 text-[11px] text-[#6B7280] dark:text-gray-400">
                Permiten recordar información para que el usuario acceda al servicio con determinadas características que pueden diferenciar su experiencia de la de otros usuarios (por ejemplo, el idioma de navegación o la zona de entrega en {COMPANY_INFO.city}/{COMPANY_INFO.country}).
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Table of Cookies */}
        <section className="space-y-4 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
            3. Cuadro Detallado de Cookies Empleadas
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-[#E5E9ED] font-bold text-[#1B281E] dark:border-gray-800 dark:text-white">
                  <th className="py-2.5 px-3">Cookie</th>
                  <th className="py-2.5 px-3">Tipo / Titular</th>
                  <th className="py-2.5 px-3">Finalidad</th>
                  <th className="py-2.5 px-3">Duración</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9ED] text-[#6B7280] dark:divide-gray-800 dark:text-gray-400">
                <tr>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#215431] dark:text-emerald-400">sb_cookie_consent</td>
                  <td className="py-2.5 px-3">Técnica (Propia)</td>
                  <td className="py-2.5 px-3">Registra y almacena el consentimiento o rechazo de cookies del usuario.</td>
                  <td className="py-2.5 px-3">1 año</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#215431] dark:text-emerald-400">sb_cart_storage</td>
                  <td className="py-2.5 px-3">Técnica (Propia)</td>
                  <td className="py-2.5 px-3">Mantiene los alimentos y productos añadidos a la cesta de compra durante la sesión.</td>
                  <td className="py-2.5 px-3">Sesión / 30 días</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#215431] dark:text-emerald-400">NEXT_LOCALE</td>
                  <td className="py-2.5 px-3">Técnica (Propia)</td>
                  <td className="py-2.5 px-3">Guarda la preferencia lingüística del usuario (Español o Inglés).</td>
                  <td className="py-2.5 px-3">1 año</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#215431] dark:text-emerald-400">theme-mode</td>
                  <td className="py-2.5 px-3">Personalización (Propia)</td>
                  <td className="py-2.5 px-3">Guarda la preferencia de modo oscuro / claro de la interfaz.</td>
                  <td className="py-2.5 px-3">Persistente</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#215431] dark:text-emerald-400">sb_admin_session</td>
                  <td className="py-2.5 px-3">Técnica (Propia)</td>
                  <td className="py-2.5 px-3">Mantiene la sesión de los administradores y gestores del supermercado.</td>
                  <td className="py-2.5 px-3">7 días</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4: Browser Management */}
        <section className="space-y-4 rounded-xl border border-[#E5E9ED] bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-[#1B281E] dark:text-white">
            4. ¿Cómo Administrar o Desactivar Cookies en su Navegador?
          </h2>
          <p>
            Usted puede permitir, bloquear o eliminar las cookies instaladas en su equipo mediante la configuración de las opciones de su navegador de Internet. En caso de que no permita la instalación de cookies esenciales en su navegador, es posible que no pueda acceder a algunas de las secciones de nuestro supermercado online (como tramitar el pago o completar el pedido).
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[11px]">
            <li><strong>Google Chrome:</strong> Configuración &gt; Privacidad y seguridad &gt; Cookies y otros datos de sitios.</li>
            <li><strong>Mozilla Firefox:</strong> Opciones &gt; Privacidad y Seguridad &gt; Cookies y datos del sitio.</li>
            <li><strong>Apple Safari:</strong> Preferencias &gt; Privacidad &gt; Bloquear todas las cookies.</li>
            <li><strong>Microsoft Edge:</strong> Configuración &gt; Permisos de sitios &gt; Cookies y datos guardados.</li>
          </ul>
        </section>

        {/* Section 5: Legal Contact */}
        <section className="flex items-start gap-3 rounded-xl border border-[#2C6E40]/25 bg-[#DCE6DC]/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#2C6E40] dark:text-emerald-400" />
          <div className="space-y-1">
            <h4 className="font-bold text-[#1B281E] dark:text-white">Contacto sobre Privacidad</h4>
            <p className="text-[11px] text-[#475569] dark:text-gray-300">
              Para cualquier consulta sobre nuestra política de cookies y protección de datos, puede escribirnos a{" "}
              <a href="mailto:privacidad@superbarrio.es" className="font-semibold text-[#2C6E40] underline">
                privacidad@superbarrio.es
              </a>{" "}
              o contactar con {COMPANY_INFO.legalName} en {COMPANY_INFO.streetAddress}, {COMPANY_INFO.postalCode} {COMPANY_INFO.city}, {COMPANY_INFO.country}.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
