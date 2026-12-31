"use client";

import React from "react";
import { usePathname } from "@/i18n/navigation";
import { WhatsAppIcon } from "@/icons";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/utils/currency";

interface WhatsAppFloatingButtonProps {
  phoneNumber?: string;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  phoneNumber = "34632250561",
}) => {
  const pathname = usePathname();
  const t = useTranslations("grocery");
  const locale = useLocale();
  const { cart, total, discountAmount, promoCode, totalItems } = useGroceryCart();
  const [hasCookieConsent, setHasCookieConsent] = React.useState(true);

  React.useEffect(() => {
    const checkConsent = () => {
      try {
        const consent = localStorage.getItem("sb_cookie_consent");
        setHasCookieConsent(!!consent);
      } catch {
        setHasCookieConsent(true);
      }
    };
    checkConsent();
    window.addEventListener("sb_cookie_consent_updated", checkConsent);
    return () => window.removeEventListener("sb_cookie_consent_updated", checkConsent);
  }, []);

  if (pathname.includes("/checkout") || pathname.includes("/order-success") || !hasCookieConsent) {
    return null;
  }

  const generateWhatsAppUrl = () => {
    const cleanPhone = phoneNumber.replace(/^00/, "").replace(/\D/g, "") || "34632250561";
    let message = `*¡Hola SuperBarrio España!*\n`;
    if (cart.length > 0) {
      message += `Me gustaría confirmar y realizar el siguiente pedido:\n\n`;
      cart.forEach((item, index) => {
        message += `${index + 1}. *${item.name}* (${item.unit}) x ${item.quantity} = ${formatPrice(item.price * item.quantity, locale)}\n`;
      });
      if (discountAmount > 0) {
        message += `\n*Código Descuento Aplicado:* ${promoCode} (-${formatPrice(discountAmount, locale)})`;
      }
      message += `\n*Total a Pagar:* ${formatPrice(total, locale)}\n`;
      message += `\n¡Por favor confirmen la disponibilidad y hora estimada de reparto! Muchas gracias.`;
    } else {
      message += `Hola, me gustaría hacer una consulta o pedido directo de alimentos frescos.`;
    }

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div
      className={`fixed z-30 flex items-center ${
        totalItems > 0
          ? "bottom-[calc(142px+env(safe-area-inset-bottom,0px))]"
          : "bottom-[calc(82px+env(safe-area-inset-bottom,0px))]"
      } end-4 md:bottom-6 md:end-6`}
    >
      <a
        href={generateWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2C6E40] hover:bg-[#215431] px-3.5 sm:px-4 text-white shadow-[0_6px_20px_rgba(44,110,64,0.22)]"
        aria-label="WhatsApp SuperBarrio"
        title="WhatsApp SuperBarrio"
      >
        <WhatsAppIcon className="h-4.5 w-4.5 fill-current shrink-0" />
        <span className="hidden sm:inline text-xs font-medium">
          {t("whatsappOrder")}
        </span>
      </a>
    </div>
  );
};

export default WhatsAppFloatingButton;
