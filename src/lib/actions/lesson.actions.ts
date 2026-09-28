'use server'

import Course from "@/app/database/course.model"
import Lecture from "@/app/database/lecture.model"
import Lesson from "@/app/database/lesson.model"
import { connectMongo } from "@/lib/mongoose"
import { TCreateLessonParams, TUpdateLessonParams } from "@/types"
import { revalidatePath } from "next/cache"


export const createLesson = async (params: TCreateLessonParams): Promise<{ success: boolean, message: string }> => {
  try {
    connectMongo()
    const findCourse = await Course.findById(params.course)
    if (!findCourse) {
      return {
        success: false,
        message: "Course not found",

      };
    }
    const findLecture = await Lecture.findById(params.lecture)
    if (!findLecture) {
      return {
        success: false,
        message: "Lecture not found",
      }
    }

    const newLesson = await Lesson.create(params)
    if (!newLesson) {
      return {
        success: false,
        message: "Lesson not successfully",
      }
    }
    findLecture.lessons.push(newLesson._id)
    await findLecture.save()
    revalidatePath(params.path || '/')
    return {
      success: true,
      message: "Lesson created successfully",
    }
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: "Lesson error ",
    }
  }
}
export const updateLesson = async (params: TUpdateLessonParams): Promise<{ success: boolean, message: string }> => {

  try {
    connectMongo()
    const findCourse = await Course.findById(params.course)
    if (!findCourse) {
      return {
        success: false,
        message: "Course not found",

      };
    }
    const findLecture = await Lecture.findById(params.lecture)
    if (!findLecture) {
      return {
        success: false,
        message: "Lecture not found",
      }
    }

    const newLesson = await Lesson.findByIdAndUpdate(params.lessonId, params.updateData, { returnDocument: 'after' })
    if (!newLesson) {
      return {
        success: false,
        message: "Course not successfully",
      }
    }
    revalidatePath(params.path || '/')
    return {
      success: true,
      message: "Lesson created successfully",
    }
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: "Lesson error ",
    }
  }
}