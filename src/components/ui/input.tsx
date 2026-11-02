import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        " flex outline-none h-12 rounded-md px-3 w-full text-sm border border-gray-200 focus:border-primary! transition-all dark:border-gray-200/10 bg-white dark:bg-grayDarker disabled:bg-gray-300 dark:disabled:bg-grayDarkest",
        className
      )}
      {...props}
    />
  )
}

export { Input }
