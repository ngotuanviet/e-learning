import { auth } from '@clerk/nextjs/server'

import React from 'react'

const AdminLayOut = async ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, redirectToSignIn, userId } = await auth()
  console.log("🚀 ~ AdminLayOut ~ userId:", userId)

  if (!isAuthenticated) return redirectToSignIn()
  return (
    <div>{children}</div>
  )
}

export default AdminLayOut