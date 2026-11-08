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
    const { page = 1, limit = 10, search } = params;
    const skip = (page - 1) * limit;
    const query: any = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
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
  coupon: TCouponParams | undefined;
}> {
  try {
    await connectMongo();
    const couponFind = await Coupon.findOne({ code }).populate({
      path: "courses",
      model: Course,
    }).lean();

    const coupon = JSON.parse(JSON.stringify(couponFind))
    const couponCourse = coupon?.courses?.map((course: ICourse) => course._id)
    if (!coupon) return {
      success: false,
      coupon: undefined,
    };
    let isActive = true;
    if (!coupon?.active) {
      isActive = false
    }

    if (coupon?.used >= coupon?.limit) {
      isActive = false
    }

    if (coupon.start_date && new Date(coupon?.start_date) > new Date()) {
      isActive = false
    }

    if (coupon.end_date && new Date(coupon?.end_date) < new Date()) {
      isActive = false
    }
    if (!couponCourse.includes(courseId)) {
      isActive = false
    }
    return {
      success: isActive ? true : false,
      coupon: isActive ? coupon : undefined,
    };
  } catch (error) {
    console.error("Error fetching coupon by code:", error);
    return { success: false, coupon: undefined, };
  }
}

