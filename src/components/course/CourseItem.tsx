import { ICourse } from '@/app/database/course.model'
import { IconClock, IconEye, IconStar } from '@/components/icon'
import { commonClassNames } from '@/constants'
import { formatCourseDuration } from '@/utils'
import Image from 'next/image'
import Link from 'next/link'

const CourseItem = ({ data, cta, url }: { data: ICourse, cta?: string, url?: string }) => {
  const totalDuration = (data as any)?.lectures
    ?.flatMap((lecture: any) => lecture?.lessons || [])
    ?.reduce((acc: number, cur: any) => acc + (cur?.duration || 0), 0) || 0;

  const durationText = totalDuration > 0 ? formatCourseDuration(totalDuration) : '30h';

  const courseInfo = [
    {
      title: data.views?.toLocaleString() || 0,
      icon: (className?: string) => <IconEye className={className} />
    },
    {
      title: data.rating?.[0] || 5,
      icon: (className?: string) => <IconStar className={className} />
    },
    {
      title: durationText,
      icon: (className?: string) => <IconClock className={className} />
    }
  ]
  const courseUrl = url ? url : `/course/${data.slug}`
  return (
    <div className="bg-white dark:bg-grayDarker dark:border-gray-100/10 rounded-2xl border border-gray-100 p-4 flex flex-col ">
      <Link href={`/course/${data.slug}`} className='block h-60 relative'>
        {/* Nếu để fill thì image sẽ thành absolute */}
        <Image loading="eager" src={data.image || './vercel.svg'} width={400} height={300} sizes='@media (min-width: 640px) 300px, 100vw' className='w-full h-full object-cover rounded-lg' alt='ảnh' />
        {/* <span className='absolute bg-red-500 inline-block px-3 py-1 rounded-full top-3 right-3 z-10 text-white font-medium bg-green-500'>New</span> */}
      </Link>
      <div className="pt-4 flex flex-col flex-1">
        <h3 className='font-bold text-xl mb-5 min-h-[56px]'>{data?.title}</h3>
        <div className="mt-auto">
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
          <Link href={courseUrl} className={commonClassNames.btnPrimary}>
            {cta || "Xem chi tiết"}</Link>
        </div>
      </div>

    </div>
  )
}

export default CourseItem