'use server';

import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateUserParams } from "@/types";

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
    }).exec();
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
    throw new Error("Failed to fetch user by ID");
  }
}