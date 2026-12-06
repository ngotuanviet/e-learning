import PageNotFound from '@/app/not-found'
import { getUserById } from '@/lib/actions/user.actions'
import { EUserRole, EUserStatus } from '@/types/enums'
import { auth } from '@clerk/nextjs/server'

import React from 'react'

const AdminLayOut = async ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, redirectToSignIn, userId } = await auth()
  if (!isAuthenticated) return redirectToSignIn()

  const res = await getUserById(userId || '')
  const userRole = res.user?.role
  const isBanned = res.user?.status === EUserStatus.BANNED
  const allowedRoles = [EUserRole.ADMIN, EUserRole.EXPERT]

  if (!res.user || isBanned || !userRole || !allowedRoles.includes(userRole)) {
    return <PageNotFound />
  }

  return <div>{children}</div>
}

export default AdminLayOut