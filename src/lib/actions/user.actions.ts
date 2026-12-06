'use server';

import Course, { ICourse } from "@/app/database/course.model";
import Lecture from "@/app/database/lecture.model";
import Lesson from "@/app/database/lesson.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateUserParams, TGetAllUserParams, TMemberItem } from "@/types";
import { ECourseStatus, EUserRole, EUserStatus } from "@/types/enums";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export default async function createUser(params: TCreateUserParams): Promise<{ success: boolean; user: TCreateUserParams | undefined }> {
  try {

    await connectMongo();
    const newUser = await User.create(params);
    console.log("User created successfully:", newUser);
    return JSON.parse(JSON.stringify(newUser));
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Failed to create user");
  }
}
export async function getUserById(id: string): Promise<{ success: boolean; user: TCreateUserParams | undefined }> {
  try {
    if (!id) {
      return {
        success: false,
        user: undefined,
      };
    }

    await connectMongo();
    let user = await User.findOne({
      clerkId: id,
    }).lean();

    // Auto-sync Clerk user into MongoDB if webhook hasn't created them yet
    if (!user) {
      const clerkUser = await currentUser();
      if (clerkUser && clerkUser.id === id) {
        const email =
          clerkUser.emailAddresses?.[0]?.emailAddress || `${id}@clerk.local`;
        const baseUsername =
          clerkUser.username || email.split("@")[0] || id;
        const name =
          `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() ||
          baseUsername;

        // If an account with this email already exists (e.g. recreated Clerk account), link its clerkId
        const existingByEmail = await User.findOne({ email }).lean();
        if (existingByEmail) {
          user = await User.findOneAndUpdate(
            { _id: existingByEmail._id },
            {
              clerkId: id,
              ...(clerkUser.imageUrl ? { avatar: clerkUser.imageUrl } : {}),
            },
            { returnDocument: "after" }
          ).lean();
        } else {
          try {
            user = await User.findOneAndUpdate(
              { clerkId: id },
              {
                $setOnInsert: {
                  clerkId: id,
                  username: baseUsername,
                  name,
                  email,
                  avatar: clerkUser.imageUrl || "",
                },
              },
              { upsert: true, returnDocument: "after" }
            ).lean();
          } catch {
            // Handle potential username uniqueness collision
            user = await User.findOneAndUpdate(
              { clerkId: id },
              {
                $setOnInsert: {
                  clerkId: id,
                  username: `${baseUsername}_${id.slice(-4)}`,
                  name,
                  email,
                  avatar: clerkUser.imageUrl || "",
                },
              },
              { upsert: true, returnDocument: "after" }
            ).lean();
          }
        }
      }
    }

    if (!user) {
      return {
        success: false,
        user: undefined,
      };
    }
    return {
      success: true,
      user: JSON.parse(JSON.stringify(user)),
    };
  } catch (error) {
    console.error("Error fetching user by ID:", error);
    return {
      success: false,
      user: undefined,
    };
  }
}
export const getUserCourses = async (): Promise<{ success: boolean; message?: string; courses: ICourse[] | undefined }> => {
  try {
    await connectMongo();
    const { userId } = await auth();
    const findUser = await User.findOne({ clerkId: userId }).populate({
      path: "courses", model: Course, match: {
        status: ECourseStatus.APPROVED
      },
      populate: {
        path: 'lectures',
        model: Lecture,
        select: "lessons",
        populate: {
          path: "lessons",
          model: Lesson,
          select: 'slug duration'
        }
      }
    }).lean();
    if (!findUser) return {
      success: true,
      message: "Không có khoá học nào",
      courses: []
    }
    return {
      success: true,
      courses: JSON.parse(JSON.stringify(findUser.courses))
    }

  } catch (error) {
    console.error(error);
    return {
      success: false,
      courses: []
    }
  }
}

async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) return null;
  const adminUser = await User.findOne({ clerkId: userId }).select("_id role").lean();
  if (!adminUser || adminUser.role !== EUserRole.ADMIN) return null;
  return adminUser;
}

export async function getUsers(params: TGetAllUserParams = {}): Promise<{
  success: boolean;
  users: TMemberItem[];
  total: number;
}> {
  try {
    await connectMongo();
    void Course;

    const { page = 1, limit = 10, search, status, role } = params;
    const skip = (page - 1) * limit;
    const query: Record<string, unknown> = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (status) {
      query.status = status;
    }
    if (role) {
      query.role = role;
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .populate({ path: "courses", model: Course, select: "_id title slug" })
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    return {
      success: true,
      users: JSON.parse(JSON.stringify(users)),
      total,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    return {
      success: false,
      users: [],
      total: 0,
    };
  }
}

export async function updateUser({
  targetUserId,
  role,
  status,
  path,
}: {
  targetUserId: string;
  role?: EUserRole;
  status?: EUserStatus;
  path?: string;
}): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const admin = await requireAdmin();
    if (!admin) {
      return { success: false, message: "Bạn không có quyền thực hiện thao tác này" };
    }

    if (String(admin._id) === targetUserId) {
      return {
        success: false,
        message: "Không thể tự thay đổi vai trò hoặc trạng thái của chính bạn",
      };
    }

    const updateData: Partial<{ role: EUserRole; status: EUserStatus }> = {};
    if (role) updateData.role = role;
    if (status) updateData.status = status;

    const updated = await User.findByIdAndUpdate(targetUserId, updateData, {
      returnDocument: "after",
    });
    if (!updated) {
      return { success: false, message: "Không tìm thấy thành viên" };
    }

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Cập nhật thành viên thành công",
    };
  } catch (error) {
    console.error("Error updating user:", error);
    return {
      success: false,
      message: "Lỗi khi cập nhật thành viên",
    };
  }
}

export async function toggleUserCourse({
  targetUserId,
  courseId,
  action,
  path,
}: {
  targetUserId: string;
  courseId: string;
  action: "add" | "remove";
  path?: string;
}): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const admin = await requireAdmin();
    if (!admin) {
      return { success: false, message: "Bạn không có quyền thực hiện thao tác này" };
    }

    const updateQuery =
      action === "add"
        ? { $addToSet: { courses: courseId } }
        : { $pull: { courses: courseId } };

    const updated = await User.findByIdAndUpdate(targetUserId, updateQuery, {
      returnDocument: "after",
    });
    if (!updated) {
      return { success: false, message: "Không tìm thấy thành viên" };
    }

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message:
        action === "add"
          ? "Đã cấp khóa học cho thành viên"
          : "Đã gỡ khóa học khỏi thành viên",
    };
  } catch (error) {
    console.error("Error toggling user course:", error);
    return {
      success: false,
      message: "Lỗi khi cập nhật khóa học cho thành viên",
    };
  }
}

export async function deleteUser({
  targetUserId,
  path,
}: {
  targetUserId: string;
  path?: string;
}): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await connectMongo();
    const admin = await requireAdmin();
    if (!admin) {
      return { success: false, message: "Bạn không có quyền thực hiện thao tác này" };
    }

    if (String(admin._id) === targetUserId) {
      return {
        success: false,
        message: "Không thể tự xóa tài khoản của chính bạn",
      };
    }

    const deleted = await User.findByIdAndDelete(targetUserId);
    if (!deleted) {
      return { success: false, message: "Không tìm thấy thành viên" };
    }

    if (path) {
      revalidatePath(path);
    }

    return {
      success: true,
      message: "Xoá thành viên thành công",
    };
  } catch (error) {
    console.error("Error deleting user:", error);
    return {
      success: false,
      message: "Lỗi khi xoá thành viên",
    };
  }
}