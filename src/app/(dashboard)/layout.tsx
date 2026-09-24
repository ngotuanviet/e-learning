import Sidebar, { MenuItem } from '@/components/layout/Sidebar'
import React from 'react'
import { menuItemData } from '@/constants'
const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="wrapper block lg:grid lg:grid-cols-[300px_minmax(0,1fr)] pb-20 lg:pb-0">
      <Sidebar />
      <ul className="flex p-3 bgDarkMode border-t borderDarkMode lg:hidden fixed bottom-0 left-0 w-full justify-center gap-5 h-16">

        {
          menuItemData && menuItemData.map((item, index) => (
            <MenuItem key={index} name={item?.name} url={item?.url} icon={item.icon} onlyIcon />
          ))
        }

      </ul>
      {/* <div className='hidden lg:block'></div> */}
      <main className='p-5 h-screen overflow-y-scroll overflow-x-hidden'>{children}</main>
    </div>
  )
}

export default layout