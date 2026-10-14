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
    const findUser = await User.findOne({ clerkId: userId })
    if (!findUser) return
    const historyData = { course: params.course, lesson: params.lesson, user: findUser._id }
    if (params.checked) {
      await History.create(historyData)
    } else {
      await History.findOneAndDelete(historyData)
    }
    revalidatePath(params.path);
  } catch (error) {
    console.error(error);

  }
}
export const getHistory = async (params: { course: string }): Promise<IHistory[] | undefined> => {
  try {
    await connectMongo()
    const { userId } = await auth();
    const findUser = await User.findOne({ clerkId: userId })
    if (!findUser) return
    const histories = await History.find({
      course: params.course,
      user: findUser._id
    })
    return JSON.parse(JSON.stringify(histories))
  } catch (error) {
    console.error(error);
    return []
  }
}