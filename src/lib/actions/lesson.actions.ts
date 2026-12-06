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

    const lectures = (findCourse.course.lectures || []) as ICourseUpdateLecture[];
    let lessonDetail: ILesson | undefined;

    // Tìm trực tiếp từ lectures đã được populate sẵn để không tốn thêm query Lesson.findOne
    for (const lecture of lectures) {
      const found = lecture.lessons?.find((l) => l.slug === slug);
      if (found) {
        lessonDetail = found;
        break;
      }
    }

    // Fallback nếu bài học chưa gán vào lecture nào
    if (!lessonDetail) {
      const queryLesson = await Lesson.findOne({
        slug: slug,
        course: findCourse.course._id,
        _destroy: false,
      }).lean();
      if (queryLesson) {
        lessonDetail = JSON.parse(JSON.stringify(queryLesson));
      }
    }

    if (!lessonDetail) {
      return {
        success: false,
        message: "Lesson not found",
      };
    }

    return {
      success: true,
      message: "Lesson found",
      data: lessonDetail,
      lectures,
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
      ? await Course.findById(cleanId).select("slug").lean()
      : await Course.findOne({ slug: cleanId }).select("slug").lean();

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
    const lessons = lectures.flatMap((lecture) => lecture.lessons || []);

    return {
      success: true,
      data: lessons,
      lectures,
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

export const reorderLessons = async ({
  lectures,
  path,
}: {
  lectures: { lectureId: string; lessonIds: string[] }[];
  path?: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    await connectMongo();
    await Promise.all(
      lectures.map(async ({ lectureId, lessonIds }) => {
        await Lecture.findByIdAndUpdate(lectureId, { lessons: lessonIds });
        await Promise.all(
          lessonIds.map((lessonId, index) =>
            Lesson.findByIdAndUpdate(lessonId, {
              lecture: lectureId,
              order: index + 1,
            })
          )
        );
      })
    );

    if (path) {
      revalidatePath(path.split("?")[0]);
    }

    return {
      success: true,
      message: "Cập nhật thứ tự bài học thành công",
    };
  } catch (error) {
    console.error("Error reordering lessons:", error);
    return {
      success: false,
      message: "Không thể cập nhật thứ tự bài học",
    };
  }
};