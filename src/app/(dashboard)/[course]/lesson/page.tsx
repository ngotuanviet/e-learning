import LessonLeft from '@/app/(dashboard)/[course]/lesson/LessonLeft';
import PageNotFound from '@/app/not-found';
import LessonContent from '@/components/lesson/LessonContent';
import { getHistory } from '@/lib/actions/history.actions';
import { getLessonBySlug } from '@/lib/actions/lesson.actions';
import { getUserById } from '@/lib/actions/user.actions';
import { ICourseUpdateLecture } from '@/types';
import { auth } from '@clerk/nextjs/server';

const page = async ({ params, searchParams }: { params: Promise<{ course: string }>, searchParams: Promise<{ slug: string }> }) => {
  const [{ slug }, { course }, { userId }] = await Promise.all([
    searchParams,
    params,
    auth(),
  ]);

  if (!userId) return null;
  if (!slug || !course) return <PageNotFound />;

  // Chạy song song lấy thông tin user và bài học (kèm toàn bộ danh sách chương)
  const [findUser, res] = await Promise.all([
    getUserById(userId),
    getLessonBySlug({ slug, course }),
  ]);

  if (!findUser?.user || !res?.success || !res?.data) return <PageNotFound />;

  const lessonCurrent = res.data;
  const videoId = lessonCurrent?.video_url?.split('v=')[1];
  const courseId = lessonCurrent.course ? String(lessonCurrent.course) : course;

  // Kiểm tra khoá học này đã được mua hay chưa
  const userCourses = (findUser.user.courses || []).map((c: any) => String(c));
  if (!userCourses.includes(courseId)) return <PageNotFound />;

  const lectures = (res.lectures || []) as ICourseUpdateLecture[];

  // Lấy danh sách tất cả bài học trực tiếp từ lectures đã populate, không cần query lại database
  const allLessons = lectures.flatMap((lecture) => lecture.lessons || []);

  const currentLessonIndex = allLessons.findIndex((el) => el.slug === lessonCurrent.slug);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : undefined;
  const nextLesson = currentLessonIndex !== -1 && currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : undefined;
  const contentLesson = lessonCurrent.content;

  // Lấy lịch sử học tập bằng cách truyền userId đã có, bỏ qua bước auth và query User lặp lại
  const userMongoId = (findUser.user as any)._id ? String((findUser.user as any)._id) : undefined;
  const histories = await getHistory({ course: courseId, userId: userMongoId });
  const completePercentage = allLessons.length > 0
    ? ((histories?.length || 0) / allLessons.length) * 100
    : 0;
  const url = `/${course}/lesson?slug=${slug}`;

  return (
    <div className='grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10 items-start '>
      <LessonLeft title={lessonCurrent.title} prevLesson={prevLesson} nextLesson={nextLesson} course={course} videoId={videoId} contentLesson={contentLesson} url={url} />
      <div className='sticky top-0 right-0 max-h-[calc(100svh-100px)] overflow-y-auto '>
        <div className='h-3 w-full rounded-full border borderDarkMode bgDarkMode mb-2'>
          <div className="   transition-all duration-300 h-full rounded-full bg-primary" style={{ width: `${completePercentage}%` }}></div>
        </div>
        <LessonContent histories={histories ? JSON.parse(JSON.stringify(histories)) : []} lectures={lectures} lessonCurrent={lessonCurrent} slug={slug} course={course} />
      </div>
    </div>
  );
};

export default page;