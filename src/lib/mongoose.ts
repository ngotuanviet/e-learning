'use server';
import mongoose from "mongoose";
let isConnected = false;
export const connectMongo = async () => {
  if (process.env.MONGODB_URI === undefined) {
    throw new Error("MONGODB_URI is not defined in the environment variables");
  }
  if (isConnected) {
    console.log("Already connected to MongoDB");
    return;
  }
  try {

    await mongoose.connect(process.env.MONGODB_URI as string, {
      dbName: "elearning",
    });
    isConnected = true;
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};