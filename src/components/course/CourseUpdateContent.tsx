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
import { createLecture, reorderLectures, updateLecture } from "@/lib/actions/lecture.actions"
import { createLesson, reorderLessons, updateLesson } from "@/lib/actions/lesson.actions"
import { ICourseUpdateParams, ICourseUpdateLecture } from "@/types"
import { cn } from "cn"
import { GripVertical } from "lucide-react"
import { DragEvent, MouseEvent, useState } from "react"
import { toast } from "react-toastify"
import Swal from "sweetalert2"
import LessonItemUpdate from "@/components/lesson/LessonItemUpdate"

type TDraggedLesson = {
  lessonId: string
  sourceLectureId: string
}

const CourseUpdateContent = ({ course }: { course: ICourseUpdateParams | undefined }) => {
  const serverLectures = course?.lectures || []
  const [prevServerLectures, setPrevServerLectures] = useState(serverLectures)
  const [lectures, setLectures] = useState<ICourseUpdateLecture[]>(serverLectures)

  if (serverLectures !== prevServerLectures) {
    setPrevServerLectures(serverLectures)
    setLectures(serverLectures)
  }

  const [lectureEdit, setLectureEdit] = useState('')
  const [lectureIdEdit, setLectureIdEdit] = useState('')
  const [lessonIdEdit, setLessonIdEdit] = useState('')
  const [lessonEdit, setLessonEdit] = useState('')

  // Drag & drop states
  const [draggedLectureId, setDraggedLectureId] = useState<string | null>(null)
  const [dragOverLectureId, setDragOverLectureId] = useState<string | null>(null)
  const [draggedLesson, setDraggedLesson] = useState<TDraggedLesson | null>(null)
  const [dragOverLessonId, setDragOverLessonId] = useState<string | null>(null)

  const contentPath = `/manage/course/update-content?slug=${course?.slug}`

  const resetDragState = () => {
    setDraggedLectureId(null)
    setDragOverLectureId(null)
    setDraggedLesson(null)
    setDragOverLessonId(null)
  }

  const handleAddNewLecture = async () => {
    try {
      const res = await createLecture({
        title: "Chương mới",
        course: course?._id || "",
        order: (lectures?.length ?? 0) + 1,
        path: contentPath,
      })
      if (!res?.success) {
        toast.error(res?.message)
        return
      }
      toast.success(res?.message)
    } catch (error) {
      console.error(error)
    }
  }

  const handleDeleteLecture = async (e: MouseEvent<HTMLSpanElement>, lectureId: string) => {
    e.stopPropagation()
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
          lectureId,
          path: contentPath,
          updateData: {
            _destroy: true,
          }
        })
        if (!res.success) return toast.warning(res.message)
        toast.success("Xoá khoá học thành công")
      }
    })
  }

  const handleEditLecture = async (e: MouseEvent<HTMLSpanElement>, lectureId: string) => {
    e.stopPropagation()
    try {
      const res = await updateLecture({
        lectureId,
        path: contentPath,
        updateData: {
          title: lectureEdit
        }
      })
      if (!res.success) return toast.warning(res.message)
      toast.success("Cập nhật khoá học thành công")
      setLectureIdEdit('')
    } catch (error) {
      console.log(error)
    }
  }

  const handleAddNewLesson = async (lectureId: string, courseId: string) => {
    try {
      const res = await createLesson({
        lecture: lectureId,
        course: courseId,
        title: 'New lesson',
        slug: `tieu-de-${new Date().getTime().toString().slice(-3)}`,
        path: contentPath
      })
      if (!res.success) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
    } catch {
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
        path: contentPath,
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
    } catch {
      toast.error("Edit lesson error")
    }
  }

  const handleDeleteLesson = (e: MouseEvent<HTMLSpanElement>, lessonId: string, lectureId: string) => {
    e.stopPropagation()
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn muốn xoá bài học này chứ!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Đúng, hãy xoá!",
      cancelButtonText: "Không"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await updateLesson({
          course: course?._id || "",
          lecture: lectureId,
          lessonId,
          path: contentPath,
          updateData: {
            _destroy: true,
          }
        })
        if (!res.success) return toast.warning(res.message)
        toast.success("Xoá bài học thành công")
      }
    })
  }

  // Lecture Drag & Drop handlers
  const handleLectureDragStart = (e: DragEvent<HTMLDivElement>, lectureId: string) => {
    if (draggedLesson) return
    setDraggedLectureId(lectureId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', lectureId)
  }

  const handleLectureDragOver = (e: DragEvent<HTMLDivElement>, lectureId: string) => {
    if (!draggedLectureId && !draggedLesson) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (draggedLectureId && draggedLectureId !== lectureId) {
      setDragOverLectureId(lectureId)
    } else if (draggedLesson) {
      setDragOverLectureId(lectureId)
    }
  }

  const handleLectureDrop = async (e: DragEvent<HTMLDivElement>, targetLectureId: string) => {
    e.preventDefault()

    // Case 1: Dropping a lesson onto a lecture (e.g. empty lecture or lecture header)
    if (draggedLesson) {
      await moveLessonToLecture(draggedLesson.lessonId, draggedLesson.sourceLectureId, targetLectureId)
      resetDragState()
      return
    }

    // Case 2: Reordering lectures
    if (!draggedLectureId || draggedLectureId === targetLectureId) {
      resetDragState()
      return
    }

    const fromIndex = lectures.findIndex((l) => l._id === draggedLectureId)
    const toIndex = lectures.findIndex((l) => l._id === targetLectureId)
    if (fromIndex === -1 || toIndex === -1) {
      resetDragState()
      return
    }

    const previousLectures = [...lectures]
    const updatedLectures = [...lectures]
    const [moved] = updatedLectures.splice(fromIndex, 1)
    updatedLectures.splice(toIndex, 0, moved)

    setLectures(updatedLectures)
    resetDragState()

    const res = await reorderLectures({
      courseId: String(course?._id || ''),
      lectureIds: updatedLectures.map((l) => l._id),
      path: contentPath,
    })

    if (!res.success) {
      setLectures(previousLectures)
      toast.error(res.message)
      return
    }
    toast.success(res.message)
  }

  // Lesson Drag & Drop handlers
  const handleLessonDragStart = (
    e: DragEvent<HTMLDivElement>,
    lessonId: string,
    sourceLectureId: string
  ) => {
    e.stopPropagation()
    setDraggedLesson({ lessonId, sourceLectureId })
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', lessonId)
  }

  const handleLessonDragOver = (e: DragEvent<HTMLDivElement>, lessonId: string) => {
    if (!draggedLesson) return
    e.stopPropagation()
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (draggedLesson.lessonId !== lessonId) {
      setDragOverLessonId(lessonId)
    }
  }

  const moveLessonToLecture = async (
    lessonId: string,
    sourceLectureId: string,
    targetLectureId: string,
    targetLessonId?: string
  ) => {
    if (lessonId === targetLessonId) return

    const previousLectures = lectures
    const sourceLecture = lectures.find((l) => l._id === sourceLectureId)
    const movingLesson = sourceLecture?.lessons.find((ls) => ls._id === lessonId)
    if (!movingLesson) return

    const updatedLectures = lectures.map((lecture) => {
      let nextLessons = lecture.lessons.filter((ls) => ls._id !== lessonId)

      if (lecture._id === targetLectureId) {
        if (targetLessonId) {
          const targetIdx = nextLessons.findIndex((ls) => ls._id === targetLessonId)
          if (targetIdx !== -1) {
            nextLessons = [
              ...nextLessons.slice(0, targetIdx),
              movingLesson,
              ...nextLessons.slice(targetIdx),
            ]
          } else {
            nextLessons = [...nextLessons, movingLesson]
          }
        } else {
          nextLessons = [...nextLessons, movingLesson]
        }
      }

      return {
        ...lecture,
        lessons: nextLessons,
      }
    })

    setLectures(updatedLectures)

    const affectedLectureIds = Array.from(new Set([sourceLectureId, targetLectureId]))
    const payload = affectedLectureIds
      .map((id) => {
        const found = updatedLectures.find((l) => l._id === id)
        return found
          ? {
              lectureId: id,
              lessonIds: found.lessons.map((ls) => ls._id),
            }
          : null
      })
      .filter((item): item is { lectureId: string; lessonIds: string[] } => item !== null)

    const res = await reorderLessons({
      lectures: payload,
      path: contentPath,
    })

    if (!res.success) {
      setLectures(previousLectures)
      toast.error(res.message)
      return
    }
    toast.success(res.message)
  }

  const handleLessonDrop = async (
    e: DragEvent<HTMLDivElement>,
    targetLessonId: string,
    targetLectureId: string
  ) => {
    if (!draggedLesson) return
    e.stopPropagation()
    e.preventDefault()

    const { lessonId, sourceLectureId } = draggedLesson
    resetDragState()
    await moveLessonToLecture(lessonId, sourceLectureId, targetLectureId, targetLessonId)
  }

  return (
    <div>
      <div className="flex flex-col gap-y-5">
        {
          lectures?.map((lecture: ICourseUpdateLecture) => (
            <div
              key={lecture._id}
              draggable={lectureIdEdit !== lecture._id && !draggedLesson}
              onDragStart={(e) => handleLectureDragStart(e, lecture._id)}
              onDragOver={(e) => handleLectureDragOver(e, lecture._id)}
              onDragEnd={resetDragState}
              onDrop={(e) => handleLectureDrop(e, lecture._id)}
              className={cn(
                "rounded-xl transition-all",
                draggedLectureId === lecture._id && "opacity-50",
                dragOverLectureId === lecture._id && "ring-2 ring-primary"
              )}
            >
              <Accordion>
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
                              e.stopPropagation()
                              setLectureIdEdit('')
                            }} className={cn(commonClassNames.action, 'text-red-500')}>
                              <IconCancel className="size-5  " />
                            </span>
                          </div>
                        </> : <>
                          <div className="flex items-center gap-2 font-bold">
                            <span
                              title="Kéo thả để sắp xếp chương"
                              onClick={(e) => e.stopPropagation()}
                              className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-primary"
                            >
                              <GripVertical className="size-5" />
                            </span>
                            <span>{lecture.title}</span>
                          </div>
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
                        <div
                          key={lesson._id}
                          draggable={lessonIdEdit !== lesson._id}
                          onDragStart={(e) => handleLessonDragStart(e, lesson._id, lecture._id)}
                          onDragOver={(e) => handleLessonDragOver(e, lesson._id)}
                          onDragEnd={resetDragState}
                          onDrop={(e) => handleLessonDrop(e, lesson._id, lecture._id)}
                          className={cn(
                            "rounded-lg transition-all",
                            draggedLesson?.lessonId === lesson._id && "opacity-50",
                            dragOverLessonId === lesson._id && "ring-2 ring-primary"
                          )}
                        >
                          <Accordion>
                            <AccordionItem value={lesson._id}>
                              <AccordionTrigger className={lessonIdEdit === lesson._id ? "pointer-events-none" : ""}>
                                <div className={cn("flex items-center gap-3 justify-between w-full pr-5", lessonIdEdit === lesson._id && "pointer-events-auto")}>
                                  {
                                    lessonIdEdit === lesson._id ? <>
                                      <div className="w-full" onClick={e => e.stopPropagation()}>
                                        <Input onKeyDown={e => e.stopPropagation()} onKeyUp={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onChange={(e) => setLessonEdit(e.target.value)} placeholder="Tên bài học" defaultValue={lesson.title} />
                                      </div>
                                      <div className="flex gap-2">
                                        <span onClick={(e) => handleEditLesson(e, lesson._id, lecture._id)} className={cn(commonClassNames.action, 'text-green-500')}>
                                          <IconCheckCircle className="size-5 " />
                                        </span>
                                        <span onClick={(e) => {
                                          e.stopPropagation()
                                          setLessonIdEdit("")
                                        }} className={cn(commonClassNames.action, 'text-red-500')}>
                                          <IconCancel className="size-5  " />
                                        </span>
                                      </div>
                                    </> : <>
                                      <div className="flex items-center gap-2 font-bold">
                                        <span
                                          title="Kéo thả để sắp xếp bài học"
                                          onClick={(e) => e.stopPropagation()}
                                          className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-primary"
                                        >
                                          <GripVertical className="size-4" />
                                        </span>
                                        <span>{lesson.title}</span>
                                      </div>
                                      <div className="flex gap-2">
                                        <span onClick={(e) => {
                                          e.stopPropagation()
                                          setLessonIdEdit(lesson._id)
                                        }} className={cn(commonClassNames.action, 'text-blue-500')}><IconEdit className="size-5" /></span>
                                        <span onClick={(e) => handleDeleteLesson(e, lesson._id, lecture._id)} className={cn(commonClassNames.action, 'text-red-500')}><IconDelete className="size-5" /></span>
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
                        </div>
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
