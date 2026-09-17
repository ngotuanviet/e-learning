'use server';

import User, { IUser } from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";

export default async function createUser(params: IUser) {
  try {

    connectMongo();
    const newUser = await User.create(params);
    return newUser;
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Failed to create user");
  }
}