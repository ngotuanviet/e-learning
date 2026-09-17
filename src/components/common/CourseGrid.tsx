import React from 'react'

const CourseGrid = ({ children }: { children: React.ReactNode }) => {
  return (
    <div> <div className='grid xs:grid-cols-1 lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-8 mt-8'>
      {children}
    </div></div>
  )
}

export default CourseGrid