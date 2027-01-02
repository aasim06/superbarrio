import { NextRequest, NextResponse } from "next/server";
import { getOrders, createOrder, updateOrderStatus } from "@/lib/firebase/db";
import { CreateOrderSchema } from "@/lib/validations/grocery";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";
import {
  formatClientToCompanyOrderMessage,
  formatCompanyToClientThanksMessage,
  formatOrderStatusUpdateMessage,
  SUPERBARRIO_WHATSAPP_NUMBER,
} from "@/utils/whatsappMessages";
import { z } from "zod";

export const dynamic = "force-dynamic";

const UpdateStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["placed", "packing", "on_the_way", "delivered"]),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSessionFromRequest(request);
    const { searchParams } = new URL(request.url);
    const orderIdParam = searchParams.get("orderId")?.trim();
    const orderIdsParam = searchParams.get("orderIds")?.trim();
    const emailParam = searchParams.get("email")?.toLowerCase().trim();

    if (session) {
      const orders = await getOrders();
      return NextResponse.json(
        { success: true, data: orders },
        { headers: { "Cache-Control": "no-store, max-age=0" } },
      );
    }

    if (orderIdParam || orderIdsParam || emailParam) {
      const allOrders = await getOrders();
      const idSet = new Set(
        (orderIdsParam ? orderIdsParam.split(",") : [])
          .concat(orderIdParam ? [orderIdParam] : [])
          .map((s) => s.trim())
          .filter(Boolean),
      );
      const filtered = allOrders.filter((o) => {
        if (idSet.size > 0 && idSet.has(o.orderId)) return true;
        if (emailParam && o.email && o.email.toLowerCase().trim() === emailParam) {
          return true;
        }
        return false;
      });

      return NextResponse.json(
        { success: true, data: filtered },
        { headers: { "Cache-Control": "no-store, max-age=0" } },
      );
    }

    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parseResult = CreateOrderSchema.safeParse(json);

    if (!parseResult.success) {
      return NextResponse.json(
        { success: false, errors: parseResult.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    // SERVER-ONLY CALCULATION & VERIFICATION
    const order = await createOrder(parseResult.data);

    // Automated 2-Way WhatsApp Notifications via Baileys
    try {
      if (order.phone) {
        await sendWhatsAppMessage(
          order.phone,
          formatCompanyToClientThanksMessage(order, "es"),
        );
      }
      await sendWhatsAppMessage(
        SUPERBARRIO_WHATSAPP_NUMBER,
        formatClientToCompanyOrderMessage(order, "es"),
      );
    } catch (waErr) {
      console.warn("Background WhatsApp dispatch note:", waErr);
    }

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to process order";
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const json = await request.json();
    const parseResult = UpdateStatusSchema.safeParse(json);

    if (!parseResult.success) {
      return NextResponse.json(
        { success: false, errors: parseResult.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const updated = await updateOrderStatus(
      parseResult.data.orderId,
      parseResult.data.status,
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 },
      );
    }

    let whatsappNotified = false;
    if (
      updated.phone &&
      (parseResult.data.status === "packing" ||
        parseResult.data.status === "on_the_way" ||
        parseResult.data.status === "delivered")
    ) {
      try {
        const waRes = await sendWhatsAppMessage(
          updated.phone,
          formatOrderStatusUpdateMessage(updated, parseResult.data.status, "es"),
        );
        whatsappNotified = waRes.success;
      } catch (waErr) {
        console.warn("Order status WhatsApp notification note:", waErr);
      }
    }

    return NextResponse.json({
      success: true,
      data: updated,
      whatsappNotified,
    });
  } catch (error) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order status" },
      { status: 500 },
    );
  }
}
