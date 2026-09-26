import Heading from '@/components/common/Heading';
import CourseUpdateContent from '@/components/course/CourseUpdateContent';
import { getCourseBySlug } from '@/lib/actions/course.actions'

const PageCourse = async ({ searchParams }: { searchParams: { slug: string } }) => {
  const { slug } = await searchParams
  const res = await getCourseBySlug(slug)

  if (!res.success) return <div>Không tìm thấy khoá học</div>
  return (
    <>
      <Heading className='mb-10'>
        Nội dung: <strong className='text-primary'> {res.course?.title}</strong>
      </Heading>
      <CourseUpdateContent course={res.course} />
    </>

  )
}

export default PageCourse