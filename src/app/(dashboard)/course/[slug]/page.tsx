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
import CourseWidget from '@/app/(dashboard)/course/[slug]/CourseWidget'
import AlreadyEnroll from '@/app/(dashboard)/course/[slug]/AlreadyEnroll'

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
              alt={course?.title || ''}
              fill
              className='w-full h-full rounded-lg object-cover'
              loading="eager"
              src={course?.image || ''}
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
        {
          findUser.user?.courses?.includes(course._id) ? (<>
            <AlreadyEnroll />
          </>) : <CourseWidget course={course} user={findUser?.user} />
        }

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
