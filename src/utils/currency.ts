export function getCurrencySymbol(_locale?: string): string {
  return "€";
}

export function formatPrice(amount: number, locale?: string): string {
  if (locale === "es") {
    // Spanish format with non-breaking space before € so numbers and symbol never split across lines
    return `${amount.toFixed(2).replace(".", ",")}\u00A0€`;
  }
  // English format for Spain euro store: "€1.85"
  return `€${amount.toFixed(2)}`;
}

export function formatCompactCurrency(
  amount: number,
  locale?: string,
): string {
  if (locale === "es") {
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1).replace(".", ",")}k\u00A0€`;
    }
    return `${Math.round(amount).toLocaleString("es-ES")}\u00A0€`;
  }
  if (amount >= 1000) {
    return `€${(amount / 1000).toFixed(1)}k`;
  }
  return `€${Math.round(amount).toLocaleString("en-US")}`;
}
