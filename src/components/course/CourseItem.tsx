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
      <Link href={`/course/${data.slug}`} className='block h-45 relative'>
        {/* Nếu để fill thì image sẽ thành absolute */}
        <Image loading="eager" src={"https://images.unsplash.com/photo-1773332585771-5c9c5fa642d1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwxfHx8ZW58MHx8fHx8"} width={300} height={200} sizes='@media (min-width: 640px) 300px, 100vw' className='w-full h-full object-cover rounded-lg' alt='ảnh' />
        {/* <span className='absolute bg-red-500 inline-block px-3 py-1 rounded-full top-3 right-3 z-10 text-white font-medium bg-green-500'>New</span> */}
      </Link>
      <div className="pt-4">
        <h3 className='font-bold text-lg mb-3'>{data?.title}</h3>
        <div className="flex items-center  gap-3 mb-5 text-xs text-gray-500 dark:text-grayDark">
          {
            courseInfo.map((info, i) => (
              <div key={i} className="flex items-center gap-1">
                {info.icon('size-4')} <span>{info.title}</span>
              </div>
            ))
          }
          <span className='font-bold text-primary ml-auto text-base'>{data.price}</span>
        </div>
        <Link href={`/course/${data.slug}`
        } className='flex items-center justify-center w-full mt-10 rounded-lg text-white font-bold bg-primary h-12'>
          Xem chi tiết</Link>
      </div>

    </div>
  )
}

export default CourseItem