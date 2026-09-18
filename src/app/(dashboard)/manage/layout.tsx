import PageNotFound from '@/app/not-found'
import { getUserById } from '@/lib/actions/user.actions'
import { EUserRole } from '@/types/enums'
import { auth } from '@clerk/nextjs/server'

import React from 'react'

const AdminLayOut = async ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, redirectToSignIn } = await auth()
  const { userId } = await auth()
  const user = await getUserById(userId || '')
  if (user && user.role !== EUserRole.ADMIN) return <PageNotFound />

  if (!isAuthenticated) return redirectToSignIn()
  return (
    <div>{children}</div>
  )
}

export default AdminLayOut