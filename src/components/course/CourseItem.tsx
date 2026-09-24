import { ICourse } from '@/app/database/course.model'
import { IconClock, IconEye, IconStar } from '@/components/icon'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const CourseItem = ({ data }: { data: ICourse }) => {
  const courseInfo = [
    {
      title: data.views,
      icon: (className?: string) => <IconEye className={className} />
    },
    {
      title: data.rating[0],
      icon: (className?: string) => <IconStar className={className} />
    },
    {
      title: "30h25p",
      icon: (className?: string) => <IconClock className={className} />
    }
  ]
  return (
    <div className="bg-white dark:bg-grayDarker dark:border-gray-100/10 rounded-2xl border border-gray-100 p-4">
      <Link href={`/course/${data.slug}`} className='block h-60 relative'>
        {/* Nếu để fill thì image sẽ thành absolute */}
        <Image loading="eager" src={data.image} width={400} height={300} sizes='@media (min-width: 640px) 300px, 100vw' className='w-full h-full object-cover rounded-lg' alt='ảnh' />
        {/* <span className='absolute bg-red-500 inline-block px-3 py-1 rounded-full top-3 right-3 z-10 text-white font-medium bg-green-500'>New</span> */}
      </Link>
      <div className="pt-4">
        <h3 className='font-bold text-xl mb-5'>{data?.title}</h3>
        <div className="flex items-center  gap-3 mb-5 text-xs text-gray-500 dark:text-grayDark">
          {
            courseInfo.map((info, i) => (
              <div key={i} className="flex items-center  gap-1 ">
                {info.icon('size-4')} <span className='text-sm' >{info.title}</span>
              </div>
            ))
          }
          <span className='font-bold text-primary ml-auto text-base'>{data.price.toLocaleString()}đ</span>
        </div>
        <Link href={`/course/${data.slug}`
        } className='flex items-center justify-center w-full mt-10 rounded-lg text-white font-bold bg-primary h-12'>
          Xem chi tiết</Link>
      </div>

    </div>
  )
}

export default CourseItem