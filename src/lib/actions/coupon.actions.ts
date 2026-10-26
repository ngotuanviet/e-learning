'use server'

import Coupon, { ICoupon } from "@/app/database/coupon.model"
import { connectMongo } from "@/lib/mongoose"
import { TCreateCouponParams, TGetAllCouponParams } from "@/types"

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

export async function createCoupon(params: TCreateCouponParams): Promise<ICoupon | null> {
  try {
    await connectMongo()
    const newCoupon = await Coupon.create(params)
    return JSON.parse(JSON.stringify(newCoupon))
  } catch (error) {
    console.error(error);
    return null
  }
}

export async function getCouponByCode(code: string): Promise<{
  success: boolean;
  coupon?: ICoupon;
}> {
  try {
    await connectMongo();
    const coupon = await Coupon.findOne({ code }).lean();
    if (!coupon) return { success: false };
    return {
      success: true,
      coupon: JSON.parse(JSON.stringify(coupon)),
    };
  } catch (error) {
    console.error("Error fetching coupon by code:", error);
    return { success: false };
  }
}

