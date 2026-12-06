"use client"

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

import { toast } from "react-toastify"
import { useRouter } from "next/navigation"
import { useImmer } from "use-immer"
import { Textarea } from "@/components/ui/textarea"
import { ECourseLevel, ECourseStatus } from "@/types/enums"
import { ICourseUpdateParams } from "@/types"
import { updateCourse } from "@/lib/actions/course.actions"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { courseLevel, courseStatus } from "@/constants"
import IconAdd from "@/components/icon/IconAdd"
import { UploadButton } from "@/utils/uploadthing";
import Image from "next/image"
import VideoUploadR2 from "@/components/common/VideoUploadR2";


const formSchema = z.object({
  title: z.string().min(10, {
    message: "Tên khoá học phải có ít nhất 10 ký tự",
  }),
  slug: z.string().optional(),
  price: z.number().int().positive().optional(),
  sale_price: z.number().int().positive().optional(),
  intro_url: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  status: z.enum(Object.values(ECourseStatus)).optional(),
  level: z.enum(Object.values(ECourseLevel)).optional(),
  info: z.object({
    requirements: z.array(z.string()).optional(),
    benefits: z.array(z.string()).optional(),
    qa: z.array(z.object({
      question: z.string(),
      answer: z.string()
    })).optional()
  }).optional(),
  views: z.number().int().optional()
})
const CourseUpdate = ({ slug, course }: { slug: string, course: ICourseUpdateParams | undefined }) => {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [courseInfo, setCourseInfo] = useImmer({
    requirements: course?.info?.requirements || [],
    benefits: course?.info?.benefits || [],
    qa: course?.info?.qa || []
  })
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: course?.title,
      slug: course?.slug,
      price: course?.price,
      sale_price: course?.sale_price,
      intro_url: course?.intro_url,
      description: course?.description,
      image: course?.image,
      status: course?.status,
      level: course?.level,
      views: course?.views
    },
  })



  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)


    try {
      const res = await updateCourse({
        slug: slug,
        updateData: {
          ...values,
          info: courseInfo
        },
      })
      if (!res.success) {
        toast.error(res.message)
      }

      if (values.slug !== course?.slug) {
        router.replace(`/manage/course/update?slug=${values.slug}`)
      }
      toast.success(res.message)
    } catch (error) {
      console.log(error);

    
    } finally {
      setIsSubmitting(false)
    }
  }
  const watchImage = form.watch('image');

  return (
    <div className="mt-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} autoComplete="off" className="flex flex-col gap-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 items-start">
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
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Giá gốc</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="300.000"
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sale_price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Khuyến mãi</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="290.000"
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập thông tin khoá học"
                      className="h-50"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e)

                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="img">Ảnh</FormLabel>
                  <FormControl>


                    <div className="h-50 bg-white rounded-md border border-gray-200 flex items-center justify-center relative overflow-hidden">
                      {watchImage ? (
                        <>
                          <Image
                            fill
                            src={watchImage}
                            alt="Course thumbnail"
                            className="w-full h-full object-cover rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() => form.setValue("image", "")}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors z-10"
                            title="Xóa ảnh"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="size-4"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M18 6 6 18" />
                              <path d="m6 6 12 12" />
                            </svg>
                          </button>
                        </>
                      ) : (
                        <UploadButton
                          className="bg-primary"
                          endpoint="imageUploader"
                          onClientUploadComplete={(res) => {
                            form.setValue("image", res[0].ufsUrl);
                            toast.success("Upload ảnh thành công!");
                          }}
                          onUploadError={(error: Error) => {
                            toast.error(`Lỗi upload: ${error.message}`);
                          }}
                        />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="intro_url"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Video giới thiệu khoá học</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Dán link YouTube hoặc tải video trực tiếp lên R2 bên dưới"
                      {...field}
                    />
                  </FormControl>
                  <VideoUploadR2
                    folder={`courses/${course?.slug || slug || 'course'}/intro`}
                    value={field.value}
                    onChange={(url: string) => field.onChange(url)}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="views"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lượt xem</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trạng thái</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                      items={courseStatus.map((item) => ({
                        value: item.value,
                        label: item.title,
                      }))}
                    >
                      <SelectTrigger className="w-full h-12! rounded-md px-3 border border-gray-200 dark:border-gray-200/10 bg-white dark:bg-grayDarker">
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-grayDarker border border-gray-200 dark:border-gray-200/10">
                        {courseStatus.map((status) => (
                          <SelectItem
                            key={status.value}
                            value={status.value}
                            className="cursor-pointer"
                          >
                            {status.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trình độ</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                      items={courseLevel.map((item) => ({
                        value: item.value,
                        label: item.title,
                      }))}
                    >
                      <SelectTrigger className="w-full !h-12 rounded-md px-3 border border-gray-200 dark:border-gray-200/10 bg-white dark:bg-grayDarker">
                        <SelectValue placeholder="Chọn trình độ" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-grayDarker border border-gray-200 dark:border-gray-200/10">
                        {courseLevel.map((level) => (
                          <SelectItem
                            key={level.value}
                            value={level.value}
                            className="cursor-pointer"
                          >
                            {level.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="info.requirements"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center justify-between gap-5">
                    <span>Yêu cầu</span>
                    <button
                      type="button"

                      className="text-primary"
                      onClick={() => {
                        setCourseInfo((draft) => {
                          draft.requirements = draft.requirements || [];
                          draft.requirements.push("");
                        });
                      }}
                    >
                      <IconAdd className="size-5" />
                    </button>
                  </FormLabel>
                  <FormControl>
                    <div className="flex flex-col gap-y-3">
                      {courseInfo?.requirements?.map((r, i) => (
                        <Input
                          key={i}

                          placeholder={`Yêu cầu số ${i + 1}`}
                          value={r}
                          onChange={(e) => {
                            setCourseInfo((draft) => {
                              draft.requirements[i] = e.target.value;
                            });
                          }}
                        />
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="info.benefits"
              render={() => (
                <FormItem>
                  <FormLabel className="flex items-center justify-between gap-5">
                    <span>Lợi ích</span>
                    <button
                      type="button"
                      className="text-primary"
                      onClick={() => {
                        setCourseInfo((draft) => {
                          draft.benefits = draft.benefits || [];
                          draft.benefits.push("");
                        });
                      }}
                    >
                      <IconAdd className="size-5" />
                    </button>
                  </FormLabel>
                  <FormControl>
                    <div className="flex flex-col gap-y-3">
                      {courseInfo?.benefits?.map((r, i) => (
                        <Input
                          key={i}
                          placeholder={`Lợi ích số ${i + 1}`}
                          value={r}
                          onChange={(e) => {
                            setCourseInfo((draft) => {
                              draft.benefits[i] = e.target.value;
                            });
                          }}
                        />
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="info.qa"
              render={() => (
                <FormItem className="col-start-1 col-end-3">
                  <FormLabel className="flex items-center justify-between gap-5">
                    <span>Câu hỏi/Trả lời</span>
                    <button
                      type="button"
                      className="text-primary"
                      onClick={() => {
                        setCourseInfo((draft) => {
                          draft.qa = draft.qa || [];
                          draft.qa.push({
                            question: "",
                            answer: "",
                          });
                        });
                      }}
                    >
                      <IconAdd className="size-5" />
                    </button>
                  </FormLabel>

                  <FormControl>
                    <div className="flex flex-col gap-y-3">
                      {courseInfo?.qa?.map((qa, i) => (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5" key={i}>
                          <Input
                            placeholder={`Câu hỏi số ${i + 1}`}
                            value={qa.question}
                            onChange={(e) => {
                              setCourseInfo((draft) => {
                                draft.qa[i].question = e.target.value;
                              });
                            }}
                          />
                          <Input
                            placeholder={`Trả lời số ${i + 1}`}
                            value={qa.answer}
                            onChange={(e) => {
                              setCourseInfo((draft) => {
                                draft.qa[i].answer = e.target.value;
                              });
                            }}
                          />
                        </div>
                      ))}
                    </div>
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
            ) : "Cập nhật khoá học"}
          </Button>
        </form>
      </Form>
    </div>
  )
}

export default CourseUpdate
