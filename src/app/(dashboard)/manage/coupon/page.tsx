import PageNotFound from "@/app/not-found";
import CouponManage from "@/components/coupon/CouponManage";
import { getCoupons } from "@/lib/actions/coupon.actions";
import { checkUserRole } from "@/lib/auth-guard";
import { EUserRole } from "@/types/enums";

export default async function CouponPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: number;
    search?: string;
    status?: string;
  }>;
}) {
  const isAdmin = await checkUserRole([EUserRole.ADMIN]);
  if (!isAdmin) return <PageNotFound />;

  const { page, search, status } = await searchParams;
  const res = await getCoupons({
    page: Number(page) || 1,
    limit: 10,
    search: search || "",
    status: status || "",
  });

  return <CouponManage coupons={res.coupon || []} total={res.total || 0} />;
}

