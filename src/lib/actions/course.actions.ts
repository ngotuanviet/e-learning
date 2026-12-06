'use server';
import Course, { ICourse } from "@/app/database/course.model";
import Lecture from "@/app/database/lecture.model";
import Lesson from "@/app/database/lesson.model";
import { connectMongo } from "@/lib/mongoose";
import { ICourseUpdateParams, TCreateCourseParams, TGetAllCourseParams, TUpdateCourseParams } from "@/types";
import { ECourseStatus } from "@/types/enums";
import { QueryFilter } from "mongoose";
import { revalidatePath } from "next/cache";

export async function getCourseAllPublic(params: TGetAllCourseParams = {}): Promise<{ success: boolean; message?: string; course: ICourse[]; total?: number }> {
  try {
    await connectMongo();
    const { page = 1, limit = 10, search } = params || {};
    const skip = (page - 1) * limit;
    const query: QueryFilter<typeof Course> = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
      ];
    }

    query.status = ECourseStatus.APPROVED

    const total = await Course.countDocuments({ _destroy: false, ...query });
    const course = await Course.find({ _destroy: false, ...query })
      .populate({
        path: "lectures",
        model: Lecture,
        select: "lessons",
        match: { _destroy: false },
        populate: {
          path: "lessons",
          model: Lesson,
          select: "duration",
          match: { _destroy: false }
        }
      })
      .skip(skip)
      .limit(limit)
      .sort({ created_at: -1 })
      .lean();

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
      total,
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
export async function getCourseAll(params: TGetAllCourseParams): Promise<{ success: boolean; message?: string; course: ICourse[]; total?: number }> {
  try {
    await connectMongo();
    const { page = 1, limit = 10, search, status } = params;
    const skip = (page - 1) * limit;
    const query: QueryFilter<typeof Course> = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
      ];
    }
    if (status) {
      query.status = status
    }


    const total = await Course.countDocuments({ _destroy: false, ...query });
    const course = await Course.find({ _destroy: false, ...query })
      .populate({
        path: "lectures",
        model: Lecture,
        select: "lessons",
        match: { _destroy: false },
        populate: {
          path: "lessons",
          model: Lesson,
          select: "duration",
          match: { _destroy: false }
        }
      })
      .skip(skip)
      .limit(limit)
      .sort({ created_at: -1 })
      .lean();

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
      total,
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
export async function updateCourseView(params: { slug: string } | string): Promise<{ success: boolean; views?: number }> {
  try {
    await connectMongo();
    const slug = typeof params === 'string' ? params : params?.slug;
    if (!slug) return { success: false };

    const course = await Course.findOneAndUpdate(
      { slug, _destroy: false },
      { $inc: { views: 1 } },
      { returnDocument: 'after' }
    ).select('views');
    return {
      success: true,
      views: course?.views || 0,
    };
  } catch (error) {
    console.error("Error updating course view:", error);
    return { success: false };
  }
}

export const updateCourseViews = updateCourseView;

export async function getCourseBySlug(slug: string): Promise<{ success: boolean; message?: string; course: ICourseUpdateParams | undefined; total?: number; }> {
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
