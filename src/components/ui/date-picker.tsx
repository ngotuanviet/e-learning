"use client"

import * as React from "react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from "cn"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
  date?: Date | string
  setDate?: (date?: Date) => void
  placeholder?: string
  className?: string
}

export function DatePicker({
  date,
  setDate,
  placeholder = "Pick a date",
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  const parsedDate = React.useMemo(() => {
    if (!date) return undefined
    const d = typeof date === "string" ? new Date(date) : date
    return isNaN(d.getTime()) ? undefined : d
  }, [date])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        className={cn(
          "flex w-full items-center justify-center font-normal h-12 rounded-md px-3 text-sm border border-gray-200 focus:border-primary! transition-all dark:border-gray-200/10 bg-white dark:bg-grayDarker cursor-pointer outline-none gap-2 hover:border-gray-300 dark:hover:border-gray-700",
          !parsedDate && "text-muted-foreground",
          className
        )}
      >
        <CalendarIcon className="size-4 shrink-0 text-slate-500" />
        {parsedDate ? (
          <span className="text-foreground font-medium">
            {format(parsedDate, "dd/MM/yyyy", { locale: vi })}
          </span>
        ) : (
          <span>{placeholder}</span>
        )}
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 border-none bg-transparent shadow-none"
        align="start"
        sideOffset={6}
      >
        <Calendar
          mode="single"
          selected={parsedDate}
          onSelect={(selectedDate) => {
            setDate?.(selectedDate)
            setOpen(false)
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}