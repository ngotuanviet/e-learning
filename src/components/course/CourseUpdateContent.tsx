'use client'
import { ICourse } from "@/app/database/course.model"
import { ILecture } from "@/app/database/lecture.model"
import { IconCancel, IconCheckCircle, IconDelete, IconEdit } from "@/components/icon"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { commonClassNames } from "@/constants"
import { createLecture, updateLecture } from "@/lib/actions/lecture.actions"
import { ICourseUpdateParams } from "@/types"
import { cn } from "cn"
import { MouseEvent, useState } from "react"
import { toast } from "react-toastify"
import Swal from "sweetalert2"
import { useImmer } from "use-immer"
const CourseUpdateContent = ({ course }: { course: ICourseUpdateParams | undefined }) => {
  const lectures = course?.lectures
  console.log("🚀 ~ CourseUpdateContent ~ lectures:", lectures)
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
  const [lectureEdit, setLectureEdit] = useState('')
  const [lectureIdEdit, setLectureIdEdit] = useState('')

  return (
    <div>
      <div className="flex flex-col gap-y-5">

        {
          lectures?.map((lecture: ILecture) => (
            <Accordion key={lecture._id} >
              <AccordionItem value={lecture._id}>
                <AccordionTrigger className={lectureIdEdit === lecture._id ? "pointer-events-none" : ""}>
                  <div className={cn("flex items-center gap-3 justify-between w-full pr-5", lectureIdEdit === lecture._id && "pointer-events-auto")}>
                    {
                      lectureIdEdit === lecture._id ? <>
                        <div className="w-full" onClick={e => e.stopPropagation()}>
                          <Input onClick={e => e.stopPropagation()} onChange={(e) => setLectureEdit(e.target.value)} placeholder="Tên chương" defaultValue={lecture.title} />
                        </div>
                        <div className="flex gap-2">

                          <span onClick={(e) => handleEditLecture(e, lecture._id)} className={cn(commonClassNames.action, 'text-green-500')}>
                            <IconCheckCircle className="size-5 " />
                          </span>
                          <span onClick={(e) => {
                            e.stopPropagation();
                            setLectureIdEdit(lecture._id)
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
                <AccordionContent>

                </AccordionContent>
              </AccordionItem>

            </Accordion>

          ))
        }
        <Button variant={"primary"} size={"lg"} onClick={handleAddNewLecture}> Thêm chương mới</Button>
      </div>


    </div>
  )
}

export default CourseUpdateContent
