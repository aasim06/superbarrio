"use client";

import React from "react";
import { usePathname } from "@/i18n/navigation";
import { GroceryCartProvider } from "@/context/GroceryCartContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import GroceryHeader from "@/components/grocery/GroceryHeader";
import GroceryFooter from "@/components/grocery/GroceryFooter";
import SmoothScrollProvider from "@/components/grocery/SmoothScrollProvider";
import GroceryOverlays from "@/components/grocery/GroceryOverlays";
import { Toaster } from "sonner";

export default function GroceryLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isCheckoutRoute =
    pathname.includes("/checkout") || pathname.includes("/order-success");

  return (
    <SmoothScrollProvider>
      <CustomerAuthProvider>
        <GroceryCartProvider>
          <div
            style={{ fontFamily: "var(--font-hanken-grotesk), system-ui, sans-serif" }}
            className={`sb-flat flex min-h-screen flex-col bg-[#F8FAF9] text-[#172033] antialiased selection:bg-[#009B59] selection:text-white dark:bg-[#0B1220] dark:text-white print:min-h-0 print:bg-white print:text-[#172033] ${
              isCheckoutRoute
                ? ""
                : "pb-[calc(72px+env(safe-area-inset-bottom,0px))] md:pb-0 print:pb-0"
            }`}
          >
            <GroceryHeader />
            <main className="flex-1">{children}</main>
            <div className="print:hidden">
              <GroceryOverlays />
              <Toaster
                richColors
                position="top-right"
                closeButton
                toastOptions={{
                  style: {
                    boxShadow: "none",
                    border: "1px solid #E5E9ED",
                    borderRadius: "8px",
                    fontFamily: "var(--font-hanken-grotesk), system-ui, sans-serif",
                  },
                }}
              />
            </div>
            <GroceryFooter />
          </div>
        </GroceryCartProvider>
      </CustomerAuthProvider>
    </SmoothScrollProvider>
  );
}
