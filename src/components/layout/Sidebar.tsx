'use client'
import ActiveLink from '@/components/common/ActiveLink'
import { ModeToggle } from '@/components/common/ModeToggle'
import { IconUsers } from '@/components/icon'
import { menuItemData } from '@/constants'
import { TMenuItem } from '@/types'
import { useAuth, UserButton } from '@clerk/nextjs'

import Link from 'next/link'



const MenuItem = ({ name, url, icon }: TMenuItem) => {

  return <li><ActiveLink url={url}>{icon} {name}</ActiveLink></li>
}
const Sidebar = () => {
  const { userId } = useAuth()
  return (
    <div className='hidden p-5 border-r border-r-gray-200 h-screen dark:bg-grayDarker dark:border-r-gray-200/10 bg-white lg:flex flex-col '>
      <Link href={'/'} className="font-bold text-3xl inline-block mb-5">
        <span className="text-primary font-bold">U</span>
        cademy</Link >
      <ul className='flex flex-col gap-2'>

        {
          menuItemData && menuItemData.map((item, index) => (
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
