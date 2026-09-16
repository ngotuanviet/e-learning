import CourseItem from '@/components/course/CourseItem'
import Heading from '@/components/typography/Heading'
import React from 'react'

const page = () => {
  return (
    <div><Heading>Khám phá</Heading>
      <div className='grid xs:grid-cols-1 lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-8 mt-8'>
        <CourseItem />
        <CourseItem />
        <CourseItem />
        <CourseItem />
      </div>
    </div>
  )
}

export default page