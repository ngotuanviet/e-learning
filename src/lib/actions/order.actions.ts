'use server'
import Order from "@/app/database/order.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateOrderParams } from "@/types";

export async function createOrder(params: TCreateOrderParams): Promise<{ success: boolean, message: string, order?: TCreateOrderParams }> {
  try {
    await connectMongo();
    const newOrder = await Order.create(params);
    console.log("Mua đơn hàng :", newOrder);
    return {
      success: true,
      message: "Mua thành công",
      order: JSON.parse(JSON.stringify(newOrder))
    }

  } catch (error) {
    console.error("Error creating order:", error);
    return {
      success: true,
      message: "Mua thành công",

    }
  }
}

