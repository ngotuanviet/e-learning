'use client'
import { ILesson } from '@/app/database/lesson.model'
import * as z from "zod"
import { Editor } from '@tinymce/tinymce-react';

import { Button } from "@/components/ui/button"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import {
  Field,

  FieldError,

  FieldLabel,
} from "@/components/ui/field"
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { updateLesson } from '@/lib/actions/lesson.actions'
import { toast } from 'react-toastify'
import { useEffect, useRef } from 'react';
import { editorOptions } from '@/constants';
import { useTheme } from 'next-themes';
import VideoUploadR2 from '@/components/common/VideoUploadR2';
const formSchema = z.object({
  title: z.string(),
  slug: z.string().optional(),
  duration: z.number().optional(),
  video_url: z.string().optional(),
  content: z.string().optional()
})

const LessonItemUpdate = ({
  lesson,
  courseSlug,
}: {
  lesson: ILesson;
  courseSlug?: string;
}) => {
  const editorRef = useRef("")
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {

      title: lesson.title,
      slug: lesson.slug,
      duration: lesson.duration,
      video_url: lesson.video_url,
      content: lesson.content,
    },
  })
  const onSubmit = async (values: any) => {
    try {
      const res = await updateLesson({
        course: String(lesson.course),
        lecture: String(lesson.lecture),
        lessonId: lesson._id,
        updateData: {
          ...values
        }
      })
      if (!res.success) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
    } catch (error) {
      console.error(error);

    }
  }

  const { theme } = useTheme();
  return (
    <div>LessonItemUpdate

      <form id="form-lesson-update" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">

          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-lesson-update">
                  Tiêu đề:
                </FieldLabel>
                <Input
                  {...field}
                  id="form-lesson-update"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>

            )}

          />
          <Controller
            name="slug"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-lesson-update">
                  Đường dẫn:
                </FieldLabel>
                <Input
                  {...field}
                  id="form-lesson-update"
                  aria-invalid={fieldState.invalid}
                  placeholder="Login button not working on mobile"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>

            )}

          />
          <Controller
            name="duration"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-lesson-update">
                  Thời lượng:
                </FieldLabel>
                <Input
                  {...field}
                  id="form-lesson-update"
                  aria-invalid={fieldState.invalid}
                  placeholder="Vui lòng nhập thời lượng video"
                  autoComplete="off"
                  onChange={e => field.onChange(Number(e.target.value))}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>

            )}
          />
          <Controller
            name="video_url"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-lesson-update">
                  Video URL:
                </FieldLabel>
                <Input
                  {...field}
                  id="form-lesson-update"
                  aria-invalid={fieldState.invalid}
                  placeholder="nhập link video"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>

            )}

          />
          <div className="flex flex-col justify-end pb-1">
            <FieldLabel className="text-xs text-muted-foreground mb-2">
              Hoặc tải trực tiếp video lên Cloudflare R2:
            </FieldLabel>
            <VideoUploadR2
              value={form.watch('video_url')}
              folder={`courses/${courseSlug || 'course'}/lessons/${lesson.slug || lesson._id}`}
              onChange={(url) => form.setValue('video_url', url, { shouldDirty: true })}
              onDurationChange={(duration) => form.setValue('duration', duration, { shouldDirty: true })}
            />
          </div>
          <Controller
            name="content"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className='col-start-1 col-end-3'>
                <FieldLabel htmlFor="form-lesson-update">
                  Nội dung:
                </FieldLabel>
                <Editor
                  apiKey={process.env.NEXT_PUBLIC_TINY_MCE_API_KEY}
                  onInit={(_evt, editor) => {
                    (editorRef.current = editor).setContent(
                      lesson.content || ""
                    );
                  }}
                  value={field.value}
                  {...editorOptions(field, theme)}
                />
              </Field>

            )}

          />
        </div>
        <div className='flex justify-end gap-5 mt-10 font-semibold items-center '>
          <Button type="submit" className={'cursor-pointer'} form="form-lesson-update">
            Cập nhật
          </Button>
          <Link href={'/'} className='text-sm text-slate-500' >Xem trước</Link>
        </div>

      </form>
    </div>
  )
}

export default LessonItemUpdate