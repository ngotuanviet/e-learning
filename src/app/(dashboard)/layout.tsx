import Sidebar, { MenuItem } from '@/components/layout/Sidebar'
import React from 'react'
import { menuItemData } from '@/constants'
const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="wrapper h-screen overflow-hidden block lg:grid lg:grid-cols-[300px_minmax(0,1fr)]">
      <Sidebar />
      <ul className="flex p-3 bgDarkMode border-t borderDarkMode lg:hidden fixed bottom-0 left-0 w-full justify-center z-50 gap-5 h-16">

        {
          menuItemData && menuItemData.map((item, index) => (
            <MenuItem key={index} name={item?.name} url={item?.url} icon={item.icon} onlyIcon />
          ))
        }

      </ul>
      {/* <div className='hidden lg:block'></div> */}
      <main className='p-5 h-full overflow-y-auto overflow-x-hidden pb-24 lg:pb-5'>{children}</main>
    </div>
  )
}

export default layout