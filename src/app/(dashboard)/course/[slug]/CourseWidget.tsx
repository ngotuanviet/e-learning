'use client'
import ButtonEnroll from '@/app/(dashboard)/course/[slug]/ButtonEnroll'
import CouponForm from '@/app/(dashboard)/course/[slug]/CouponForm'

import { IconPlay, IconStudy, IconUsers } from '@/components/icon'
import { ICourseUpdateParams, TCreateUserParams } from '@/types'
import { useState } from 'react'

import { formatDuration } from '@/utils'

const CourseWidget = ({
  course,
  user,
  duration,
}: {
  course: ICourseUpdateParams
  user: TCreateUserParams | undefined
  duration?: number
}) => {
  const [price, setPrice] = useState(course.sale_price)
  const [coupon, setCoupon] = useState('');

  return (
    <div className="bg-white dark:bg-grayDarker rounded-lg p-5">
      <div className="flex items-center gap-2 mb-3">
        <strong className="text-primary text-xl font-bold">
          {price.toLocaleString()}đ
        </strong>
        <span className="text-gray-400 line-through text-sm">
          {course.price.toLocaleString()}đ
        </span>
        <span className="ml-auto inline-block py-1 px-3 rounded-lg bg-primary/10 text-primary font-semibold  text-sm">{Math.floor(((course?.price ?? 0) / (course?.sale_price ?? 0)) * 100) || 0} %</span>
      </div>
      <h3 className='font-bold  mb-2 text-xl '>Khoá học bao gồm có</h3>
      <ul className="mb-5 flex flex-col gap-2 text-sm text-slate-500">
        <li className='flex items-center gap-2'>
          <IconPlay className='size-4' />
          <span>{duration ? `${formatDuration(duration)} học` : '30h học'}</span>
        </li>
        <li className='flex items-center gap-2'>
          <IconPlay className='size-4' />
          <span>Video fullHD</span>
        </li>
        <li className='flex items-center gap-2'>
          <IconUsers className='size-4' />
          <span>Có nhóm hỗ trợ</span>
        </li>
        <li className='flex items-center gap-2'>
          <IconStudy className='size-4' />
          <span>Tài liệu kèm theo</span>
        </li>
      </ul>

      <ButtonEnroll user={user ? JSON.parse(JSON.stringify(user)) : null} courseId={course._id} amount={price} coupon={coupon} />
      <CouponForm setCouponId={setCoupon} setPrice={setPrice} courseId={course._id} originalPrice={course.sale_price} />
    </div>
  )
}

export default CourseWidget