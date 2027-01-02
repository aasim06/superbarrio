/**
 * WhatsApp SSE API Route
 *
 * GET  → Server-Sent Events stream for real-time QR/status updates (Admin only)
 * POST → Control actions: connect / disconnect / logout / status / send (Admin only)
 */

import { NextRequest, NextResponse } from "next/server";
import {
  connect,
  disconnect,
  subscribe,
  getState,
  sendWhatsAppMessage,
} from "@/lib/whatsapp";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const encoder = new TextEncoder();
  let cleanupStream: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;

      const teardown = () => {
        if (closed) return;
        closed = true;
        unsubscribe();
        clearInterval(keepAlive);
      };

      const send = (data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`),
          );
        } catch {
          teardown();
        }
      };

      const unsubscribe = subscribe((state) => {
        send(state);
      });

      const keepAlive = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          teardown();
        }
      }, 25_000);

      cleanupStream = teardown;
    },

    cancel() {
      cleanupStream?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    const action = body?.action as string;

    switch (action) {
      case "connect":
        await connect();
        return Response.json({
          ok: true,
          message: "Connecting…",
          state: getState(),
        });

      case "disconnect":
        await disconnect(false);
        return Response.json({
          ok: true,
          message: "Disconnected",
          state: getState(),
        });

      case "logout":
        await disconnect(true);
        return Response.json({
          ok: true,
          message: "Logged out & credentials cleared",
          state: getState(),
        });

      case "status":
        return Response.json({ ok: true, state: getState() });

      case "send": {
        const to = body?.to as string;
        const message = body?.message as string;
        if (!to || !message) {
          return Response.json(
            { ok: false, error: "Missing 'to' or 'message'" },
            { status: 400 },
          );
        }
        const result = await sendWhatsAppMessage(to, message);
        return Response.json({
          ok: result.success,
          error: result.error,
        });
      }

      default:
        return Response.json(
          { ok: false, error: `Unknown action: ${action}` },
          { status: 400 },
        );
    }
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Invalid request",
      },
      { status: 400 },
    );
  }
}
