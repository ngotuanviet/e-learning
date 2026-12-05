import { IHistory } from '@/app/database/history.model';
import { ILesson } from '@/app/database/lesson.model';
import LessonItem from '@/components/lesson/LessonItem';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ICourseUpdateLecture } from '@/types';
import { formatDuration } from '@/utils';
import { cn } from 'cn';

const LessonContent = ({
  histories = [],
  lectures,
  lessonCurrent,
  slug,
  course,
}: {
  histories?: IHistory[];
  lectures: ICourseUpdateLecture[] | undefined;
  lessonCurrent?: ILesson | undefined;
  slug?: string;
  course?: string;
}) => {
  return (
    <div className="flex flex-col">

      {
        lectures?.map((lecture: ICourseUpdateLecture) => {
          const hasCurrentLesson = lecture.lessons?.some((l) => l.slug === lessonCurrent?.slug);
          const totalLessons = lecture.lessons?.length || 0;
          const completedCount = lecture.lessons?.filter((l) =>
            histories?.some((h) => h.lesson?.toString() === l._id?.toString())
          ).length || 0;
          const totalDuration = lecture.lessons?.reduce((acc, cur) => acc + (cur.duration || 0), 0) || 0;

          return (
            <Accordion key={lecture._id} defaultValue={hasCurrentLesson ? [lecture._id] : []} >
              <AccordionItem value={lecture._id} className={'mb-2'}>
                <AccordionTrigger>
                  <div className="flex flex-col gap-1 w-full pr-5 text-left">
                    <div className="font-bold text-lg line-clamp-1">{lecture.title}</div>
                    <div className="text-xs font-normal text-slate-400">
                      {course ? `${completedCount} / ${totalLessons} bài` : `${totalLessons} bài`} • {formatDuration(totalDuration)}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className={'bg-transparent! border-none py-4'}>
                  <div className="flex flex-col gap-3">
                    {
                      lecture.lessons.map((lesson) => (
                        <LessonItem
                          isChecked={histories?.some(
                            (el) => lesson._id?.toString() === el.lesson?.toString()
                          )}
                          key={lesson._id}
                          lesson={lesson}
                          href={!course ? '' : `/${course}/lesson?slug=${lesson.slug}`}
                          isActive={!slug ? false : lesson.slug === slug}
                        />
                      ))
                    }
                  </div>
                </AccordionContent>
              </AccordionItem>

            </Accordion>
          )
        }

        )
      }

    </div>
  )
}

export default LessonContent