import { IHistory } from '@/app/database/history.model';
import { ILesson } from '@/app/database/lesson.model';
import LessonItem from '@/components/lesson/LessonItem';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ICourseUpdateLecture } from '@/types';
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

          return (
            <Accordion key={lecture._id} defaultValue={hasCurrentLesson ? [lecture._id] : []} >
              <AccordionItem value={lecture._id} className={'mb-2'}>
                <AccordionTrigger>
                  <div className={cn("flex items-center gap-3 justify-between w-full pr-5")}>
                    <div className="font-bold text-lg line-clamp-1">{lecture.title}</div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className={'bg-transparent! border-none py-4'}>
                  <div className="flex flex-col gap-3">
                    {
                      lecture.lessons.map((lesson) => (
                        <LessonItem
                          isChecked={histories?.some((el) => lesson._id === el.lesson?.toString())}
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