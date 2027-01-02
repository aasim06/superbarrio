"use client";

import { useCallback, useEffect, useState } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallPlatform = "ios" | "android" | "desktop";
export type InstallBrowser = "safari" | "chrome" | "other";

export interface InstallEnvironment {
  platform: InstallPlatform;
  browser: InstallBrowser;
  isInAppBrowser: boolean;
}

const DEFAULT_ENV: InstallEnvironment = {
  platform: "desktop",
  browser: "other",
  isInAppBrowser: false,
};

function detectInstallEnvironment(): InstallEnvironment {
  if (typeof window === "undefined") return DEFAULT_ENV;
  const ua = window.navigator.userAgent || "";
  const isTouchMac =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  const isIos = /iphone|ipad|ipod/i.test(ua) || isTouchMac;
  const isAndroid = /android/i.test(ua);

  const platform: InstallPlatform = isIos
    ? "ios"
    : isAndroid
      ? "android"
      : "desktop";

  const isInAppBrowser =
    /WhatsApp|Instagram|FBAN|FBAV|FBSN|BytedanceWebview|musical_ly|LinkedInApp|Snapchat|Line\/|MicroMessenger|Twitter/i.test(
      ua,
    );

  let browser: InstallBrowser = "other";
  if (isIos) {
    if (/CriOS/i.test(ua)) {
      browser = "chrome";
    } else if (!/FxiOS|EdgiOS|OPiOS/i.test(ua) && /Safari/i.test(ua)) {
      browser = "safari";
    }
  } else if (/Chrome|Chromium/i.test(ua) && !/Edg|OPR|SamsungBrowser/i.test(ua)) {
    browser = "chrome";
  } else if (/Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR/i.test(ua)) {
    browser = "safari";
  }

  return { platform, browser, isInAppBrowser };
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
 * Shared PWA installation hook for Android/Desktop native prompt and platform-smart install guidance.
 */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window !== "undefined"
        ? window.__sbDeferredInstallPrompt || null
        : null,
    );

  const [env, setEnv] = useState<InstallEnvironment>(DEFAULT_ENV);

  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === "undefined") return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      nav.standalone === true ||
      window.matchMedia("(display-mode: standalone)").matches
    );
  });

  useEffect(() => {
    setEnv(detectInstallEnvironment());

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
    platform: env.platform,
    browser: env.browser,
    isInAppBrowser: env.isInAppBrowser,
    triggerInstall,
    openInstallGuide: openPwaInstallGuide,
  };
}
