'use client';

import LessonNavigation from '@/app/(dashboard)/[course]/lesson/LessonNavigation';
import { ILesson } from '@/app/database/lesson.model';
import CommentSection from '@/components/comment/CommentSection';
import Heading from '@/components/common/Heading';
import RatingButton from '@/components/lesson/RatingButton';
import { lastLessonKey } from '@/constants';
import { createHistory } from '@/lib/actions/history.actions';
import useGlobalStore from '@/store';
import { TCommentItem } from '@/types';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

function getYoutubeVideoId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|[?&]v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

interface LessonLeftProps {
  lessonId?: string;
  courseId?: string;
  userId?: string;
  hasRated?: boolean;
  comments?: TCommentItem[];
  videoId?: string;
  videoUrl?: string;
  nextLesson: ILesson | undefined;
  prevLesson: ILesson | undefined;
  title: string;
  course: string;
  contentLesson: string;
  url: string;
}

const LessonLeft = ({
  lessonId,
  courseId,
  userId,
  hasRated = false,
  comments = [],
  videoId,
  videoUrl = '',
  nextLesson,
  prevLesson,
  title,
  course,
  contentLesson,
  url,
}: LessonLeftProps) => {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { expandedPlayer } = useGlobalStore()
  // Lưu lịch sử bài học vừa xem vào localStorage
  useEffect(() => {
    let results: any[] = JSON.parse(localStorage?.getItem(lastLessonKey) || '[]');
    const item = { course: course, lesson: url };
    results = results.filter((el) => el.course !== course);
    results.push(item);
    localStorage.setItem(lastLessonKey, JSON.stringify(results));
  }, [course, url]);

  // Xử lý khi kết thúc video: Đánh dấu hoàn thành & tự động chuyển bài tiếp theo
  const handleVideoEnded = useCallback(async () => {
    // 1. Tự động đánh dấu bài học hoàn thành
    if (lessonId && (courseId || course)) {
      try {
        await createHistory({
          params: {
            course: courseId || course,
            lesson: lessonId,
            checked: true,
            path: url,
          },
        });
      } catch (err) {
        console.error('Lỗi khi đánh dấu hoàn thành bài học:', err);
      }
    }

    // 2. Tự động chuyển sang bài tiếp theo nếu có
    if (nextLesson?.slug) {
      toast.info(`Chuyển sang bài: ${nextLesson.title || 'tiếp theo'}`, {
        autoClose: 2000,
      });
      router.push(`/${course}/lesson?slug=${nextLesson.slug}`);
    } else {
      toast.success('🎉 Bạn đã hoàn thành toàn bộ bài học trong khoá học này!');
    }
  }, [lessonId, courseId, course, url, nextLesson, router]);

  // Xác định video YouTube hay video trực tiếp (Cloudflare R2 / MP4)
  const resolvedUrl = videoUrl || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '');
  const youtubeId = getYoutubeVideoId(resolvedUrl) || videoId;
  const isDirectVideo =
    !youtubeId &&
    Boolean(
      resolvedUrl.includes('.mp4') ||
      resolvedUrl.includes('.webm') ||
      resolvedUrl.includes('r2.dev') ||
      resolvedUrl.includes('r2.cloudflarestorage.com') ||
      resolvedUrl.includes('courses/') ||
      resolvedUrl.includes('videos/')
    );

  // Lắng nghe sự kiện kết thúc từ YouTube IFrame (nếu phát từ YouTube)
  useEffect(() => {
    if (!youtubeId) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        // YT.PlayerState.ENDED === 0
        if (data?.event === 'onStateChange' && data?.info === 0) {
          handleVideoEnded();
        }
      } catch {
        // bỏ qua message không liên quan
      }
    };

    window.addEventListener('message', handleMessage);

    // Kích hoạt postMessage listening cho iframe YouTube
    const timer = setTimeout(() => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'listening', id: 1 }),
          '*'
        );
      }
    }, 1200);

    return () => {
      window.removeEventListener('message', handleMessage);
      clearTimeout(timer);
    };
  }, [youtubeId, handleVideoEnded]);

  // Dừng video / audio khi unmount hoặc chuyển bài học
  useEffect(() => {
    const videoEl = videoRef.current;
    const iframeEl = iframeRef.current;
    return () => {
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
      if (iframeEl?.contentWindow) {
        iframeEl.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
          '*'
        );
      }
    };
  }, [lessonId]);

  return (
    <div>
      <div className="relative mb-5 aspect-video overflow-hidden rounded-lg bg-black">
        {isDirectVideo ? (
          <video
            key={lessonId || resolvedUrl}
            ref={videoRef}
            className="w-full h-full rounded-lg bg-black object-contain"
            controls
            playsInline
            src={resolvedUrl}
            onEnded={handleVideoEnded}
          />
        ) : youtubeId ? (
          <iframe
            key={lessonId || youtubeId}
            ref={iframeRef}
            className="w-full h-full object-fill rounded-lg"
            src={`https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&rel=0`}
            title="Lesson Video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            Bài học này chưa có video
          </div>
        )}
      </div>

      <LessonNavigation
        courseId={courseId}
        userId={userId}
        hasRated={hasRated}
        nextLesson={nextLesson}
        prevLesson={prevLesson}
        course={course}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Heading className="mt-0">{title}</Heading>
      </div>
      {contentLesson && (
        <div className="p-5 mt-10 rounded-lg bgDarkMode border borderDarkMode entry-content">
          <div dangerouslySetInnerHTML={{ __html: contentLesson }} />
        </div>
      )}

      {lessonId && (
        <CommentSection
          lessonId={lessonId}
          userId={userId}
          comments={comments}
          path={url}
        />
      )}
    </div>
  );
};

export default LessonLeft;
