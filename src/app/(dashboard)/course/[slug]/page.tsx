import PageNotFound from '@/app/not-found'
import { IconPlay, IconStar, IconStudy, IconUsers } from '@/components/icon'
import IconCheck from '@/components/icon/IconCheck'
import { Button } from '@/components/ui/button'
import { courseLevelTitle } from '@/constants'
import { getCourseBySlug, updateCourseView } from '@/lib/actions/course.actions'
import { getRatingsByCourse } from '@/lib/actions/rating.actions'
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

import { formatCourseDuration, formatDuration } from '@/utils'

export const dynamic = "force-dynamic";

const CourseDetail = async ({ params }: { params: { slug: string } }) => {
  const { slug } = await params
  await updateCourseView({ slug })
  const res = await getCourseBySlug(slug)
  if (!res.success) return null
  if (res.course?.status !== ECourseStatus.APPROVED) return <PageNotFound />
  const course = res.course
  const lectures = res.course.lectures

  const allLessons = lectures?.flatMap((lecture: any) => lecture.lessons || []) || []
  const totalLessons = allLessons.length
  const totalDuration = allLessons.reduce((acc: number, cur: any) => acc + (cur.duration || 0), 0)

  const introUrl = await getVideoPlaybackUrl(course?.intro_url || "");
  const youtubeMatch = introUrl.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|[?&]v=)([^#&?]*).*/);
  const youtubeId = youtubeMatch && youtubeMatch[2].length === 11 ? youtubeMatch[2] : null;
  const isDirectVideo = !youtubeId && Boolean(introUrl.includes(".mp4") || introUrl.includes(".webm") || introUrl.includes("r2.dev") || introUrl.includes("r2.cloudflarestorage.com") || introUrl.includes("/videos/"));
  const { userId } = await auth();
  const [findUser, ratingRes] = await Promise.all([
    getUserById(userId || ""),
    getRatingsByCourse(course._id),
  ]);
  const ratings = ratingRes.ratings || [];


  return (
    <div className='grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6 lg:gap-10'>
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
          <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 mb-8'>
            <BoxInfo title='Bài học '>
              {totalLessons}
            </BoxInfo>
            <BoxInfo title='Lượt xem '>
              {course?.views ? course.views.toLocaleString() : 0}
            </BoxInfo>
            <BoxInfo title='Trình độ '>
              {courseLevelTitle[course.level]}
            </BoxInfo>
            <BoxInfo title='Thời lượng '>
              {formatCourseDuration(totalDuration)}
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

        <BoxSection title={`Đánh giá (${ratings.length})`}>
          {ratings.length > 0 ? (
            <div className='flex flex-col gap-4 mb-10'>
              {ratings.map((item) => (
                <div
                  key={item._id}
                  className='p-4 rounded-lg bg-white dark:bg-grayDarker border borderDarkMode flex flex-col gap-2'
                >
                  <div className='flex items-center justify-between gap-2'>
                    <div className='flex items-center gap-3'>
                      <div className='size-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center overflow-hidden shrink-0'>
                        {item.user?.avatar ? (
                          <img
                            src={item.user.avatar}
                            alt={item.user?.name || 'Học viên'}
                            className='size-full object-cover'
                          />
                        ) : (
                          (item.user?.name?.[0] || 'U').toUpperCase()
                        )}
                      </div>
                      <div>
                        <div className='font-semibold text-sm'>
                          {item.user?.name || 'Học viên'}
                        </div>
                        <div className='text-xs text-slate-400'>
                          {new Date(item.created_at).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                    </div>
                    <div className='flex items-center gap-1'>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <IconStar
                          key={idx}
                          className={cn(
                            'size-4',
                            idx < item.rate
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-gray-300 dark:text-gray-600'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className='text-sm text-slate-600 dark:text-slate-300 leading-relaxed'>
                    {item.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className='text-sm text-slate-400 mb-10'>
              Chưa có đánh giá nào cho khóa học này.
            </p>
          )}
        </BoxSection>

      </div>
      <div>
        {
          findUser.user?.courses?.includes(course._id) ? (<>
            <AlreadyEnroll />
          </>) : <CourseWidget course={course} user={findUser?.user} duration={totalDuration} />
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
