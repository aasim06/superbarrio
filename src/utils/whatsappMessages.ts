import { CustomerOrder } from "@/types/grocery";
import { formatPrice } from "@/utils/currency";
import { COMPANY_INFO } from "@/config/company";

export const SUPERBARRIO_WHATSAPP_NUMBER = COMPANY_INFO.whatsappNumber;

function formatPaymentMethodLabel(method: string | undefined, locale: string): string {
  const isEs = locale === "es";
  switch (method) {
    case "cod":
      return isEs
        ? "CONTRA REEMBOLSO (Efectivo / Datáfono al recibir)"
        : "CASH ON DELIVERY (Cash / Card at Door)";
    case "khata":
      return isEs ? "CRÉDITO MENSUAL B2B" : "B2B MONTHLY CREDIT";
    case "bizum":
      return "BIZUM";
    case "card":
      return isEs ? "TARJETA" : "CARD";
    default:
      return isEs ? "CONTRA REEMBOLSO" : "CASH ON DELIVERY";
  }
}

/**
 * 1. Client -> Company WhatsApp Message
 * Contains all items added to cart, name, phone, full address, pricing breakdown, and delivery request.
 */
export function formatClientToCompanyOrderMessage(
  order: CustomerOrder,
  locale = "es"
): string {
  const isEs = locale === "es";
  const dateStr = new Date(order.createdAt || Date.now()).toLocaleString(
    isEs ? "es-ES" : "en-US",
    { dateStyle: "short", timeStyle: "short" }
  );

  let msg = `🛍️ *NUEVO PEDIDO EN SUPERBARRIO ESPAÑA*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🔖 *Nº de Pedido:* #${order.orderId}\n`;
  msg += `📅 *Fecha:* ${dateStr}\n\n`;

  msg += `👤 *DATOS DEL CLIENTE:*\n`;
  msg += `• *Nombre:* ${order.customerName || "Cliente"}\n`;
  msg += `• *Teléfono:* ${order.phone}\n`;
  if (order.email) msg += `• *Email:* ${order.email}\n`;
  msg += `📍 *Dirección de Entrega:*\n${order.address}\n`;
  if (order.notes) msg += `📝 *Notas:* ${order.notes}\n`;
  msg += `\n🛒 *PRODUCTOS DEL PEDIDO (${order.items?.length || 0} artículos):*\n`;

  (order.items || []).forEach((item, idx) => {
    const itemName = (isEs ? item.name : item.nameEn) || item.name;
    const itemUnit = (isEs ? item.unit : item.unitEn) || item.unit;
    const lineTotal = formatPrice(item.price * item.quantity, locale);
    msg += `${idx + 1}. *${itemName}* (${itemUnit}) x ${item.quantity} = ${lineTotal}\n`;
  });

  msg += `\n💰 *RESUMEN DE PAGO:*\n`;
  msg += `• *Subtotal:* ${formatPrice(order.subtotal, locale)}\n`;
  if (order.discount && order.discount > 0) {
    msg += `• *Descuento${order.promoCode ? ` (${order.promoCode})` : ""}:* -${formatPrice(order.discount, locale)}\n`;
  }
  msg += `• *Gastos de Envío:* ${order.deliveryFee === 0 ? (isEs ? "GRATIS" : "FREE") : formatPrice(order.deliveryFee, locale)}\n`;
  msg += `💳 *TOTAL A PAGAR:* ${formatPrice(order.total, locale)}\n`;
  msg += `💵 *Método de Pago:* ${formatPaymentMethodLabel(order.paymentMethod, locale)}\n`;
  msg += `⚡ *Franja de Entrega:* ${order.deliverySlot || (isEs ? "Entrega Express (25-35 min)" : "Express Delivery")}\n\n`;

  msg += isEs
    ? `¡Por favor confirmen la disponibilidad y hora estimada de llegada! Muchas gracias.`
    : `Please confirm availability and estimated arrival time! Thank you.`;

  return msg;
}

/**
 * 2. Company -> Client WhatsApp Message ("Thanks for your order!")
 * Professional confirmation and gratitude message from SuperBarrio to the customer.
 */
