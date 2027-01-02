"use client";

import React, { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";
import type { BeforeInstallPromptEvent } from "@/hooks/usePWAInstall";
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

  // Capture Chrome/Android install prompt early before dynamic overlays mount
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      window.__sbDeferredInstallPrompt = e as BeforeInstallPromptEvent;
      window.dispatchEvent(new CustomEvent("sb-pwa-prompt-ready"));
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  return (
    <SmoothScrollProvider>
      <CustomerAuthProvider>
        <GroceryCartProvider>
          <div
            style={{
              fontFamily: "var(--font-onest), var(--font-hanken-grotesk), system-ui, sans-serif",
            }}
            className={`sb-botanical relative flex min-h-screen w-full min-w-0 overflow-x-clip flex-col bg-[#E8EFE8] text-[#1B281E] antialiased selection:bg-[#2C6E40] selection:text-white dark:bg-[#0B1220] dark:text-white print:min-h-0 print:bg-white print:text-[#172033] ${
              isCheckoutRoute
                ? ""
                : "pb-[calc(88px+env(safe-area-inset-bottom,0px))] md:pb-0 print:pb-0"
            }`}
          >
            {/* Subtle Botanical 25% Radial Glow Atmosphere */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-0 opacity-90 dark:opacity-25 print:hidden"
              style={{
                background:
                  "radial-gradient(circle at 86% 10%, rgba(126, 154, 128, 0.30) 0%, transparent 48%), radial-gradient(circle at 12% 72%, rgba(126, 154, 128, 0.24) 0%, transparent 52%), radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.35) 0%, transparent 65%)",
              }}
            />
            <GroceryHeader />
            <main className="relative z-10 flex-1 w-full min-w-0">{children}</main>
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
