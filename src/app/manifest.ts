import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SuperBarrio España · Supermercado",
    short_name: "SuperBarrio",
    description:
      "Supermercado online en España con alimentos frescos de huerta directos a tu puerta en 25 minutos.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#E8EFE8",
    theme_color: "#2C6E40",
    orientation: "portrait",
    categories: ["shopping", "food", "lifestyle"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
