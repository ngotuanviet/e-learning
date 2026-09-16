import Sidebar from '@/components/layout/Sidebar'
import React from 'react'

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="wrapper grid grid-cols-[300px_minmax(0,1fr)] ">
      <aside className="sidebar  ">
        <Sidebar />
      </aside>
      <main>{children}</main>
    </div>
  )
}

export default layout