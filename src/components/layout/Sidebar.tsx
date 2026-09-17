'use client'
import ActiveLink from '@/components/common/ActiveLink'
import { ModeToggle } from '@/components/common/ModeToggle'
import { menuItemData } from '@/constants'
import { TMenuItem } from '@/types'
import { UserButton } from '@clerk/nextjs'

import Link from 'next/link'



const MenuItem = ({ name, url, icon }: TMenuItem) => {

  return <li><ActiveLink url={url}>{icon} {name}</ActiveLink></li>
}
const Sidebar = () => {
  return (
    <div className='p-5 border-r border-r-gray-200 h-screen dark:bg-grayDarker dark:border-r-gray-200/10 bg-white flex flex-col '>
      <Link href={'/'} className="font-bold text-3xl inline-block mb-5">
        <span className="text-primary font-bold">U</span>
        cademy</Link>
      <ul className='flex flex-col gap-2'>

        {
          menuItemData && menuItemData.map((item, index) => (
            <MenuItem key={index} name={item?.name} url={item?.url} icon={item.icon} />
          ))
        }
      </ul>
      <div className='flex justify-end  items-center mt-auto gap-5'>
        <ModeToggle />
        <UserButton />
      </div>

    </div>
  )
}

export default Sidebar
