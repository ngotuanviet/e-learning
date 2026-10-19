"use client"
import { ICourse } from '@/app/database/course.model'
import { CourseGrid } from '@/components/common'
import CourseItem from '@/components/course/CourseItem'
import { lastLessonKey } from '@/constants'
import { useState } from 'react'

type LastLesson = {
  course: string
  lesson: string
}

const StudyCourse = ({ courses }: { courses: ICourse[] | undefined }) => {
  const [lastLesson] = useState<LastLesson[]>(() => {
    if (typeof window === 'undefined') return []

    try {
      const stored = window.localStorage.getItem(lastLessonKey)
      if (!stored) return []

      return JSON.parse(stored) as LastLesson[]
    } catch (e) {
      console.error(e)
      return []
    }
  })

  return (
    <CourseGrid>
      {
        Array.isArray(courses) &&
          courses.length > 0 ?
          courses.map((data: ICourse) => {
            const url = lastLesson?.find((el: LastLesson) => el.course === data.slug)?.lesson || '/'

            return <CourseItem key={data.slug} data={data} cta="Tiếp tục học" url={url} />
          }) : <span>Không có khoá học nào</span>
      }
    </CourseGrid>
  )
}

export default StudyCourse