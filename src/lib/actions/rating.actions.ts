'use server';

import Course from "@/app/database/course.model";
import Rating from "@/app/database/rating.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import {
  TCreateRatingParams,
  TGetAllRatingParams,
  TRatingItem,
  TUpdateRatingParams,
} from "@/types";
import { ERatingStatus } from "@/types/enums";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

async function resolveCourseId(courseOrSlug: string): Promise<string | null> {
  if (!courseOrSlug) return null;
  if (mongoose.isValidObjectId(courseOrSlug)) return courseOrSlug;
  const found = await Course.findOne({ slug: courseOrSlug }).select("_id").lean();
  return found ? String(found._id) : null;
}

async function syncCourseRating(courseId: string) {
  const activeRatings = await Rating.find({
    course: courseId,
    status: ERatingStatus.ACTIVE,
  }).select("rate");

  if (activeRatings.length === 0) {
    await Course.findByIdAndUpdate(courseId, { rating: [] });
    return;
  }

  const avg =
    Math.round(
      (activeRatings.reduce((acc, item) => acc + item.rate, 0) /
        activeRatings.length) *
        10
    ) / 10;

  await Course.findByIdAndUpdate(courseId, { rating: [avg] });
}

export async function createRating(params: TCreateRatingParams): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const { user, course, rate, content } = params;

    if (!user || !course) {
      return {
        success: false,
        message: "Thiếu thông tin người dùng hoặc khóa học",
      };
    }

    if (!content?.trim()) {
      return {
        success: false,
        message: "Vui lòng nhập nội dung đánh giá",
      };
    }

    const resolvedCourseId = await resolveCourseId(course);
    if (!resolvedCourseId) {
      return {
        success: false,
        message: "Không tìm thấy khóa học",
      };
    }

    const existingRating = await Rating.findOne({ user, course: resolvedCourseId });
    if (existingRating) {
      return {
        success: false,
        message: "Bạn đã đánh giá khóa học này rồi",
      };
    }

    await Rating.create({
      user,
      course: resolvedCourseId,
      rate: Math.min(5, Math.max(1, Number(rate) || 5)),
      content: content.trim(),
      status: ERatingStatus.UNACTIVE,
    });

    return {
      success: true,
      message: "Gửi đánh giá thành công! Đánh giá đang chờ duyệt.",
    };
  } catch (error) {
    console.error("Error creating rating:", error);
    return {
      success: false,
      message: "Không thể gửi đánh giá, vui lòng thử lại",
    };
  }
}

export async function getRatingByUserCourse({
  userId,
  courseId,
}: {
  userId: string;
  courseId: string;
}): Promise<{ exists: boolean; rating?: { rate: number; content: string; status: ERatingStatus } }> {
  try {
    await connectMongo();
    if (!userId || !courseId) return { exists: false };
    const resolvedCourseId = await resolveCourseId(courseId);
    if (!resolvedCourseId) return { exists: false };
    const rating = await Rating.findOne({ user: userId, course: resolvedCourseId })
      .select("rate content status")
      .lean();
    if (!rating) return { exists: false };
    return {
      exists: true,
      rating: JSON.parse(JSON.stringify(rating)),
    };
  } catch (error) {
    console.error("Error checking user rating:", error);
    return { exists: false };
  }
}

export async function getRatings(params: TGetAllRatingParams = {}): Promise<{
  success: boolean;
  ratings: TRatingItem[];
  total: number;
}> {
  try {
    await connectMongo();
    void User;
    void Course;

    const { page = 1, limit = 10, search, status } = params;
    const skip = (page - 1) * limit;
    const query: Record<string, unknown> = {};

    if (search) {
      query.content = { $regex: search, $options: "i" };
    }
    if (status) {
      query.status = status;
    }

    const [ratings, total] = await Promise.all([
      Rating.find(query)
        .populate({ path: "user", model: User, select: "_id name email avatar" })
        .populate({ path: "course", model: Course, select: "_id title slug" })
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Rating.countDocuments(query),
    ]);

    return {
      success: true,
      ratings: JSON.parse(JSON.stringify(ratings)),
      total,
    };
  } catch (error) {
    console.error("Error fetching ratings:", error);
    return {
      success: false,
      ratings: [],
      total: 0,
    };
  }
}

export async function getRatingsByCourse(courseId: string): Promise<{
  success: boolean;
  ratings: TRatingItem[];
}> {
  try {
    await connectMongo();
    void User;
    const ratings = await Rating.find({
      course: courseId,
      status: ERatingStatus.ACTIVE,
    })
      .populate({ path: "user", model: User, select: "_id name avatar" })
      .sort({ created_at: -1 })
      .lean();

    return {
      success: true,
      ratings: JSON.parse(JSON.stringify(ratings)),
    };
  } catch (error) {
    console.error("Error fetching course ratings:", error);
    return {
      success: false,
      ratings: [],
    };
  }
}

export async function updateRating({
  id,
  status,
  path,
}: TUpdateRatingParams): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const updated = await Rating.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: "after" }
    );
    if (!updated) {
      return { success: false, message: "Không tìm thấy đánh giá" };
    }

    await syncCourseRating(String(updated.course));
    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message:
        status === ERatingStatus.ACTIVE
          ? "Duyệt đánh giá thành công"
          : "Đã ẩn đánh giá",
    };
  } catch (error) {
    console.error("Error updating rating:", error);
    return {
      success: false,
      message: "Lỗi khi cập nhật đánh giá",
    };
  }
}

export async function deleteRating({
  id,
  path,
}: {
  id: string;
  path?: string;
}): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const deleted = await Rating.findByIdAndDelete(id);
    if (!deleted) {
      return { success: false, message: "Không tìm thấy đánh giá" };
    }

    await syncCourseRating(String(deleted.course));
    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Xoá đánh giá thành công",
    };
  } catch (error) {
    console.error("Error deleting rating:", error);
    return {
      success: false,
      message: "Lỗi khi xoá đánh giá",
    };
  }
}
