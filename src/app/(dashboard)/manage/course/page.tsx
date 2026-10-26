import CourseManage from '@/components/course/CourseManage'
import { getCourseAll } from '@/lib/actions/course.actions'
import { ECourseStatus } from '@/types/enums'

const PageCourse = async ({ searchParams }: {
  searchParams: Promise<{
    page?: number,
    search?: string,
    status?: ECourseStatus
  }>
}
) => {
  const { page, search, status } = await searchParams
  const res = await getCourseAll({ page: page || 1, limit: 10, search: search || "", status: status || ECourseStatus.APPROVED })
  if (!res.success) return null
  return (
    <CourseManage course={res.course || []} total={res.total || 0} />
  )
}

export default PageCourse