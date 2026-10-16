'use client'
import LessonNavigation from "@/app/(dashboard)/[course]/lesson/LessonNavigation"
import { ILesson } from "@/app/database/lesson.model"
import Heading from "@/components/common/Heading"
import { lastLessonKey } from "@/constants"
import { useEffect } from "react"

const LessonLeft = ({ videoId, nextLesson, prevLesson, title, course, contentLesson, url }: { videoId: string, nextLesson: ILesson | undefined, prevLesson: ILesson | undefined, title: string, course: string, contentLesson: string, url: string }) => {
  useEffect(() => {
    let results: any[] = JSON.parse(localStorage?.getItem(lastLessonKey) || "[]")

    const item = { course: course, lesson: url }
    results = results.filter(el => el.course !== course)
    results.push(item)

    localStorage.setItem(lastLessonKey, JSON.stringify(results))
  }, [course, url])
  return (
    <div>
      <div className="relative mb-5 aspect-video">
        <iframe className='w-full h-full object-fill rounded-lg' src={`https://www.youtube.com/embed/${videoId}`} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
      </div>
      <LessonNavigation nextLesson={nextLesson} prevLesson={prevLesson} course={course} />
      <Heading className='mt-10'>{title}</Heading>
      {contentLesson && (
        <div className="p-5 mt-10 rounded-lg bgDarkMode border borderDarkMode entry-content">
          <div dangerouslySetInnerHTML={{ __html: contentLesson }} />
        </div>
      )}
    </div>
  )
}

export default LessonLeft