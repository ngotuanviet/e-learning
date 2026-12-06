'use server';

import Comment from "@/app/database/comment.model";
import Lesson from "@/app/database/lesson.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import {
  TCommentItem,
  TCreateCommentParams,
  TGetAllCommentParams,
} from "@/types";
import { ECommentStatus } from "@/types/enums";
import { revalidatePath } from "next/cache";

export async function createComment(params: TCreateCommentParams): Promise<{
  success: boolean;
  message: string;
  comment?: TCommentItem;
}> {
  try {
    await connectMongo();
    const { content, lesson, user, parentId = null, level = 0, path } = params;

    if (!user || !lesson) {
      return {
        success: false,
        message: "Thiếu thông tin người dùng hoặc bài học",
      };
    }

    if (!content?.trim()) {
      return {
        success: false,
        message: "Vui lòng nhập nội dung bình luận",
      };
    }

    const newComment = await Comment.create({
      content: content.trim(),
      lesson,
      user,
      parentId: parentId || null,
      level,
      status: ECommentStatus.APPROVED,
    });

    const populated = await Comment.findById(newComment._id)
      .populate({ path: "user", model: User, select: "_id name avatar" })
      .lean();

    if (path) {
      revalidatePath(path.split("?")[0]);
    }

    return {
      success: true,
      message: parentId ? "Đã trả lời bình luận" : "Đã thêm bình luận",
      comment: JSON.parse(JSON.stringify(populated)),
    };
  } catch (error) {
    console.error("Error creating comment:", error);
    return {
      success: false,
      message: "Không thể gửi bình luận, vui lòng thử lại",
    };
  }
}

export async function getCommentsByLesson(lessonId: string): Promise<{
  success: boolean;
  comments: TCommentItem[];
}> {
  try {
    await connectMongo();
    void User;
    if (!lessonId) return { success: true, comments: [] };

    const comments = await Comment.find({
      lesson: lessonId,
      status: ECommentStatus.APPROVED,
    })
      .populate({ path: "user", model: User, select: "_id name avatar" })
      .sort({ created_at: -1 })
      .lean();

    return {
      success: true,
      comments: JSON.parse(JSON.stringify(comments)),
    };
  } catch (error) {
    console.error("Error fetching lesson comments:", error);
    return {
      success: false,
      comments: [],
    };
  }
}

export async function getComments(params: TGetAllCommentParams = {}): Promise<{
  success: boolean;
  comments: TCommentItem[];
  total: number;
}> {
  try {
    await connectMongo();
    void User;
    void Lesson;

    const { page = 1, limit = 10, search, status } = params;
    const skip = (page - 1) * limit;
    const query: Record<string, unknown> = {};

    if (search) {
      query.content = { $regex: search, $options: "i" };
    }
    if (status) {
      query.status = status;
    }

    const [comments, total] = await Promise.all([
      Comment.find(query)
        .populate({ path: "user", model: User, select: "_id name email avatar" })
        .populate({ path: "lesson", model: Lesson, select: "_id title slug" })
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments(query),
    ]);

    return {
      success: true,
      comments: JSON.parse(JSON.stringify(comments)),
      total,
    };
  } catch (error) {
    console.error("Error fetching comments:", error);
    return {
      success: false,
      comments: [],
      total: 0,
    };
  }
}

export async function updateCommentStatus({
  id,
  status,
  path,
}: {
  id: string;
  status: ECommentStatus;
  path?: string;
}): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const updated = await Comment.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: "after" }
    );
    if (!updated) {
      return { success: false, message: "Không tìm thấy bình luận" };
    }

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Cập nhật trạng thái bình luận thành công",
    };
  } catch (error) {
    console.error("Error updating comment status:", error);
    return {
      success: false,
      message: "Lỗi khi cập nhật bình luận",
    };
  }
}

export async function deleteComment({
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
    const existing = await Comment.findById(id);
    if (!existing) {
      return { success: false, message: "Không tìm thấy bình luận" };
    }

    await Comment.deleteMany({
      $or: [{ _id: id }, { parentId: id }],
    });

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Xoá bình luận thành công",
    };
  } catch (error) {
    console.error("Error deleting comment:", error);
    return {
      success: false,
      message: "Lỗi khi xoá bình luận",
    };
  }
}
