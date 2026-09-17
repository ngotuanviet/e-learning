'use server';

import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateUserParams } from "@/types";

export default async function createUser(params: TCreateUserParams): Promise<TCreateUserParams | undefined> {
  try {

    await connectMongo();
    const newUser: TCreateUserParams = await User.create(params);
    console.log("User created successfully:", newUser);
    return newUser;
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Failed to create user");
  }
}