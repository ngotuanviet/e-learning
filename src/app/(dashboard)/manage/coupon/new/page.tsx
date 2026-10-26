import CouponAddNew from '@/components/coupon/CouponAddNew';
import { getCourseAllPublic } from '@/lib/actions/course.actions';

export default async function NewCouponPage() {
  const courses = await getCourseAllPublic()
  return <CouponAddNew courses={courses.course} />;
}

