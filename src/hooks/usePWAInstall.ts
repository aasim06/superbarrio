"use client";

import { useCallback, useEffect, useState } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __sbDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function openPwaInstallGuide() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-pwa-install-guide"));
  }
}

/**
 * Shared PWA installation hook for Android native prompt and iOS Home Screen instructions.
 */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window !== "undefined"
        ? window.__sbDeferredInstallPrompt || null
        : null,
    );

  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === "undefined") return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      nav.standalone === true ||
      window.matchMedia("(display-mode: standalone)").matches
    );
  });

  useEffect(() => {
    const syncPrompt = () => {
      if (window.__sbDeferredInstallPrompt) {
        setDeferredPrompt(window.__sbDeferredInstallPrompt);
      }
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__sbDeferredInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const onAppInstalled = () => {
      window.__sbDeferredInstallPrompt = null;
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    const mql = window.matchMedia("(display-mode: standalone)");
    const onDisplayChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsStandalone(true);
    };

    window.addEventListener("sb-pwa-prompt-ready", syncPrompt);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    mql.addEventListener("change", onDisplayChange);

    return () => {
      window.removeEventListener("sb-pwa-prompt-ready", syncPrompt);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
      mql.removeEventListener("change", onDisplayChange);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    const promptEvent =
      deferredPrompt ||
      (typeof window !== "undefined"
        ? window.__sbDeferredInstallPrompt || null
        : null);

    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === "accepted") {
          setIsStandalone(true);
        }
      } finally {
        if (typeof window !== "undefined") {
          window.__sbDeferredInstallPrompt = null;
        }
        setDeferredPrompt(null);
      }
      return true;
    }

    openPwaInstallGuide();
    return false;
  }, [deferredPrompt]);

  return {
    isStandalone,
    canPromptNatively: Boolean(deferredPrompt),
    triggerInstall,
    openInstallGuide: openPwaInstallGuide,
  };
}
