import PageNotFound from '@/app/not-found'
import Heading from '@/components/common/Heading'
import CourseUpdate from '@/components/course/CourseUpdate'
import { getCourseBySlug } from '@/lib/actions/course.actions'

interface PageProps {
  searchParams: Promise<{
    slug: string
  }>
}

const page = async ({ searchParams }: PageProps) => {
  const { slug } = await searchParams
  const res = await getCourseBySlug(slug)
  if (!res.success) return <PageNotFound />
  return (
    <>
      <Heading className='mb-8' >Cập nhật khoá học</Heading>
      <CourseUpdate slug={slug} course={res.course} />
    </>
  )
}

export default page