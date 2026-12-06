import PageNotFound from '@/app/not-found';
import LessonContent from '@/components/lesson/LessonContent';
import { getHistory } from '@/lib/actions/history.actions';
import { getLessonBySlug } from '@/lib/actions/lesson.actions';
import { getUserById } from '@/lib/actions/user.actions';
import { ICourseUpdateLecture } from '@/types';
import { EUserStatus } from '@/types/enums';
import { auth } from '@clerk/nextjs/server';

const OutlinePage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ course: string }>;
  searchParams: Promise<{ slug: string }>;
}) => {
  const [{ slug }, { course }, { userId }] = await Promise.all([
    searchParams,
    params,
    auth(),
  ]);

  if (!userId) return null;
  if (!slug || !course) return <PageNotFound />;

  const [findUser, res] = await Promise.all([
    getUserById(userId),
    getLessonBySlug({ slug, course }),
  ]);

  if (!findUser?.user || findUser.user.status === EUserStatus.BANNED || !res?.success || !res?.data) {
    return <PageNotFound />;
  }

  const lessonCurrent = res.data;
  const courseId = lessonCurrent.course ? String(lessonCurrent.course) : course;

  // Kiểm tra quyền mua khoá học
  const userCourses = (findUser.user.courses || []).map((c: any) => String(c));
  if (!userCourses.includes(courseId)) return <PageNotFound />;

  const lectures = (res.lectures || []) as ICourseUpdateLecture[];
  const allLessons = lectures.flatMap((lecture) => lecture.lessons || []);

  const userMongoId = (findUser.user as any)._id ? String((findUser.user as any)._id) : undefined;
  const histories = await getHistory({ course: courseId, userId: userMongoId });

  const completedSet = new Set(
    (histories || []).map((h) => h.lesson?.toString())
  );
  const completedLessonsCount = allLessons.filter((l) =>
    completedSet.has(l._id?.toString())
  ).length;

  const completePercentage =
    allLessons.length > 0
      ? Math.min(100, Math.round((completedLessonsCount / allLessons.length) * 100))
      : 0;

  return (
    <div className="sticky top-0 right-0 max-h-[calc(100svh-100px)] overflow-y-auto">
      <div className="h-3 w-full rounded-full border borderDarkMode bgDarkMode mb-2">
        <div
          className="transition-all duration-300 h-full rounded-full bg-primary"
          style={{ width: `${completePercentage}%` }}
        ></div>
      </div>
      <LessonContent
        histories={histories ? JSON.parse(JSON.stringify(histories)) : []}
        lectures={lectures}
        lessonCurrent={lessonCurrent}
        slug={slug}
        course={course}
      />
    </div>
  );
};

export default OutlinePage;
