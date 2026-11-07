'use client'
import { Input } from '@/components/ui/input'
import { getCouponByCode, getCouponValidateByCode } from '@/lib/actions/coupon.actions'
import { ECouponType } from '@/types/enums'
import React, { Dispatch, SetStateAction, useState } from 'react'
import { toast } from 'react-toastify'
type Props = {
  price: number,
  courseId: string,
  setPrice: Dispatch<SetStateAction<number>>
}
const CouponForm = ({ price, setPrice, courseId }: Props) => {
  const [couponCode, setCouponCode] = useState('');
  const handleApplyCoupon = async () => {

    try {
      const res = await getCouponValidateByCode(couponCode.toUpperCase())
      if (!res.success) {
        toast.warning('Mã giảm giá không hợp lệ')
        return
      }
      if (!res.coupon?.courses?.some((course) => course._id === courseId)) {
        toast.warning('Mã giảm giá không áp dụng cho khoá này')
        return
      }
      const couponType = res.coupon.type
      let finalPrice = 0;
      if (couponType === ECouponType.PERCENT) {
        finalPrice = (res.coupon.value / 100) * price;
      } else if (couponType === ECouponType.AMOUNT) {
        finalPrice = price - res.coupon.value;
      }
      toast.success('Áp dụng mã thành công')
      setCouponCode('')
      setPrice(finalPrice)
    } catch (error) {
      console.error(error);

    }
  }
  return (
    <div className='relative mt-5'>
      <Input placeholder='nhập mã giảm giá...' className='pr-20 uppercase font-semibold'
        onChange={e => setCouponCode(e.target.value)} />
      <button className='cursor-pointer absolute right-5 top-1/2 -translate-y-1/2 font-medium text-sm' onClick={handleApplyCoupon} >Áp dụng</button>
    </div>
  )
}

export default CouponForm