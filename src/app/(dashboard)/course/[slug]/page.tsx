import PageNotFound from '@/app/not-found'
import { IconPlay, IconStudy, IconUsers } from '@/components/icon'
import IconCheck from '@/components/icon/IconCheck'
import { Button } from '@/components/ui/button'
import { courseLevelTitle } from '@/constants'
import { getCourseBySlug } from '@/lib/actions/course.actions'
import { ECourseStatus } from '@/types/enums'
import Image from 'next/image'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { cn } from 'cn'
import { ICourseUpdateLecture } from '@/types'
import LessonItem from '@/components/lesson/LessonItem'
import LessonContent from '@/components/lesson/LessonContent'
import { getVideoPlaybackUrl } from '@/lib/actions/r2.actions'
import { auth } from '@clerk/nextjs/server'
import { getUserById } from '@/lib/actions/user.actions'
import ButtonEnroll from '@/app/(dashboard)/course/[slug]/ButtonEnroll'

const CourseDetail = async ({ params }: { params: { slug: string } }) => {
  const { slug } = await params
  const res = await getCourseBySlug(slug)
  if (!res.success) return null
  if (res.course?.status !== ECourseStatus.APPROVED) return <PageNotFound />
  const course = res.course
  const lectures = res.course.lectures

  const introUrl = await getVideoPlaybackUrl(course?.intro_url || "");
  const youtubeMatch = introUrl.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|[?&]v=)([^#&?]*).*/);
  const youtubeId = youtubeMatch && youtubeMatch[2].length === 11 ? youtubeMatch[2] : null;
  const isDirectVideo = !youtubeId && Boolean(introUrl.includes(".mp4") || introUrl.includes(".webm") || introUrl.includes("r2.dev") || introUrl.includes("r2.cloudflarestorage.com") || introUrl.includes("/videos/"));
  const { userId } = await auth();
  const findUser = await getUserById(userId || "")


  return (
    <div className='grid lg:grid-cols-[2fr_1fr] gap-10 '>
      <div>
        <div className='relative aspect-video mb-5 overflow-hidden rounded-lg bg-black'>
          {isDirectVideo ? (
            <video
              className='w-full h-full rounded-lg object-contain'
              controls
              playsInline
              src={introUrl}
            />
          ) : youtubeId ? (
            <iframe
              className='w-full h-full rounded-lg'
              src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <Image
              alt={res.course?.title || ''}
              fill
              className='w-full h-full rounded-lg object-cover'
              loading="eager"
              src={res.course?.image || ''}
            />
          )}
        </div>
        <h1 className='font-bold text-3xl mb-5'>{course?.title}</h1>

        <BoxSection title='Mô tả' >
          <div className='mb-1 leading-normal'> {course?.description}</div></BoxSection>
        <BoxSection title='Thông tin' >
          <div className='grid grid-cols-4 gap-5 mb-10'>
            <BoxInfo title='Bài học '>
              100
            </BoxInfo>
            <BoxInfo title='Lượt xem '>
              {course?.views.toLocaleString()}
            </BoxInfo>
            <BoxInfo title='Trình độ '>
              {courseLevelTitle[course.level]}
            </BoxInfo>
            <BoxInfo title='Thời lượng '>
              100h45p
            </BoxInfo>

          </div>
        </BoxSection>
        <BoxSection title='Nội dung khoá học' >
          <LessonContent lectures={lectures} />
        </BoxSection>
        <BoxSection title='Yêu cầu' >

          {res.course?.info.requirements.map((r, i) => (
            <div className='mb-3 ml-3 flex items-center gap-2' key={i}>
              <IconCheck className='size-5  ' />
              {r}
            </div>
          ))}
        </BoxSection>
        <BoxSection title='Lợi ích' >  {res.course?.info.benefits.map((b, i) =>
          <div className='mb-3 ml-3 flex items-center gap-2' key={i}>
            <IconCheck className='size-5' />
            {b}
          </div>)}
        </BoxSection>
        <BoxSection title='Q/A' >

          {res.course?.info.qa.map((item, i) => (
            <Accordion key={i} >
              <AccordionItem value={item.question} >
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ))}

        </BoxSection>

      </div>
      <div>
        <div className="bg-white dark:bg-grayDarker rounded-lg p-5">
          <div className="flex items-center gap-2 mb-3">
            <strong className="text-primary text-xl font-bold">
              {course.sale_price.toLocaleString()}đ
            </strong>
            <span className="text-gray-400 line-through text-sm">
              {course.price.toLocaleString()}đ
            </span>
            <span className="ml-auto inline-block py-1 px-3 rounded-lg bg-primary/10 text-primary font-semibold  text-sm">{Math.floor(((res.course?.price ?? 0) / (res.course?.sale_price ?? 0)) * 100) || 0} %</span>
          </div>
          <h3 className='font-bold  mb-2 text-xl '>Khoá học bao gồm có</h3>
          <ul className="mb-5 flex flex-col gap-2 text-sm text-slate-500">
            <li className='flex items-center gap-2'>
              <IconPlay className='size-4' />
              <span>30h học</span>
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
          <ButtonEnroll user={JSON.parse(JSON.stringify(findUser.user))} courseId={course._id} amount={course.sale_price} />
        </div>
      </div>
    </div >
  )
}
function BoxInfo({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-grayDarker rounded-lg p-5">
      <h4 className='text-sm text-slate-400 font-normal'>{title}</h4>
      <h3 className='font-bold'>{children}</h3>
    </div>
  )
}
function BoxSection({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <>
      <h2 className='font-bold text-xl mb-5'>{title}</h2>
      <div className='mb-1 leading-normal'> {children}</div>
    </>

  )
}
export default CourseDetail
