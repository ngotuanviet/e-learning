import { ICourse } from '@/app/database/course.model';
import CourseGrid from '@/components/common/CourseGrid'
import CourseItem from '@/components/course/CourseItem'
import Heading from '@/components/common/Heading'
import { getCourseAllPublic } from '@/lib/actions/course.actions';

const page = async () => {
  const res = await getCourseAllPublic() || [];

  if (!res.success) return null;

  return (
    <div><Heading>Khám phá</Heading>
      <CourseGrid>

        {
          Array.isArray(res.course) &&
          res.course.map((data: ICourse) => (
            <CourseItem key={data.slug} data={data} />
          ))
        }

      </CourseGrid>


    </div >
  )
}

export default page