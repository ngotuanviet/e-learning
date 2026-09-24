import CourseManage from '@/components/course/CourseManage'
import { getCourseAll } from '@/lib/actions/course.actions'
import React from 'react'

const PageCourse = async ({ searchParams }: { searchParams: { slug: string } }) => {
  const res = await getCourseAll()
  if (!res.success) return null
  return (
    <CourseManage course={res.course || []} />
  )
}

export default PageCourse