import PageNotFound from '@/app/not-found'
import CouponUpdate from '@/components/coupon/CouponUpdate'
import { getCouponByCode } from '@/lib/actions/coupon.actions'


const page = async ({ searchParams }: { searchParams: Promise<{ code: string }> }) => {
  const { code } = await searchParams
  const couponDetail = await getCouponByCode(code)

  if (!couponDetail.success || !couponDetail.coupon) return <PageNotFound />
  return (
    <CouponUpdate coupon={couponDetail.coupon} />
  )
}
export default page
