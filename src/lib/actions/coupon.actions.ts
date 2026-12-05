'use server'

import Coupon, { ICoupon } from "@/app/database/coupon.model"
import Course, { ICourse } from "@/app/database/course.model";
import { connectMongo } from "@/lib/mongoose"
import { TCouponParams, TCreateCouponParams, TGetAllCouponParams, TUpdateCouponParams } from "@/types"
import { revalidatePath } from "next/cache";
import { fa } from "zod/v4/locales";

export async function getCoupons(params: TGetAllCouponParams = {}): Promise<{
  success: boolean;
  coupon: ICoupon[];
  total?: number;
}> {
  try {
    await connectMongo()
    const { page = 1, limit = 10, search, status } = params;
    const skip = (page - 1) * limit;
    const query: any = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
    }

    if (status === "ACTIVE") {
      query.active = true;
    } else if (status === "UNACTIVE") {
      query.active = false;
    }

    const coupons = await Coupon.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ create_at: -1 })
      .lean();

    const total = await Coupon.countDocuments(query);

    return {
      success: true,
      coupon: JSON.parse(JSON.stringify(coupons)),
      total,
    };
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return {
      success: false,
      coupon: [],
      total: 0,
    };
  }
}

export async function createCoupon(params: TCreateCouponParams): Promise<{ success: boolean, message?: string, coupon?: ICoupon | undefined }> {
  try {
    await connectMongo()
    const couponExiting = await Coupon.findOne({ code: params.code }).select('code')
    if (params.code === couponExiting?.code) {
      return {
        success: false,
        coupon: undefined,
        message: "Mã giám giá bị trùng"
      }
    }
    const couponRegex = /^[A-Z0-9]{3,10}$/;
    if (!couponRegex.test(params.code)) {
      return {
        success: false,
        coupon: undefined,
        message: "Mã giám giá bị trùng"
      }
    }
    const newCoupon = await Coupon.create(params)

    return {
      success: true,
      coupon: JSON.parse(JSON.stringify(newCoupon)),
      message: "Tạo mã giảm giá thành công"

    }

  } catch (error) {
    console.error(error);
    return {
      success: false,
      coupon: undefined,
    }
  }
}
export async function updateCoupon({ coupon }: TUpdateCouponParams): Promise<{ success: boolean, message?: string }> {
  try {
    await connectMongo()
    const updateCoupon = await Coupon.findOneAndUpdate({ code: coupon.code }, coupon, { returnDocument: 'after' })
    if (updateCoupon.modifiedCount === 0) {
      return {
        success: false,
        message: "Mã giảm giá không tồn tại"
      }
    }

    return {
      success: true,
      message: "Cập nhật mã giảm giá thanh công",
    }
  } catch (error) {
    console.log(error);
    return {
      success: false,
    }
  }
}
export async function deleteCoupon({ params }: { params: { code: string, path: string } }): Promise<{ success: boolean, message?: string }> {
  try {
    await connectMongo()
    await Coupon.deleteOne({ code: params.code })
    revalidatePath(params.path || `/`);
    return {
      success: true,
      message: "Coupon deleted successfully",
    }
  } catch (error) {

    console.error(error);
    return {
      success: false,

    }
  }
}
export async function getCouponByCode(code: string): Promise<{
  success: boolean;
  coupon: TCouponParams | undefined;
}> {
  try {
    await connectMongo();
    const couponFind = await Coupon.findOne({ code }).populate({
      path: "courses",
      model: Course,
    }).lean();

    const coupon = JSON.parse(JSON.stringify(couponFind))
    if (!coupon) return {
      success: false,
      coupon: undefined,
    };

    return {
      success: true,
      coupon: coupon
    };
  } catch (error) {
    console.error("Error fetching coupon by code:", error);
    return { success: false, coupon: undefined, };
  }
}
export async function getCouponValidateByCode(code: string, courseId: string): Promise<{
  success: boolean;
  message?: string;
  coupon?: TCouponParams | undefined;
}> {
  try {
    await connectMongo();
    if (!code) {
      return {
        success: false,
        message: "Vui lòng nhập mã giảm giá",
      };
    }

    const couponFind = await Coupon.findOne({
      code: { $regex: new RegExp(`^${code.trim()}$`, "i") },
    }).populate({
      path: "courses",
      model: Course,
    }).lean();

    if (!couponFind) {
      return {
        success: false,
        message: "Mã giảm giá không tồn tại",
      };
    }

    const coupon = JSON.parse(JSON.stringify(couponFind));

    if (!coupon.active) {
      return {
        success: false,
        message: "Mã giảm giá không còn hoạt động",
      };
    }

    if (coupon.limit && (coupon.used || 0) >= coupon.limit) {
      return {
        success: false,
        message: "Mã giảm giá đã hết lượt sử dụng",
      };
    }

    const now = new Date();
    if (coupon.start_date && new Date(coupon.start_date) > now) {
      return {
        success: false,
        message: "Mã giảm giá chưa đến thời gian áp dụng",
      };
    }

    if (coupon.end_date && new Date(coupon.end_date) < now) {
      return {
        success: false,
        message: "Mã giảm giá đã hết hạn sử dụng",
      };
    }

    const couponCourseIds = (coupon.courses || []).map((course: any) =>
      typeof course === "object" && course._id ? course._id.toString() : course.toString()
    );

    if (couponCourseIds.length > 0 && !couponCourseIds.includes(courseId.toString())) {
      return {
        success: false,
        message: "Mã giảm giá không áp dụng cho khóa học này",
      };
    }

    return {
      success: true,
      message: "Áp dụng mã giảm giá thành công",
      coupon,
    };
  } catch (error) {
    console.error("Error validating coupon by code:", error);
    return {
      success: false,
      message: "Lỗi kiểm tra mã giảm giá",
      coupon: undefined,
    };
  }
}

