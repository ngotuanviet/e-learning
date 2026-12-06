"use client";
import { ILesson } from '@/app/database/lesson.model';
import { IconArrowLeft, IconArrowRight } from '@/components/icon';
import RatingButton from '@/components/lesson/RatingButton';
import { Button } from '@/components/ui/button';
import useGlobalStore from '@/store';
import { useRouter } from 'next/navigation';
import React from 'react';

const LessonNavigation = ({
  prevLesson,
  nextLesson,
  course,
  courseId,
  userId,
  hasRated
}: {
  prevLesson: ILesson | undefined;
  nextLesson: ILesson | undefined;
  course: string;
  courseId?: string;
  userId: string | undefined;
  hasRated: boolean;
}) => {
  const router = useRouter();
  const { setExpandedPlayer, expandedPlayer } = useGlobalStore()

  const handleNavigate = (slug?: string) => {
    if (!slug) return;
    router.push(`/${course}/lesson?slug=${slug}`);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className='gap-3 flex text-white'>
        <Button
          type="button"
          onClick={() => handleNavigate(prevLesson?.slug)}
          className={'size-10 p-2'}
          disabled={!prevLesson}
        >
          <IconArrowLeft />
        </Button>
        <Button
          type="button"
          onClick={() => handleNavigate(nextLesson?.slug)}
          className={'size-10 '}
          disabled={!nextLesson}
        >
          <IconArrowRight />
        </Button>
      </div>
      <div className='flex gap-x-3 '>

        <RatingButton
          courseId={courseId || course}
          userId={userId}
          initialHasRated={hasRated}
        />
        <Button onClick={() => setExpandedPlayer(!expandedPlayer)} className={'hidden lg:inline-flex p-5'}>{expandedPlayer ? "Mặc định" : "Mở rộng"}</Button>
      </div>

    </div>
  );
};

export default LessonNavigation;