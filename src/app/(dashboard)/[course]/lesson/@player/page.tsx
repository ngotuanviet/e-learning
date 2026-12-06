import LessonLeft from '@/app/(dashboard)/[course]/lesson/LessonLeft';
import PageNotFound from '@/app/not-found';
import { getCommentsByLesson } from '@/lib/actions/comment.actions';
import { getLessonBySlug } from '@/lib/actions/lesson.actions';
import { getRatingByUserCourse } from '@/lib/actions/rating.actions';
import { getUserById } from '@/lib/actions/user.actions';
import { ICourseUpdateLecture } from '@/types';
import { EUserStatus } from '@/types/enums';
import { auth } from '@clerk/nextjs/server';
import { getVideoPlaybackUrl } from '@/lib/actions/r2.actions';

const PlayerPage = async ({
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

  // Kiểm tra khoá học đã được mua hay chưa
  const userCourses = (findUser.user.courses || []).map((c: any) => String(c));
  if (!userCourses.includes(courseId)) return <PageNotFound />;

  const videoId = lessonCurrent?.video_url?.split('v=')[1] || '';
  const lectures = (res.lectures || []) as ICourseUpdateLecture[];
  const allLessons = lectures.flatMap((lecture) => lecture.lessons || []);

  const currentLessonIndex = allLessons.findIndex((el) => el.slug === lessonCurrent.slug);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : undefined;
  const nextLesson =
    currentLessonIndex !== -1 && currentLessonIndex < allLessons.length - 1
      ? allLessons[currentLessonIndex + 1]
      : undefined;

  const contentLesson = lessonCurrent.content;
  const url = `/${course}/lesson?slug=${slug}`;
  const userMongoId = String((findUser.user as any)._id || '');
  const [playableVideoUrl, userRatingRes, commentRes] = await Promise.all([
    getVideoPlaybackUrl(lessonCurrent?.video_url || ''),
    getRatingByUserCourse({ userId: userMongoId, courseId }),
    getCommentsByLesson(String(lessonCurrent._id)),
  ]);

  return (
    <LessonLeft
      lessonId={String(lessonCurrent._id)}
      courseId={courseId}
      userId={userMongoId}
      hasRated={userRatingRes.exists}
      comments={commentRes.comments}
      title={lessonCurrent?.title}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      course={course}
      videoId={videoId}
      videoUrl={playableVideoUrl}
      contentLesson={contentLesson}
      url={url}
    />
  );
};

export default PlayerPage;
