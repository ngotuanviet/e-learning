'use server';

import Course, { ICourse } from "@/app/database/course.model";
import Lecture from "@/app/database/lecture.model";
import Lesson from "@/app/database/lesson.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateUserParams } from "@/types";
import { ECourseStatus } from "@/types/enums";
import { auth } from "@clerk/nextjs/server";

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
    await connectMongo();
    const user = await User.findOne({
      clerkId: id,
    }).lean();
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