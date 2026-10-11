'use server'

import Course from "@/app/database/course.model"
import Lecture from "@/app/database/lecture.model"
import Lesson, { ILesson } from "@/app/database/lesson.model"
import { getCourseBySlug } from "@/lib/actions/course.actions"
import { connectMongo } from "@/lib/mongoose"
import { ICourseUpdateLecture, TCreateLessonParams, TUpdateLessonParams } from "@/types"
import mongoose from "mongoose"
import { revalidatePath } from "next/cache"


export const createLesson = async (params: TCreateLessonParams): Promise<{ success: boolean, message: string }> => {
  try {
    await connectMongo()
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
    await connectMongo()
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
export const getLessonBySlug = async ({
  slug,
  course,
}: {
  slug: string;
  course: string;
}): Promise<{
  success: boolean;
  message: string;
  data?: ILesson | undefined;
  lectures?: ICourseUpdateLecture[];
}> => {
  try {
    await connectMongo();
    const findCourse = await getCourseBySlug(course);
    if (!findCourse || !findCourse.course) {
      return {
        success: false,
        message: "Course not found",
      };
    }
    const lessonDetail = await Lesson.findOne({
      slug: slug,
      course: findCourse.course?._id,
    });
    if (!lessonDetail) {
      return {
        success: false,
        message: "Lesson not found",
      };
    }
    return {
      success: true,
      message: "Lesson found",
      data: JSON.parse(JSON.stringify(lessonDetail)),
      lectures: findCourse.course.lectures || [],
    };
  } catch (e) {
    console.error(e);
    return {
      success: false,
      message: "Lesson not found",
    };
  }
};

export const findAllLesson = async ({
  course,
}: {
  course: string;
}): Promise<{
  success: boolean;
  message?: string;
  lectures?: ICourseUpdateLecture[];
  data?: ILesson[];
}> => {
  try {
    await connectMongo();
    const cleanId = course.replace(/['"]+/g, '');
    const targetCourse = mongoose.isValidObjectId(cleanId)
      ? await Course.findById(cleanId)
      : await Course.findOne({ slug: cleanId });

    if (!targetCourse) {
      return {
        success: false,
        message: 'Course not found',
        data: [],
        lectures: [],
      };
    }

    const courseDetail = await getCourseBySlug(targetCourse.slug);
    const lectures = (courseDetail?.course?.lectures || []) as ICourseUpdateLecture[];

    const lessons = await Lesson.find({
      course: targetCourse._id,
      _destroy: false,
    }).sort({ order: 1 });

    return {
      success: true,
      data: JSON.parse(JSON.stringify(lessons)),
      lectures: JSON.parse(JSON.stringify(lectures)),
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: "Error",
      data: [],
      lectures: [],
    };
  }
};