export function formatCompanyToClientThanksMessage(
  order: CustomerOrder,
  locale = "es"
): string {
  const isEs = locale === "es";

  let msg = `🌿 *¡GRACIAS POR TU PEDIDO EN SUPERBARRIO!* 🌿\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  msg += `¡Hola *${order.customerName || "estimado/a cliente"}*! 👋\n\n`;
  msg += isEs
    ? `Hemos recibido tu pedido con éxito y nuestro equipo ya está preparando tus alimentos frescos de primera calidad. 🍎🥦🥖\n\n`
    : `We have successfully received your order and our team is already packing your premium fresh produce. 🍎🥦🥖\n\n`;

  msg += `🔖 *Nº de Pedido:* #${order.orderId}\n`;
  msg += `📍 *Dirección de Entrega:* ${order.address}\n`;
  msg += `⚡ *Tiempo Estimado de Entrega:* 25-35 minutos\n`;
  msg += `💳 *Total a Pagar:* ${formatPrice(order.total, locale)} (${formatPaymentMethodLabel(order.paymentMethod, locale)})\n\n`;

  msg += isEs
    ? `🛵 *Tu repartidor SuperBarrio saldrá en breve hacia tu dirección.*\n\n`
    : `🛵 *Your SuperBarrio express courier will depart shortly to your address.*\n\n`;

  msg += isEs
    ? `Si necesitas modificar algo o tienes alguna pregunta sobre tu entrega, puedes responder directamente a este mensaje de WhatsApp o llamarnos al ${COMPANY_INFO.whatsappDisplay}.\n\n`
    : `If you need to make any changes or have questions about delivery, feel free to reply directly to this chat or call us at ${COMPANY_INFO.whatsappDisplay}.\n\n`;

  msg += isEs
    ? `¡Muchas gracias por confiar en SuperBarrio España! 💚`
    : `Thank you for shopping with SuperBarrio Spain! 💚`;

  return msg;
}

/**
 * Generates direct wa.me URL for the client to send their order to the company
 */
export function getClientToCompanyWhatsAppUrl(
  order: CustomerOrder,
  companyPhone = SUPERBARRIO_WHATSAPP_NUMBER,
  locale = "es"
): string {
  const cleanPhone = companyPhone.replace(/^00/, "").replace(/\D/g, "");
  const msg = formatClientToCompanyOrderMessage(order, locale);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
}

/**
 * Generates direct wa.me URL for the company to reply to the client with the thank-you confirmation
 */
export function getCompanyToClientWhatsAppUrl(
  order: CustomerOrder,
  locale = "es"
): string {
  const cleanPhone = (order.phone || "").replace(/^00/, "").replace(/\D/g, "");
  const msg = formatCompanyToClientThanksMessage(order, locale);
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}` : "";
}

/**
 * Automated WhatsApp status notification sent to customer when Admin updates order fulfillment stage.
 */
export function formatOrderStatusUpdateMessage(
  order: CustomerOrder,
  status: CustomerOrder["status"],
  locale = "es",
): string {
  const isEs = locale === "es";
  const trackingUrl = `${COMPANY_INFO.siteUrl}/es/grocery/order-success?orderId=${encodeURIComponent(order.orderId)}`;
  const customer = order.customerName || (isEs ? "cliente" : "customer");

  switch (status) {
    case "packing":
      return isEs
        ? `📦 *SuperBarrio Valencia — Pedido #${order.orderId}*\n\n¡Hola *${customer}*! Tu compra ya se está *preparando en nuestro almacén* con control de frescura y cadena de frío.\n\n🔎 Sigue tu pedido en vivo:\n${trackingUrl}`
        : `📦 *SuperBarrio Valencia — Order #${order.orderId}*\n\nHi *${customer}*! Your groceries are now *packing in our warehouse* with active cold-chain care.\n\n🔎 Track live status:\n${trackingUrl}`;

    case "on_the_way":
      return isEs
        ? `🛵 *SuperBarrio Valencia — ¡Pedido #${order.orderId} en camino!*\n\n¡Hola *${customer}*! Nuestro repartidor ya va en furgoneta refrigerada hacia *${order.address}*.\n💳 Método de pago: ${formatPaymentMethodLabel(order.paymentMethod, "es")} (*${formatPrice(order.total, "es")}*).\n\n🔎 Ver estado en vivo:\n${trackingUrl}`
        : `🛵 *SuperBarrio Valencia — Order #${order.orderId} is On the Way!*\n\nHi *${customer}*! Our courier is on the way to *${order.address}*.\n💳 Payment: ${formatPaymentMethodLabel(order.paymentMethod, "en")} (*${formatPrice(order.total, "en")}*).\n\n🔎 Live tracking:\n${trackingUrl}`;

    case "delivered":
      return isEs
        ? `✅ *SuperBarrio Valencia — Pedido #${order.orderId} entregado*\n\n¡Muchas gracias por tu compra, *${customer}*! Esperamos que disfrutes tus productos frescos.\n📞 Atención al cliente: ${COMPANY_INFO.whatsappDisplay}`
        : `✅ *SuperBarrio Valencia — Order #${order.orderId} Delivered*\n\nThank you for shopping with SuperBarrio Valencia, *${customer}*! Enjoy your fresh groceries.\n📞 Support: ${COMPANY_INFO.whatsappDisplay}`;

    case "placed":
    default:
      return formatCompanyToClientThanksMessage(order, locale);
  }
}
