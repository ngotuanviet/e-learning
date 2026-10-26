"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"
import { vi } from "date-fns/locale"
import { cn } from "cn"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={vi}
      showOutsideDays={showOutsideDays}
      className={cn(
        "p-4 bg-white dark:bg-grayDarker rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl w-[350px]",
        className
      )}
      classNames={{
        months: "flex flex-col gap-4",
        month: "flex flex-col gap-3",
        month_caption: "flex justify-center pt-1 relative items-center w-full mb-1",
        caption_label: "text-base font-semibold capitalize text-gray-900 dark:text-gray-100",
        nav: "flex items-center",
        button_previous: cn(
          "absolute left-1 size-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
        ),
        button_next: cn(
          "absolute right-1 size-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
        ),
        month_grid: "w-full border-collapse",
        weekdays: "grid grid-cols-7 mb-2 text-center",
        weekday:
          "text-slate-400 font-semibold text-xs text-center py-1 uppercase tracking-wider",
        week: "grid grid-cols-7 gap-1 my-1",
        day: "h-10 w-10 text-center text-sm p-0 flex items-center justify-center relative",
        day_button: cn(
          "size-9 rounded-lg font-medium text-sm transition-all flex items-center justify-center hover:bg-primary/20 hover:text-primary cursor-pointer text-gray-800 dark:text-gray-200"
        ),
        selected:
          "bg-primary! text-white! font-bold rounded-lg shadow-md hover:bg-primary! hover:text-white!",
        today: "border border-primary text-primary font-bold rounded-lg",
        outside:
          "opacity-30 text-slate-400 hover:opacity-50",
        disabled: "opacity-20 cursor-not-allowed",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          const Icon = orientation === "left" ? ChevronLeft : ChevronRight
          return <Icon className="size-4" />
        },
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
