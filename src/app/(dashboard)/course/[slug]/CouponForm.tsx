'use client'
import { Input } from '@/components/ui/input'
import { getCouponValidateByCode } from '@/lib/actions/coupon.actions'
import { ECouponType } from '@/types/enums'
import { IconCancel } from '@/components/icon'
import React, { Dispatch, SetStateAction, useState } from 'react'
import { toast } from 'react-toastify'

type Props = {
  setCouponId: (code: string) => void
  courseId: string
  originalPrice: number
  setPrice: Dispatch<SetStateAction<number>>
}

const CouponForm = ({ setPrice, originalPrice, courseId, setCouponId }: Props) => {
  const [isApplied, setIsApplied] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [appliedInfo, setAppliedInfo] = useState<{
    code: string
    discountAmount: number
    type: ECouponType
    value: number
  } | null>(null)

  const handleApplyCoupon = async () => {
    const cleanCode = couponCode.trim().toUpperCase()
    if (!cleanCode) {
      toast.warning('Vui lòng nhập mã giảm giá')
      return
    }

    if (isApplied && appliedInfo?.code === cleanCode) {
      toast.info('Mã giảm giá này đã được áp dụng')
      return
    }

    try {
      setIsLoading(true)
      const res = await getCouponValidateByCode(cleanCode, courseId)
      if (!res.success || !res.coupon) {
        toast.error(res.message || 'Mã giảm giá không hợp lệ')
        return
      }

      const coupon = res.coupon
      const couponType = coupon.type
      let discountAmount = 0

      if (couponType === ECouponType.PERCENT) {
        discountAmount = Math.round((originalPrice * (coupon.value ?? 0)) / 100)
      } else if (couponType === ECouponType.AMOUNT) {
        discountAmount = coupon.value ?? 0
      }

      discountAmount = Math.min(discountAmount, originalPrice)
      const finalPrice = Math.max(0, originalPrice - discountAmount)

      setPrice(finalPrice)
      setCouponId(coupon._id || '')
      setIsApplied(true)
      setAppliedInfo({
        code: coupon.code,
        discountAmount,
        type: couponType,
        value: coupon.value,
      })

      toast.success(
        `Áp dụng mã thành công! ${
          couponType === ECouponType.PERCENT
            ? `Giảm ${coupon.value}% (-${discountAmount.toLocaleString()}đ)`
            : `Giảm -${discountAmount.toLocaleString()}đ`
        }`
      )
    } catch (error) {
      console.error(error)
      toast.error('Có lỗi xảy ra khi áp dụng mã giảm giá')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveCoupon = () => {
    setPrice(originalPrice)
    setCouponId('')
    setIsApplied(false)
    setAppliedInfo(null)
    setCouponCode('')
    toast.info('Đã hủy áp dụng mã giảm giá')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleApplyCoupon()
    }
  }

  return (
    <div className='mt-5 flex flex-col gap-2'>
      {!isApplied ? (
        <div className='relative'>
          <Input
            placeholder='Nhập mã giảm giá...'
            value={couponCode}
            disabled={isLoading}
            className='pr-24 uppercase font-semibold'
            onChange={(e) => setCouponCode(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type='button'
            disabled={isLoading || !couponCode.trim()}
            className='cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 font-semibold text-sm text-primary hover:text-primary/80 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity'
            onClick={handleApplyCoupon}
          >
            {isLoading ? 'Đang kiểm tra...' : 'Áp dụng'}
          </button>
        </div>
      ) : (
        <div className='flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20 text-sm'>
          <div className='flex flex-col'>
            <div className='flex items-center gap-2'>
              <span className='font-bold uppercase tracking-wider text-primary'>
                {appliedInfo?.code}
              </span>
              <span className='text-xs px-2 py-0.5 rounded-full bg-primary text-white font-semibold'>
                Đã áp dụng
              </span>
            </div>
            <span className='text-xs text-slate-500 dark:text-slate-400 mt-0.5'>
              Tiết kiệm: {appliedInfo?.discountAmount.toLocaleString()}đ
            </span>
          </div>
          <button
            type='button'
            onClick={handleRemoveCoupon}
            className='cursor-pointer flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors'
          >
            <IconCancel className='size-4' />
            <span>Hủy</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default CouponForm
