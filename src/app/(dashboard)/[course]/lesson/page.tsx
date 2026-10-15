import LessonNavigation from '@/app/(dashboard)/[course]/lesson/LessonNavigation';
import PageNotFound from '@/app/not-found';
import Heading from '@/components/common/Heading';
import LessonContent from '@/components/lesson/LessonContent';
import { getHistory } from '@/lib/actions/history.actions';
import { findAllLesson, getLessonBySlug } from '@/lib/actions/lesson.actions';
import { getUserById } from '@/lib/actions/user.actions';
import { ICourseUpdateLecture } from '@/types';
import { EUserRole } from '@/types/enums';
import { auth } from '@clerk/nextjs/server'
const page = async ({ params, searchParams }: { params: Promise<{ course: string }>, searchParams: Promise<{ slug: string }> }) => {
  const { slug } = await searchParams;
  const { course } = await params;
  const { userId } = await auth();
  if (!userId) return null
  const findUser = await getUserById(userId?.toString() || '')
  if (!findUser) return null

  if (!slug || !course) return <PageNotFound />;
  const res = await getLessonBySlug({ slug, course });

  if (!res.success || !res.data) return <PageNotFound />;
  const lessonCurrent = res.data;
  const videoId = lessonCurrent?.video_url?.split('v=')[1];
  const courseId = lessonCurrent.course ? String(lessonCurrent.course) : course;
  // kiểm tra khoá học này có đã được mua hay chưa
  if (!findUser?.user?.courses?.includes(courseId)) return <PageNotFound />;




  const lessonList = await findAllLesson({ course: courseId });
  const lectures = (lessonList?.lectures || res?.lectures || []) as ICourseUpdateLecture[];

  // Lấy danh sách tất cả bài học theo thứ tự chương để chuyển bài chính xác
  const allLessons = lectures.length > 0
    ? lectures.flatMap((lecture) => lecture.lessons || [])
    : (lessonList?.data || []);

  const currentLessonIndex = allLessons.findIndex((el) => el.slug === lessonCurrent?.slug);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : undefined;
  const nextLesson = currentLessonIndex !== -1 && currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : undefined;
  const contentLesson = lessonCurrent.content;
  const histories = await getHistory({ course: courseId })
  const completePercentage = (histories?.length || 0) / (lessonList.data?.length || 1) * 100;


  return (
    <div className='grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10 items-start '>
      <div>
        <div className="relative mb-5 aspect-video">
          <iframe className='w-full h-full object-fill rounded-lg' src={`https://www.youtube.com/embed/${videoId}`} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
        </div>
        <LessonNavigation nextLesson={nextLesson} prevLesson={prevLesson} course={course} />
        <Heading className='mt-10'>{lessonCurrent.title}</Heading>
        {contentLesson && (
          <div className="p-5 mt-10 rounded-lg bgDarkMode border borderDarkMode entry-content">
            <div dangerouslySetInnerHTML={{ __html: contentLesson }} />
          </div>
        )}
      </div>
      <div className='sticky top-0 right-0 max-h-[calc(100svh-100px)] overflow-y-auto '>
        <div className='h-3 w-full rounded-full border borderDarkMode bgDarkMode mb-2'>
          <div className=" transition-all duration-300 h-full rounded-full bg-primary" style={{ width: `${completePercentage}%` }}></div>
        </div>
        <LessonContent histories={histories ? JSON.parse(JSON.stringify(histories)) : []} lectures={lectures} lessonCurrent={lessonCurrent} slug={slug} course={course} />
      </div>
    </div>
  );
};

export default page;