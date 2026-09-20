import Sidebar from '@/components/layout/Sidebar'
import React from 'react'

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="wrapper grid lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="sidebar ">
        <Sidebar />
      </aside>
      <main className='p-5 h-screen overflow-y-scroll overflow-x-hidden'>{children}</main>
    </div>
  )
}

export default layout