import Sidebar, { MenuItem, MobileHeader } from '@/components/layout/Sidebar'
import React from 'react'
import { menuItemData } from '@/constants'
import { auth } from '@clerk/nextjs/server'
import { getUserById } from '@/lib/actions/user.actions'
import { EUserRole, EUserStatus } from '@/types/enums'
import { canAccessManageRoute } from '@/utils/permissions'

const layout = async ({ children }: { children: React.ReactNode }) => {
  let userRole: EUserRole | undefined = undefined
  try {
    const { userId } = await auth()
    if (userId) {
      const res = await getUserById(userId)
      if (res.user && res.user.status !== EUserStatus.BANNED) {
        userRole = res.user.role || EUserRole.USER
      }
    }
  } catch {
    userRole = undefined
  }

  const visibleMenuItems = menuItemData.filter((item) =>
    canAccessManageRoute(userRole, item.url)
  )

  return (
    <div className="wrapper min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-[300px_minmax(0,1fr)]">
      <MobileHeader />
      <Sidebar userRole={userRole} />
      <ul className="flex px-2 py-2 bgDarkMode border-t borderDarkMode lg:hidden fixed bottom-0 left-0 w-full justify-around items-center z-50 gap-1 h-16 overflow-x-auto">

        {
          visibleMenuItems.map((item, index) => (
            <MenuItem key={index} name={item?.name} url={item?.url} icon={item.icon} onlyIcon />
          ))
        }

      </ul>
      {/* <div className='hidden lg:block'></div> */}
      <main className='p-4 sm:p-5 h-full lg:overflow-y-auto overflow-x-hidden pb-24 lg:pb-5'>{children}</main>
    </div>
  )
}

export default layout