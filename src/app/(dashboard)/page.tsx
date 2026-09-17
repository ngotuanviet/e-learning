import CourseGrid from '@/components/common/CourseGrid'
import CourseItem from '@/components/course/CourseItem'
import Heading from '@/components/typography/Heading'
import createUser from '@/lib/actions/user.actions'

const page = async () => {
  // const user = await createUser({
  //   clerkId: '231412',
  //   email: 'ngotuanviet9@gmail.com',
  //   name: 'ngotuanviet',
  //   username: 'ngotuanviet'
  // })
  return (
    <div><Heading>Khám phá</Heading>
      <CourseGrid>
        <CourseItem />
        <CourseItem />
        <CourseItem />
        <CourseItem />
      </CourseGrid>


    </div >
  )
}

export default page