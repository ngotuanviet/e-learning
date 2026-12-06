import PageNotFound from '@/app/not-found';
import OrderPayment from '@/components/order/OrderPayment';
import { getOrderDetails } from '@/lib/actions/order.actions';
import React from 'react';

export const dynamic = 'force-dynamic';

const OrderDetail = async ({ params }: { params: Promise<{ code: string }> }) => {
  const { code } = await params;
  const res = await getOrderDetails(code);
  if (!res.success) return <PageNotFound />;

  const orderDetail = res.order;
  if (!orderDetail || Array.isArray(orderDetail)) return <PageNotFound />;

  const courseTitle =
    orderDetail.course &&
    typeof orderDetail.course === 'object' &&
    'title' in orderDetail.course
      ? String(orderDetail.course.title)
      : 'Khóa học';

  const courseSlug =
    orderDetail.course &&
    typeof orderDetail.course === 'object' &&
    'slug' in orderDetail.course
      ? String(orderDetail.course.slug)
      : undefined;

  return (
    <OrderPayment
      code={orderDetail.code}
      total={orderDetail.total || 0}
      initialStatus={orderDetail.status}
      courseTitle={courseTitle}
      courseSlug={courseSlug}
    />
  );
};

export default OrderDetail;
