/**
 * Canonical company, legal, and contact metadata for SuperBarrio Valencia.
 * Used across storefront metadata, JSON-LD, receipts, WhatsApp messages, and legal pages.
 */
export const COMPANY_INFO = {
  brandName: "SuperBarrio",
  legalName: "SUPERMERCADO DEL BARRIO SL",
  cif: "B26695643",
  streetAddress: "CL/ Martín el Humano nº 11",
  postalCode: "46008",
  city: "Valencia",
  province: "Valencia",
  country: "España",
  registroMercantil:
    "Registro Mercantil de Valencia, Tomo 8.941, Folio 120, Hoja V-40401",
  iban: "ES91 2100 0418 4502 0005 1234",
  landlinePhone: "+34 962 455 939",
  whatsappNumber: (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "34632250561"
  ).replace(/\D/g, ""),
  whatsappDisplay: "+34 632 250 561",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "pedidos@superbarrio.es",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://superbarrio.es",
  geo: {
    latitude: 39.4699,
    longitude: -0.3763,
  },
} as const;
