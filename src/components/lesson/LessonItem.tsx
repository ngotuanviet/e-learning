'use client'
import { ILesson } from '@/app/database/lesson.model'
import { IconPlay } from '@/components/icon'
import { Checkbox } from '@/components/ui/checkbox';
import { createHistory } from '@/lib/actions/history.actions';
import { cn } from 'cn'
import Link from 'next/link'
import { ur } from 'zod/v4/locales';

interface LessonItemProps {
  lesson: ILesson;
  href?: string;
  className?: string;
  isActive?: boolean;
  isChecked?: boolean;
}

const LessonItem = ({ href, lesson, className, isActive, isChecked = false }: LessonItemProps) => {
  const handleCommitLesson = async (checked: boolean) => {
    try {
      await createHistory({
        params: {
          course: lesson.course.toString(),
          lesson: lesson._id,
          checked,
          path: href || "/",
        },
      })
    } catch (error) {

    }




  }
  const content = (
    <div
      className={cn(
        'flex items-center gap-3 text-sm font-medium bgDarkMode border borderDarkMode rounded-lg p-4 transition-all',
        isActive && 'ring-2 ring-primary text-primary font-semibold',
        className
      )}
    >

      {href && (
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            defaultChecked={isChecked}
            className='shrink-0 text-white size-5'
            onCheckedChange={(checked) => handleCommitLesson(checked)}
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