'use client'
import ActiveLink from '@/components/common/ActiveLink'
import { ModeToggle } from '@/components/common/ModeToggle'
import { IconUsers } from '@/components/icon'
import { menuItemData } from '@/constants'
import { TMenuItem } from '@/types'
import { EUserRole } from '@/types/enums'
import { canAccessManageRoute } from '@/utils/permissions'
import { useAuth, UserButton } from '@clerk/nextjs'

import Link from 'next/link'



export const MenuItem = ({ name, url, icon, onlyIcon }: TMenuItem) => {

  return <li><ActiveLink url={url}>{icon} {onlyIcon ? null : name}</ActiveLink></li>
}

export const MobileHeader = () => {
  const { userId } = useAuth()
  return (
    <header className="flex lg:hidden items-center justify-between px-4 py-3 border-b borderDarkMode bgDarkMode sticky top-0 z-40">
      <Link href={'/'} className="font-bold text-2xl inline-block">
        <span className="text-primary font-bold">U</span>
        cademy
      </Link>
      <div className="flex items-center gap-3">
        <ModeToggle />
        {!userId ? (
          <Link
            href="/sign-in"
            className="size-9 rounded-lg bg-primary flex text-white items-center justify-center p-1"
            aria-label="Đăng nhập"
          >
            <IconUsers className="size-4" />
          </Link>
        ) : (
          <UserButton />
        )}
      </div>
    </header>
  )
}

const Sidebar = ({ userRole }: { userRole?: EUserRole }) => {
  const { userId } = useAuth()
  const visibleMenuItems = menuItemData.filter((item) =>
    canAccessManageRoute(userRole, item.url)
  )

  return (
    <div className='hidden p-5 border-r borderDarkMode bgDarkMode h-screen  lg:flex flex-col '>
      <Link href={'/'} className="font-bold text-3xl inline-block mb-5">
        <span className="text-primary font-bold">U</span>
        cademy</Link >
      <ul className='flex flex-col gap-2'>

        {
          visibleMenuItems.map((item, index) => (
            <MenuItem key={index} name={item?.name} url={item?.url} icon={item.icon} />
          ))
        }
      </ul>
      <div className='flex justify-end  items-center mt-auto gap-5'>
        <ModeToggle />
        {!userId ?
          <Link href={"/sign-in"} className='size-10 rounded-lg bg-primary flex  text-white items-center justify-center p-1'>
            <IconUsers className='size-5' />
          </Link> : <UserButton />
        }


      </div>

    </div >
  )
}

export default Sidebar
