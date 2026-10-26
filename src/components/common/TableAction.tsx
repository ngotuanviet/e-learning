import React from 'react'

const TableAction = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex justify-start gap-x-4 my-2">
      {children}
    </div>
  )
}

export default TableAction