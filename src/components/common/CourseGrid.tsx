import React from 'react'

const CourseGrid = ({ children }: { children: React.ReactNode }) => {
  return (
    <div> <div className='grid gap-4 xs:grid-cols-1 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-2 2xl:grid-cols-4 xl:grid-cols-4 lg:gap-8 mt-8 course-slider'>
      {children}
    </div></div>
  )
}

export default CourseGrid