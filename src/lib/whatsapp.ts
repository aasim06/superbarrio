/**
 * WhatsApp Baileys Connection Manager
 *
 * Manages a singleton WhatsApp Web connection using @whiskeysockets/baileys.
 * Shares runtime state on globalThis across Next.js route bundles and auto-reconnects
 * when persisted credentials exist on disk.
 */

import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  WASocket,
  ConnectionState,
  fetchLatestBaileysVersion,
} from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import fs from "fs";
import path from "path";
import QRCode from "qrcode";

// ─── Types ───────────────────────────────────────────────────────────
export type WhatsAppStatus =
  | "disconnected"
  | "connecting"
  | "qr"
  | "connected"
  | "error";

export interface WhatsAppState {
  status: WhatsAppStatus;
  qrCode: string | null;
  user: {
    id: string;
    name: string;
  } | null;
  error: string | null;
}

type Listener = (state: WhatsAppState) => void;

interface WhatsAppRuntime {
  sock: WASocket | null;
  currentState: WhatsAppState;
  listeners: Set<Listener>;
  reconnectTimer: ReturnType<typeof setTimeout> | null;
  autoBootAttempted: boolean;
}

const globalForWa = globalThis as unknown as {
  __sbWhatsappRuntime?: WhatsAppRuntime;
};

if (!globalForWa.__sbWhatsappRuntime) {
  globalForWa.__sbWhatsappRuntime = {
    sock: null,
    currentState: {
      status: "disconnected",
      qrCode: null,
      user: null,
      error: null,
    },
    listeners: new Set<Listener>(),
    reconnectTimer: null,
    autoBootAttempted: false,
  };
}

const runtime = globalForWa.__sbWhatsappRuntime;
const AUTH_DIR = path.join(process.cwd(), ".whatsapp-auth");
const CREDS_FILE = path.join(AUTH_DIR, "creds.json");

function broadcast(state: WhatsAppState) {
  runtime.currentState = state;
  runtime.listeners.forEach((fn) => {
    try {
      fn(state);
    } catch {
      runtime.listeners.delete(fn);
    }
  });
}

function clearReconnectTimer() {
  if (runtime.reconnectTimer) {
    clearTimeout(runtime.reconnectTimer);
    runtime.reconnectTimer = null;
  }
}

/**
 * Automatically reconnect WhatsApp once on runtime startup if saved credentials exist.
 */
export function ensureAutoConnect(): void {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (runtime.autoBootAttempted) return;
  runtime.autoBootAttempted = true;

  if (
    runtime.currentState.status === "disconnected" &&
    fs.existsSync(CREDS_FILE)
  ) {
    void connect();
  }
}

// ─── Public API ──────────────────────────────────────────────────────

/** Subscribe to state changes; returns an unsubscribe function. */
export function subscribe(fn: Listener): () => void {
  ensureAutoConnect();
  runtime.listeners.add(fn);
  fn(runtime.currentState);
  return () => {
    runtime.listeners.delete(fn);
  };
}

/** Return the current snapshot without subscribing. */
export function getState(): WhatsAppState {
  ensureAutoConnect();
  return runtime.currentState;
}

/** Start or restart the WhatsApp connection. */
export async function connect(): Promise<void> {
  if (
    (runtime.currentState.status === "connected" && runtime.sock) ||
    runtime.currentState.status === "connecting"
  ) {
    return;
  }

  clearReconnectTimer();

  if (runtime.sock) {
    try {
      runtime.sock.end(undefined);
    } catch {
      /* ignore */
    }
    runtime.sock = null;
  }

  broadcast({
    status: "connecting",
    qrCode: null,
    user: null,
    error: null,
  });

  try {
    const { state: authState, saveCreds } =
      // eslint-disable-next-line react-hooks/rules-of-hooks
      await useMultiFileAuthState(AUTH_DIR);

    const { version } = await fetchLatestBaileysVersion();

    const socket = makeWASocket({
      version,
      auth: authState,
      printQRInTerminal: false,
      browser: ["SuperBarrio Admin", "Chrome", "1.0.0"],
      generateHighQualityLinkPreview: false,
    });
    runtime.sock = socket;

    socket.ev.on("connection.update", async (update: Partial<ConnectionState>) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        try {
          const dataUri = await QRCode.toDataURL(qr, {
            width: 320,
            margin: 2,
            color: { dark: "#1B281E", light: "#ffffff" },
          });
          broadcast({
            status: "qr",
            qrCode: dataUri,
            user: null,
            error: null,
          });
        } catch {
          /* next QR event will arrive */
        }
      }

      if (connection === "close") {
        const boom = lastDisconnect?.error as Boom | undefined;
        const statusCode = boom?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

        if (shouldReconnect) {
          broadcast({
            status: "connecting",
            qrCode: null,
            user: null,
            error: null,
          });
          clearReconnectTimer();
          runtime.reconnectTimer = setTimeout(() => {
            runtime.reconnectTimer = null;
            void connect();
          }, 3000);
        } else {
          clearReconnectTimer();
          broadcast({
            status: "disconnected",
            qrCode: null,
            user: null,
            error: "Logged out from WhatsApp",
          });
          runtime.sock = null;
        }
      } else if (connection === "open") {
        clearReconnectTimer();
        const me = runtime.sock?.user;
        broadcast({
          status: "connected",
          qrCode: null,
          user: me
            ? {
                id: me.id,
                name: me.name ?? me.id.split("@")[0],
              }
            : null,
          error: null,
        });
      }
    });

    socket.ev.on("creds.update", saveCreds);
  } catch (err) {
    broadcast({
      status: "error",
      qrCode: null,
      user: null,
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
}

/** Disconnect and optionally log out (clear credentials). */
export async function disconnect(logout = false): Promise<void> {
  clearReconnectTimer();
  runtime.autoBootAttempted = true;

  if (runtime.sock) {
    try {
      if (logout) {
        await runtime.sock.logout();
      } else {
        runtime.sock.end(undefined);
      }
    } catch {
      /* ignore */
    }
    runtime.sock = null;
  }

  if (logout) {
    const fsp = await import("fs/promises");
    try {
      await fsp.rm(AUTH_DIR, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
  }

  broadcast({
    status: "disconnected",
    qrCode: null,
    user: null,
    error: null,
  });
}

/** Send a text message to a given phone number (international format e.g. 34632250561). */
export async function sendWhatsAppMessage(
  toPhone: string,
  text: string,
): Promise<{ success: boolean; error?: string }> {
  ensureAutoConnect();

  if (!runtime.sock || runtime.currentState.status !== "connected") {
    return { success: false, error: "WhatsApp socket is not connected" };
  }

  try {
    const cleanNumber = toPhone.replace(/^00/, "").replace(/\D/g, "");
    if (!cleanNumber) {
      return { success: false, error: "Invalid phone number" };
    }
    const jid = `${cleanNumber}@s.whatsapp.net`;
    await runtime.sock.sendMessage(jid, { text });
    return { success: true };
  } catch (err) {
    console.error("sendWhatsAppMessage error:", err);
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to send WhatsApp message",
    };
  }
}
