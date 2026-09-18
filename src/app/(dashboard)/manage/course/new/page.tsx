import Heading from "@/components/common/Heading"
import { CourseAddNew } from "@/components/course/CourseAddNew"


const page = async () => {
  return (
    <div>
      <Heading>Tạo khoá học mới</Heading>
      <CourseAddNew />
    </div>
  )
}

export default page