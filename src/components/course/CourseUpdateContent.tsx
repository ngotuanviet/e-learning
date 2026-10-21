'use client'

import { ILesson } from "@/app/database/lesson.model"
import { IconCancel, IconCheckCircle, IconDelete, IconEdit } from "@/components/icon"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import slugify from 'slugify'

import { Input } from "@/components/ui/input"
import { commonClassNames } from "@/constants"
import { createLecture, updateLecture } from "@/lib/actions/lecture.actions"
import { createLesson, updateLesson } from "@/lib/actions/lesson.actions"
import { ICourseUpdateParams, ICourseUpdateLecture } from "@/types"
import { cn } from "cn"
import { MouseEvent, useState } from "react"
import { toast } from "react-toastify"
import Swal from "sweetalert2"
import LessonItemUpdate from "@/components/lesson/LessonItemUpdate"
const CourseUpdateContent = ({ course }: { course: ICourseUpdateParams | undefined }) => {
  const lectures = course?.lectures
  const [lectureEdit, setLectureEdit] = useState('')
  const [lectureIdEdit, setLectureIdEdit] = useState('')
  const [lessonIdEdit, setLessonIdEdit] = useState('')
  const [lessonEdit, setLessonEdit] = useState('')

  const handleAddNewLecture = async () => {
    try {
      const res = await createLecture({
        title: "Chương mới",
        course: course?._id || "",
        order: (lectures?.length ?? 0) + 1,
        path: `/manage/course/update-content?slug=${course?.slug}`,
      })
      if (!res?.success) {
        toast.error(res?.message)
      }
      toast.success(res?.message)
    } catch (error) {
      console.error(error);

    }
  }
  const handleDeleteLecture = async (e: MouseEvent<HTMLSpanElement>, lectureId: string) => {
    e.stopPropagation();
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn muốn xoá Chương này chứ!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Đúng, hãy xoá!",
      cancelButtonText: "không"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await updateLecture({
          lectureId, path: `/manage/course/update-content?slug=${course?.slug}`, updateData: {
            _destroy: true,
          }
        })
        if (!res.success) return toast.warning(res.message)
        toast.success("Xoá khoá học thành công")
      }
    });

  }

  const handleEditLecture = async (e: MouseEvent<HTMLSpanElement>, lectureId: string) => {
    e.stopPropagation()
    try {
      const res = await updateLecture({
        lectureId, path: `/manage/course/update-content?slug=${course?.slug}`, updateData: {
          title: lectureEdit
        }
      })
      if (!res.success) return toast.warning(res.message)
      toast.success("Cập nhật khoá học thành công")
      setLectureIdEdit('')
    } catch (error) {
      console.log(error);

    }

  }

  const handleAddNewLesson = async (lectureId: string, courseId: string) => {
    try {

      const res = await createLesson({
        lecture: lectureId, course: courseId, title: 'New lesson', slug: `tieu-de-${new Date().getTime().toString().slice(-3)}`, path: `/manage/course/update-content?slug=${course?.slug}`
      })
      if (!res.success) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
    } catch (error) {
      toast.error("Create lesson error")

    }
  }
  const handleEditLesson = async (e: MouseEvent<HTMLSpanElement>, lessonId: string, lectureId: string) => {
    try {
      e.stopPropagation()
      const res = await updateLesson({
        course: course?._id || "",
        lecture: lectureId,
        lessonId: lessonId,
        path: `/manage/course/update-content?slug=${course?.slug}`,
        updateData: {
          title: lessonEdit,
          slug: slugify(lessonEdit, { lower: true, remove: /[^\w\s]/g, locale: 'vi' })
        }
      })
      if (!res.success) {
        toast.error(res.message)
        return
      }
      setLessonIdEdit("")
      setLessonEdit("")
      toast.success(res.message)
    } catch (error) {
      toast.error("Edit lesson error")

    }

  }
  const handleDeleteLesson = (e: MouseEvent<HTMLSpanElement>, lessonId: string) => {


  }
  return (
    <div>
      <div className="flex flex-col gap-y-5">

        {
          lectures?.map((lecture: ICourseUpdateLecture) => (
            <div key={lecture._id}>
              <Accordion  >
                <AccordionItem value={lecture._id}>
                  <AccordionTrigger className={lectureIdEdit === lecture._id ? "pointer-events-none" : ""}>
                    <div className={cn("flex items-center gap-3 justify-between w-full pr-5", lectureIdEdit === lecture._id && "pointer-events-auto")}>
                      {
                        lectureIdEdit === lecture._id ? <>
                          <div className="w-full" onClick={e => e.stopPropagation()}>
                            <Input onKeyDown={e => e.stopPropagation()} onKeyUp={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onChange={(e) => setLectureEdit(e.target.value)} placeholder="Tên chương" defaultValue={lecture.title} />
                          </div>
                          <div className="flex gap-2">

                            <span onClick={(e) => handleEditLecture(e, lecture._id)} className={cn(commonClassNames.action, 'text-green-500')}>
                              <IconCheckCircle className="size-5 " />
                            </span>
                            <span onClick={(e) => {
                              e.stopPropagation();
                              setLectureIdEdit('')
                            }} className={cn(commonClassNames.action, 'text-red-500')}>
                              <IconCancel className="size-5  " />
                            </span>
                          </div>
                        </> : <>
                          <div className="font-bold">{lecture.title}</div>
                          <div className="flex gap-2">

                            <span onClick={(e) => {
                              e.stopPropagation()
                              setLectureIdEdit(lecture._id)
                            }} className={cn(commonClassNames.action, 'text-blue-500')}><IconEdit className="size-5" /></span>
                            <span onClick={(e) => handleDeleteLecture(e, lecture._id)} className={cn(commonClassNames.action, 'text-red-500')}><IconDelete className="size-5" /></span>
                          </div>
                        </>
                      }

                    </div>

                  </AccordionTrigger>
                  <AccordionContent className='border-none bg-transparent! '>
                    {
                      lecture.lessons.map((lesson: ILesson) => (
                        <Accordion key={lesson._id} >
                          <AccordionItem value={lesson._id}>
                            <AccordionTrigger className={lessonIdEdit === lesson._id ? "pointer-events-none" : ""}>
                              <div className={cn("flex items-center gap-3 justify-between w-full pr-5", lessonIdEdit === lesson._id && "pointer-events-auto")}>
                                {
                                  lessonIdEdit === lesson._id ? <>
                                    <div className="w-full" onClick={e => e.stopPropagation()}>
                                      <Input onKeyDown={e => e.stopPropagation()} onKeyUp={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onChange={(e) => setLessonEdit(e.target.value)} placeholder="Tên chương" defaultValue={lesson.title} />
                                    </div>
                                    <div className="flex gap-2">

                                      <span onClick={(e) => handleEditLesson(e, lesson._id, lecture._id)} className={cn(commonClassNames.action, 'text-green-500')}>
                                        <IconCheckCircle className="size-5 " />
                                      </span>
                                      <span onClick={(e) => {
                                        e.stopPropagation();
                                        setLessonIdEdit("")
                                      }} className={cn(commonClassNames.action, 'text-red-500')}>
                                        <IconCancel className="size-5  " />
                                      </span>
                                    </div>
                                  </> : <>
                                    <div className="font-bold">{lesson.title}</div>
                                    <div className="flex gap-2">

                                      <span onClick={(e) => {
                                        e.stopPropagation()
                                        setLessonIdEdit(lesson._id)
                                      }} className={cn(commonClassNames.action, 'text-blue-500')}><IconEdit className="size-5" /></span>
                                      <span onClick={(e) => handleDeleteLesson(e, lesson._id)} className={cn(commonClassNames.action, 'text-red-500')}><IconDelete className="size-5" /></span>
                                    </div>
                                  </>
                                }

                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              <LessonItemUpdate lesson={lesson} courseSlug={course?.slug} />
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      ))
                    }
                  </AccordionContent>
                </AccordionItem>

              </Accordion>
              <Button onClick={() => handleAddNewLesson(lecture._id, String(course?._id))} className={'mt-5 ml-auto w-fit block'}>Thêm bài học mới</Button>
            </div>


          ))
        }
        <Button variant={"primary"} size={"lg"} onClick={handleAddNewLecture}> Thêm chương mới</Button>
      </div>


    </div>
  )
}

export default CourseUpdateContent
