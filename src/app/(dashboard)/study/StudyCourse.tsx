"use client"
import { ICourse } from '@/app/database/course.model'
import { CourseGrid } from '@/components/common'
import CourseItem from '@/components/course/CourseItem'
import { lastLessonKey } from '@/constants'

const StudyCourse = ({ courses }: { courses: ICourse[] | undefined }) => {

  const lastLesson = JSON.parse(localStorage.getItem(lastLessonKey) || '[]')


  return (
    <CourseGrid>
      {
        Array.isArray(courses) &&
          courses.length > 0 ?
          courses.map((data: ICourse) => {
            const url = lastLesson?.find((el: any) => el.course === data.slug)?.lesson || '/'


            return <CourseItem key={data.slug} data={data} cta="Tiếp tục học" url={url} />
          }

          ) : <span>Không có khoá học nào</span>
      }
    </CourseGrid>
  )
}

export default StudyCourse