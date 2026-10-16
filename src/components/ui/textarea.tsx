import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex outline-none h-12 min-h-20 resize-none rounded-md p-3 w-full text-sm border border-gray-200 focus:border-primary! transition-all dark:border-gray-200/10 bg-white dark:bg-grayDarker focus-primary",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
