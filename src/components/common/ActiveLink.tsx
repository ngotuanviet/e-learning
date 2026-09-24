'use client'

import { TActiveLinkProps } from '@/types'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ActiveLink = ({ url, children }: TActiveLinkProps) => {
  const pathname = usePathname()
  const isActive = url === pathname
  return (
    <Link className={`p-3 rounded-md flex items-center gap-3 font-medium  dark:text-grayDark  transition-all ${isActive ? ' bg-primary/10 svg-animate font-semibold ml-1 dark:text-primary' : ' hover:text-primary! hover:bg-primary/10!'} `} href={url}>{children}</Link>
  )
}

export default ActiveLink
