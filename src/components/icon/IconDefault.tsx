import React, { ComponentProps } from 'react'

const IconDefault = ({ props, children }: { props: ComponentProps<'svg'>, children: React.ReactNode }) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      {children}
    </svg>
  )
}

export default IconDefault