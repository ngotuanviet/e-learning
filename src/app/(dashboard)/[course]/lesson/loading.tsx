import React from 'react'

const loading = () => {
  return (
    <div className='grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10 items-start '>
      <div>
        <div className="aspect-video rounded-lg skeleton mb-5 "></div>
        <div className="flex items-center gap-x-5 mb-5">
          <div className='size-10 rounded-lg skeleton'></div>
          <div className='size-10 rounded-lg skeleton'></div>
        </div>
        <div className='w-full h-9 mb-10 skeleton'></div>
      </div>
      <div>
        <div className='h-3 w-full  mb-2 skeleton '>

        </div>
        <div className="flex flex-col gap-3 ">

          <div className='skeleton w-full h-14 rounded-lg'></div>
          <div className='skeleton w-full h-14 rounded-lg '></div>



        </div>
      </div>
    </div>
  )
}

export default loading