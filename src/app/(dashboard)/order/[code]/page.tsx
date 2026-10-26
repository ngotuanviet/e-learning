import PageNotFound from '@/app/not-found'
import { getOrderDetails } from '@/lib/actions/order.actions'
import React from 'react'

const OrderDetail = async ({ params }: { params: Promise<{ code: string }> }) => {
  const { code } = await params
  const res = await getOrderDetails(code)
  if (!res.success) return <PageNotFound />

  const orderDetail = res.order
  console.log("🚀 ~ OrderDetails ~ orderDetail:", orderDetail)
  if (!orderDetail || Array.isArray(orderDetail)) return <PageNotFound />
  const courseTitle =
    orderDetail.course &&
      typeof orderDetail.course === 'object' &&
      'title' in orderDetail.course
      ? String(orderDetail.course.title)
      : 'Khóa học'
  return (
    <div>
      <p>
        Cảm ơn bạn đã mua khoá học
        <strong className='text-primary'> {courseTitle} </strong> với số tiền là
        <strong className='text-red-400'> {orderDetail.total.toLocaleString()}đ </strong>
      </p>
      <p>Bạn vui lòng thanh toán theo thông tin tài khoản dưới đây với nội dung <strong className='text-primary'>{orderDetail.code}</strong></p>
    </div>
  )
}

export default OrderDetail;
