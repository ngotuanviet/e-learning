
"use server"

import Course from "@/app/database/course.model"
import Lecture from "@/app/database/lecture.model"
import { connectMongo } from "@/lib/mongoose"
import { IUpdateLectureParams, TCreateLectureParams } from "@/types"
import { revalidatePath } from "next/cache"

export async function createLecture(params: TCreateLectureParams) {
  try {
    await connectMongo()
    const findCourse = await Course.findById(params.course)
    if (!findCourse) {
      return {
        success: false,
        message: "Course not found",
        course: [],
      };
    }
    const newLecture = await Lecture.create(params)
    findCourse.lectures.push(newLecture._id)
    await findCourse.save()
    revalidatePath(params.path || '/')
    return {
      success: true,
      message: "Thêm chương thành công"
    }
  } catch (error) {
    console.error(error);
  }
}
export async function updateLecture({ lectureId, path, updateData }: IUpdateLectureParams): Promise<{ success: boolean; message?: string; }> {
  try {
    await connectMongo()
    const updateLecture = await Lecture.findByIdAndUpdate(lectureId, updateData, {
      returnDocument: 'after'
    })
    if (!updateLecture) {
      return {
        success: false,
        message: "Cập nhật không thành công"
      }
    }
    revalidatePath(path || '/')
    return {
      success: true,
      message: "Cập nhật chương thành công"
    }
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: "Failed to delete lecture",
    };
  }
}

export async function reorderLectures({
  courseId,
  lectureIds,
  path,
}: {
  courseId: string;
  lectureIds: string[];
  path?: string;
}): Promise<{ success: boolean; message: string }> {
  try {
    await connectMongo();
    await Course.findByIdAndUpdate(courseId, { lectures: lectureIds });
    await Promise.all(
      lectureIds.map((id, index) =>
        Lecture.findByIdAndUpdate(id, { order: index + 1 })
      )
    );
    if (path) {
      revalidatePath(path.split("?")[0]);
    }
    return {
      success: true,
      message: "Cập nhật thứ tự chương thành công",
    };
  } catch (error) {
    console.error("Error reordering lectures:", error);
    return {
      success: false,
      message: "Không thể cập nhật thứ tự chương",
    };
  }
}