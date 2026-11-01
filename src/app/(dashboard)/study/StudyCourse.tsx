"use client"
import { ICourse } from '@/app/database/course.model'
import { CourseGrid } from '@/components/common'
import CourseItem from '@/components/course/CourseItem'
import { lastLessonKey } from '@/constants'
import { useMemo, useSyncExternalStore } from 'react'

type LastLesson = {
  course: string
  lesson: string
}

const subscribe = (callback: () => void) => {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

const getSnapshot = () => {
  return localStorage.getItem(lastLessonKey) ?? '[]'
}

const getServerSnapshot = () => '[]'

const StudyCourse = ({ courses }: { courses: ICourse[] | undefined }) => {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const lastLesson = useMemo(() => {
    try {
      return JSON.parse(store) as LastLesson[]
    } catch {
      return []
    }
  }, [store])

  return (
    <CourseGrid>
      {
        Array.isArray(courses) &&
          courses.length > 0 ?
          courses.map((data: ICourse) => {
            const url = lastLesson?.find((el: LastLesson) => el.course === data.slug)?.lesson || ''

            return <CourseItem key={data.slug} data={data} cta="Tiếp tục học" url={url} />
          }) : <span>Không có khoá học nào</span>
      }
    </CourseGrid>
  )
}

export default StudyCourse
