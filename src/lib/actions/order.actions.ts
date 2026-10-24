'use server';

import Course from "@/app/database/course.model";
import Order from "@/app/database/order.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateOrderParams, TGetAllOrderParams, TUpdateOrderParams } from "@/types";
import { EOrderStatus } from "@/types/enums";
import { revalidatePath } from "next/cache";

export async function createOrder(params: TCreateOrderParams): Promise<{
  success: boolean;
  message: string;
  order?: TCreateOrderParams;
}> {
  try {
    await connectMongo();
    const newOrder = await Order.create(params);
    console.log("Mua đơn hàng :", newOrder);
    return {
      success: true,
      message: "Mua thành công",
      order: JSON.parse(JSON.stringify(newOrder)),
    };
  } catch (error) {
    console.error("Error creating order:", error);
    return {
      success: false,
      message: "Mua thất bại",
    };
  }
}

export async function getOrdersAll(params: TGetAllOrderParams): Promise<{
  success: boolean;
  message?: string;
  orders: any[];
  total?: number;
}> {
  try {
    await connectMongo();
    // Đảm bảo model Course và User đã được nạp cho populate
    void Course;
    void User;

    const { page = 1, limit = 10, search, status } = params || {};
    const skip = (page - 1) * limit;
    const query: any = {};

    if (search) {
      query.code = { $regex: search, $options: "i" };
    }

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate({ path: "course", select: "_id title price image" })
      .populate({ path: "user", select: "_id name email avatar" })
      .populate({ path: "coupon", select: "_id code discount" })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Order.countDocuments(query);

    return {
      success: true,
      orders: JSON.parse(JSON.stringify(orders)),
      total,
    };
  } catch (error: any) {
    console.error("Error fetching orders:", error);
    return {
      success: false,
      message: error?.message || "Không thể lấy danh sách đơn hàng",
      orders: [],
    };
  }
}

export async function updateOrderStatus({
  code,
  status,
  path,
}: TUpdateOrderParams): Promise<{ success: boolean; message: string }> {
  try {
    await connectMongo();
    const findOrder = await Order.findOne({ code: code });
    if (!findOrder) {
      return { success: false, message: "Không tìm thấy đơn hàng" };
    }

    findOrder.status = status || findOrder.status;
    await findOrder.save();

    // Nếu đơn hàng được duyệt hoàn thành: cấp khóa học cho học viên
    if (status === EOrderStatus.COMPLETED && findOrder.user && findOrder.course) {
      await User.findByIdAndUpdate(findOrder.user, {
        $addToSet: { courses: findOrder.course },
      });
    }

    // Nếu đơn hàng bị từ chối/hủy sau khi đã hoàn thành: có thể gỡ khóa học nếu cần
    if (status === EOrderStatus.CANCELED && findOrder.user && findOrder.course) {
      await User.findByIdAndUpdate(findOrder.user, {
        $pull: { courses: findOrder.course },
      });
    }

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Cập nhật trạng thái đơn hàng thành công",
    };
  } catch (error: any) {
    console.error("Error updating order status:", error);
    return {
      success: false,
      message: error?.message || "Lỗi khi cập nhật trạng thái đơn hàng",
    };
  }
}

export async function deleteOrder({
  code,
  path,
}: {
  code: string;
  path?: string;
}): Promise<{ success: boolean; message: string }> {
  try {
    await connectMongo();
    const deletedOrder = await Order.findOneAndDelete({ code: code });
    if (!deletedOrder) {
      return { success: false, message: "Không tìm thấy đơn hàng để xóa" };
    }

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Xoá đơn hàng thành công",
    };
  } catch (error: any) {
    console.error("Error deleting order:", error);
    return {
      success: false,
      message: error?.message || "Lỗi khi xoá đơn hàng",
    };
  }
}
