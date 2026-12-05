import { ERatingStatus } from "@/types/enums";
import { Document, model, models, Schema } from "mongoose";

export interface IRating extends Document<string> {
  _id: string;
  rate: number;
  content: string;
  user: Schema.Types.ObjectId;
  course: Schema.Types.ObjectId;
  status: ERatingStatus;
  created_at: Date;
}

const ratingSchema = new Schema<IRating>({
  rate: {
    type: Number,
    default: 5,
    required: true,
    min: 1,
    max: 5,
  },
  content: {
    type: String,
    required: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  status: {
    type: String,
    enum: Object.values(ERatingStatus),
    default: ERatingStatus.UNACTIVE,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

ratingSchema.index({ user: 1, course: 1 });
ratingSchema.index({ course: 1, status: 1 });

const Rating = models.Rating || model<IRating>("Rating", ratingSchema);

export default Rating;
