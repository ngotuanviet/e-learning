import CourseGrid from '@/components/common/CourseGrid'
import CourseItem from "@/components/course/CourseItem"
import Heading from "@/components/common/Heading"
import { getUserCourses } from "@/lib/actions/user.actions"
import { ICourse } from "@/app/database/course.model"
import StudyCourse from '@/app/(dashboard)/study/StudyCourse'

export const dynamic = "force-dynamic";

const page = async () => {
  const res = await getUserCourses()

  return (
    <div><Heading>Khu vực học tập</Heading>
      <StudyCourse courses={res.courses} />


    </div>
  )
}

export default page