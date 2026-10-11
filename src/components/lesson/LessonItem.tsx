
import { ILesson } from '@/app/database/lesson.model'
import { IconPlay } from '@/components/icon'
import { cn } from 'cn'
import Link from 'next/link'

interface LessonItemProps {
  lesson: ILesson;
  href?: string;
  className?: string;
  isActive?: boolean;
}

const LessonItem = ({ href, lesson, className, isActive }: LessonItemProps) => {
  const content = (
    <div
      className={cn(
        'flex items-center gap-3 text-sm font-medium bgDarkMode border borderDarkMode rounded-lg p-4 transition-all',
        isActive && 'ring-2 ring-primary border-primary font-semibold',
        className
      )}
    >
      <IconPlay className='size-4 shrink-0' />
      <h4 className='truncate line-clamp-1'>{lesson.title}</h4>
      <span className='ml-auto text-xs font-semibold shrink-0'>{lesson.duration} phút</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className={cn("block", isActive && "pointer-events-none")}>
        {content}
      </Link>
    );
  }

  return content;
};

export default LessonItem