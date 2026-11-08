'use client'
import { Input } from '@/components/ui/input'
import { getCouponByCode, getCouponValidateByCode } from '@/lib/actions/coupon.actions'
import { ECouponType } from '@/types/enums'
import { debounce } from 'lodash'
import React, { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
type Props = {
  setCouponId: (code: string) => void
  courseId: string,
  originalPrice: number,
  setPrice: Dispatch<SetStateAction<number>>
}
const CouponForm = ({ setPrice, originalPrice, courseId, setCouponId }: Props) => {
  const [isApplied, setIsApplied] = useState(false);
  const [couponCode, setCouponCode] = useState('')
  useEffect(() => {
    setIsApplied(false)
  }, [couponCode])
  const handleApplyCoupon = async () => {

    try {
      if (isApplied) return
      const res = await getCouponValidateByCode(couponCode.toUpperCase(), courseId)
      if (!res.success) {
        toast.warning('Mã giảm giá không hợp lệ')
        setCouponId("")
        return
      }
      const coupon = res.coupon
      const couponType = coupon?.type
      let finalPrice = originalPrice;
      if (couponType === ECouponType.PERCENT) {
        finalPrice = ((coupon?.value ?? 0) / 100) * originalPrice;
      } else if (couponType === ECouponType.AMOUNT) {
        finalPrice = originalPrice - (coupon?.value ?? 0);
      }
      toast.success('Áp dụng mã thành công')

      setPrice(finalPrice);
      setCouponId(res.coupon?._id || '')
      setIsApplied(true)
    } catch (error) {
      console.error(error);

    }
  }
  return (
    <div className='relative mt-5'>
      <Input placeholder='nhập mã giảm giá...' className='pr-20 uppercase font-semibold'
        onChange={debounce(e => setCouponCode(e.target.value), 500)} />
      <button className='cursor-pointer absolute right-5 top-1/2 -translate-y-1/2 font-medium text-sm' onClick={handleApplyCoupon} >Áp dụng</button>
    </div>
  )
}

export default CouponForm