'use client'
import { ILesson } from '@/app/database/lesson.model'
import { IconPlay } from '@/components/icon'
import { Checkbox } from '@/components/ui/checkbox';
import { createHistory } from '@/lib/actions/history.actions';
import { cn } from 'cn'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface LessonItemProps {
  lesson: ILesson;
  href?: string;
  className?: string;
  isActive?: boolean;
  isChecked?: boolean;
}

const LessonItem = ({ href, lesson, className, isActive, isChecked = false }: LessonItemProps) => {
  const router = useRouter();
  const [prevIsChecked, setPrevIsChecked] = useState(isChecked);
  const [checked, setChecked] = useState(isChecked);

  if (isChecked !== prevIsChecked) {
    setPrevIsChecked(isChecked);
    setChecked(isChecked);
  }

  const handleCommitLesson = async (nextChecked: boolean) => {
    setChecked(nextChecked);
    try {
      await createHistory({
        params: {
          course: lesson.course.toString(),
          lesson: lesson._id,
          checked: nextChecked,
          path: href || "/",
        },
      });
      router.refresh();
    } catch (error) {
      setChecked(!nextChecked);
    }
  }
  const content = (
    <div
      className={cn(
        'flex items-center gap-3 text-sm font-medium bgDarkMode border borderDarkMode rounded-lg p-4 transition-all',
        isActive && 'ring-2 ring-primary text-primary font-bold',
        className
      )}
    >

      {href && (
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={checked}
            className='shrink-0 text-white size-5'
            onCheckedChange={(val) => handleCommitLesson(Boolean(val))}
          />
        </div>
      )}

      <IconPlay className='size-4 shrink-0' />
      <h4 className='truncate line-clamp-1'>{lesson.title}</h4>
      <span className='ml-auto text-xs font-semibold shrink-0'>{lesson.duration} phút</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className={cn("block ")}>
        {content}
      </Link>
    );
  }

  return content;
};

export default LessonItem