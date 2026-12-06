import Coupon from "@/app/database/coupon.model";
import Order from "@/app/database/order.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { EOrderStatus } from "@/types/enums";
import { NextResponse } from "next/server";

interface SePayWebhookPayload {
  id?: number;
  gateway?: string;
  transactionDate?: string;
  accountNumber?: string;
  code?: string | null;
  content?: string;
  description?: string;
  transferType?: "in" | "out";
  transferAmount?: number;
  accumulated?: number;
  subAccount?: string | null;
  referenceCode?: string;
}

function extractOrderCode(payload: SePayWebhookPayload): string | null {
  const rawText = `${payload.code || ""} ${payload.content || ""} ${payload.description || ""}`;
  const match = rawText.match(/DH-?\d{4,10}/i);
  if (!match) return null;
  const cleaned = match[0].toUpperCase();
  return cleaned.startsWith("DH-") ? cleaned : cleaned.replace(/^DH/, "DH-");
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.SEPAY_API_KEY;
    if (apiKey) {
      const authHeader = req.headers.get("authorization") || "";
      const token = authHeader.replace(/^Apikey\s+/i, "").trim();
      if (token !== apiKey) {
        return NextResponse.json(
          { success: false, message: "Unauthorized" },
          { status: 401 }
        );
      }
    }

    const payload = (await req.json()) as SePayWebhookPayload;

    if (payload.transferType && payload.transferType !== "in") {
      return NextResponse.json({
        success: true,
        message: "Ignored outgoing transfer",
      });
    }

    const orderCode = extractOrderCode(payload);
    if (!orderCode) {
      return NextResponse.json(
        { success: false, message: "Order code not found in transfer content" },
        { status: 400 }
      );
    }

    await connectMongo();

    const order = await Order.findOne({ code: orderCode });
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    if (order.status === EOrderStatus.COMPLETED) {
      return NextResponse.json({
        success: true,
        message: "Order already completed",
      });
    }

    const transferAmount = Number(payload.transferAmount || 0);
    if (transferAmount < Number(order.total || 0)) {
      return NextResponse.json(
        { success: false, message: "Insufficient transfer amount" },
        { status: 400 }
      );
    }

    // Atomic transition from PENDING -> COMPLETED to avoid duplicate processing
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, status: EOrderStatus.PENDING },
      { status: EOrderStatus.COMPLETED },
      { returnDocument: "after" }
    );

    if (!updatedOrder) {
      return NextResponse.json({
        success: true,
        message: "Order already processed",
      });
    }

    if (updatedOrder.user && updatedOrder.course) {
      await User.findByIdAndUpdate(updatedOrder.user, {
        $addToSet: { courses: updatedOrder.course },
      });
    }

    if (updatedOrder.coupon) {
      await Coupon.findByIdAndUpdate(updatedOrder.coupon, {
        $inc: { used: 1 },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Payment confirmed",
      orderCode: updatedOrder.code,
    });
  } catch (error) {
    console.error("SePay webhook error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
