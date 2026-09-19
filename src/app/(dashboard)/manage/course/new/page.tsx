import Heading from "@/components/common/Heading"
import { CourseAddNew } from "@/components/course/CourseAddNew"
import { getUserById } from "@/lib/actions/user.actions"
import { auth } from "@clerk/nextjs/server"


const page = async () => {
  const { userId } = await auth()
  if (!userId) return null
  const mongoUser = await getUserById(userId);

  if (!mongoUser.success) return null
  return (
    <div>
      <Heading>Tạo khoá học mới</Heading>
      <CourseAddNew
        user={JSON.parse(JSON.stringify(mongoUser.user))} />
    </div>
  )
}

export default page