import LessonNavigation from '@/app/(dashboard)/[course]/lesson/LessonNavigation';
import PageNotFound from '@/app/not-found';
import LessonItem from '@/components/lesson/LessonItem';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { findAllLesson, getLessonBySlug } from '@/lib/actions/lesson.actions';
import { ICourseUpdateLecture } from '@/types';
import { cn } from 'cn';
import Link from 'next/link';

const page = async ({ params, searchParams }: { params: Promise<{ course: string }>, searchParams: Promise<{ slug: string }> }) => {
  const { slug } = await searchParams;
  const { course } = await params;

  if (!slug || !course) return <PageNotFound />;
  const res = await getLessonBySlug({ slug, course });

  if (!res.success || !res.data) return <PageNotFound />;
  const lessonCurrent = res.data;
  const videoId = lessonCurrent?.video_url?.split('v=')[1];
  const courseId = lessonCurrent.course ? String(lessonCurrent.course) : course;
  const lessonList = await findAllLesson({ course: courseId });
  const lectures = (lessonList?.lectures || res?.lectures || []) as ICourseUpdateLecture[];

  // Lấy danh sách tất cả bài học theo thứ tự chương để chuyển bài chính xác
  const allLessons = lectures.length > 0
    ? lectures.flatMap((lecture) => lecture.lessons || [])
    : (lessonList?.data || []);

  const currentLessonIndex = allLessons.findIndex((el) => el.slug === lessonCurrent?.slug);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : undefined;
  const nextLesson = currentLessonIndex !== -1 && currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : undefined;

  return (
    <div className='grid lg:grid-cols-[2fr_1fr] gap-10 '>
      <div>
        <div className="relative mb-5 aspect-video">
          <iframe className='w-full h-full object-fill rounded-lg' src={`https://www.youtube.com/embed/${videoId}`} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
        </div>
        <LessonNavigation nextLesson={nextLesson} prevLesson={prevLesson} course={course} />
      </div>
      <div>
        <div className="flex flex-col">
          {
            lectures?.map((lecture: ICourseUpdateLecture) => {
              const hasCurrentLesson = lecture.lessons?.some((l) => l.slug === lessonCurrent.slug);

              return (
                <Accordion key={lecture._id} defaultValue={hasCurrentLesson ? [lecture._id] : []}>
                  <AccordionItem value={lecture._id} className={'mb-2'}>
                    <AccordionTrigger>
                      <div className={cn("flex items-center gap-3 justify-between w-full pr-5")}>
                        <div className="font-bold text-lg">{lecture.title}</div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className={'bg-transparent! border-none py-4'}>
                      <div className="flex flex-col gap-3">
                        {
                          lecture.lessons.map((lesson) => (
                            <LessonItem
                              key={lesson._id}
                              lesson={lesson}
                              href={`/${course}/lesson?slug=${lesson.slug}`}
                              isActive={lesson.slug === slug}
                            />
                          ))
                        }
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              );
            })
          }
        </div>
      </div>
    </div>
  );
};

export default page;