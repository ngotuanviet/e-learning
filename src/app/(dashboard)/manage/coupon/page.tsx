import CouponManage from "@/components/coupon/CouponManage";
import { getCoupons } from "@/lib/actions/coupon.actions";

export default async function CouponPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: number;
    search?: string;
  }>;
}) {
  const { page, search } = await searchParams;
  const res = await getCoupons({
    page: Number(page) || 1,
    limit: 10,
    search: search || "",
  });

  return <CouponManage coupons={res.coupon || []} total={res.total || 0} />;
}

