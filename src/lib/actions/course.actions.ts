'use server';
import Course, { ICourse } from "@/app/database/course.model";
import Lecture from "@/app/database/lecture.model";
import Lesson from "@/app/database/lesson.model";
import { connectMongo } from "@/lib/mongoose";
import { ICourseUpdateParams, IUpdateLectureParams, TCreateCourseParams, TUpdateCourseParams } from "@/types";
import { revalidatePath } from "next/cache";
export async function getCourseAll(): Promise<{ success: boolean; message?: string; course: ICourse[] }> {
  try {
    await connectMongo();
    const course = await Course.find({ _destroy: false }).lean();

    if (!course) {
      return {
        success: false,
        message: "Course not found",
        course: [],
      };
    }
    return {
      success: true,
      course: JSON.parse(JSON.stringify(course)),
    };
  } catch (error) {
    console.error("Error fetching courses:", error);
    return {
      success: false,
      message: "Failed to fetch courses",
      course: [],
    };
  }
}

export async function createCourse(courseData: TCreateCourseParams): Promise<{ success: boolean; message?: string; course: TCreateCourseParams | undefined }> {
  try {
    await connectMongo();
    const existingCourse = await Course.findOne({ slug: courseData.slug }).select("_id").lean();
    if (existingCourse) {
      return {
        success: false,
        course: undefined,
        message: "Khoá học đã tồn tại với slug này",
      };
    }
    const newCourse = await Course.create(courseData);
    return {
      success: true,
      course: JSON.parse(JSON.stringify(newCourse)),
    };

  } catch (error) {
    console.error("Error creating course:", error);
    return {
      success: false,
      message: "Failed to create course",
      course: undefined,
    };
  }
}
export async function getCourseBySlug(slug: string): Promise<{ success: boolean; message?: string; course: ICourseUpdateParams | undefined }> {
  try {
    await connectMongo();
    const course = await Course.findOne({ slug, _destroy: false }).populate({
      path: "lectures",
      model: Lecture,
      select: "_id title order",
      match: {
        _destroy: false
      },
      populate: {
        path: "lessons",
        model: Lesson,
        match: {
          _destroy: false
        }
      }
    }).lean();

    if (!course) {
      return {
        success: false,
        message: "Course not found",
        course: undefined,
      };
    } return {
      success: true,
      course: JSON.parse(JSON.stringify(course)),
    };
  } catch (error) {
    console.error("Error fetching course by slug:", error);
    return {
      success: false,
      message: "Failed to fetch course by slug",
      course: undefined,
    };
  }
}
export async function updateCourse(params: TUpdateCourseParams): Promise<{ success: boolean; message?: string; course: TUpdateCourseParams | undefined }> {

  try {
    await connectMongo();
    const updatedCourse = await Course.findOneAndUpdate({ slug: params.slug }, params.updateData, { returnDocument: 'after' });
    if (!updatedCourse) {
      return {
        success: false,
        message: "Course not found",
        course: undefined,
      };
    }
    revalidatePath(`/`);
    return {
      success: true,
      message: "Cập nhật khoá học thành công",
      course: JSON.parse(JSON.stringify(updatedCourse)),
    };
  } catch (error) {
    console.error("Error updating course:", error);
    return {
      success: false,
      message: "Cập nhật khoá học thất bại",
      course: undefined,
    };
  }
}
export async function deleteCourse(params: TUpdateCourseParams): Promise<{ success: boolean; message?: string; course: TUpdateCourseParams | undefined }> {

  try {
    await connectMongo();

    const updatedCourse = await Course.findOneAndUpdate({ slug: params.slug }, params.updateData, { returnDocument: 'after' });


    if (!updatedCourse) {
      return {
        success: false,
        message: "Cập nhật khoá học thất bại! Không tìm thấy khoá học",
        course: undefined,
      };
    }
    revalidatePath(params.path || `/`);
    return {
      success: true,
      message: "Xoá khoá học thành công",
      course: JSON.parse(JSON.stringify(updatedCourse)),
    };
  } catch (error) {
    console.error("Error updating course:", error);
    return {
      success: false,
      message: "Failed to update course",
      course: undefined,
    };
  }
}
