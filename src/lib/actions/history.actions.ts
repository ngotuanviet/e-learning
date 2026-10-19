"use server"

import History, { IHistory } from "@/app/database/history.model";
import User from "@/app/database/user.model";
import { connectMongo } from "@/lib/mongoose";
import { TCreateHistoryParams } from "@/types";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export const createHistory = async ({ params }: { params: TCreateHistoryParams }) => {
  try {
    await connectMongo();
    const { userId } = await auth();
    if (!userId) return;
    const findUser = await User.findOne({ clerkId: userId }).select("_id").lean();
    if (!findUser) return;
    const historyData = { course: params.course, lesson: params.lesson, user: findUser._id };
    if (params.checked) {
      await History.create(historyData);
    } else {
      await History.findOneAndDelete(historyData);
    }
    if (params.path) {
      revalidatePath(params.path);
    }
  } catch (error) {
    console.error(error);
  }
};

export const getHistory = async (params: { course: string; userId?: string }): Promise<IHistory[] | undefined> => {
  try {
    await connectMongo();
    let mongoUserId = params.userId;

    if (!mongoUserId) {
      const { userId } = await auth();
      if (!userId) return [];
      const findUser = await User.findOne({ clerkId: userId }).select("_id").lean();
      if (!findUser) return [];
      mongoUserId = findUser._id.toString();
    }

    const histories = await History.find({
      course: params.course,
      user: mongoUserId,
    }).select("lesson").lean();

    return JSON.parse(JSON.stringify(histories));
  } catch (error) {
    console.error(error);
    return [];
  }
};