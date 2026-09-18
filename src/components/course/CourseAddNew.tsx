"use client"

import * as React from "react"
import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import slugify from 'slugify'
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const formSchema = z.object({
  title: z.string().min(10, {
    message: "Tên khoá học phải có ít nhất 10 ký tự",
  }),
  slug: z.string().optional()
})

export function CourseAddNew() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      slug: "",
    },
  })


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      const data = {
        title: values.title,
        slug: slugify(values.title, { lower: true, locale: 'vi' })
      }
      console.log(data)
      // TODO: Gọi Server Action tạo khoá học tại đây
      // const res = await createCourse(values)
      // if (res?.slug) {
      //   router.push(`/manage/course/update?slug=${res.slug}`)
      // }
    } catch (error) {
      console.error("Error creating course:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-8 max-w-200">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} autoComplete="off" className="flex flex-col gap-y-2">
          <div className="grid grid-cols-2 md:grid-cols-2 gap-8 items-start">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên khoá học *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="VD: Khoá học NextJS Pro"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e)
                        form.setValue('slug', slugify(e.target.value, { lower: true, locale: 'vi' }))
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Đường dẫn khoá học </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="khoa-hoc-nextjs-pro"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button

            type="submit"
            size={'lg'}
            variant={"primary"}
            disabled={isSubmitting}
            className="w-40 font-bold"
          >
            {isSubmitting ? (
              <>
                <div className="rounded-full size-5 border-2 border-white border-t-transparent border-b-transparent animate-spin"></div>
                <span>Đang gửi</span>
              </>
            ) : "Tạo khoá học"}
          </Button>
        </form>
      </Form>
    </div>
  )
}
