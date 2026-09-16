import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const CourseItem = () => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <Link href={"#"} className='block h-[200px] relative'>
        {/* Nếu để fill thì image sẽ thành absolute */}
        <Image loading="eager" src={"https://images.unsplash.com/photo-1773332585771-5c9c5fa642d1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwxfHx8ZW58MHx8fHx8"} width={300} height={200} sizes='@media (min-width: 640px) 300px, 100vw' className='w-full h-full object-cover rounded-sm' alt='ảnh' />
      </Link>
    </div>
  )
}

export default CourseItem