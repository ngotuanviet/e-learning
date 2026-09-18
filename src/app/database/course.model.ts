import { ECourseLevel, ECourseStatus } from "@/types/enums";
import { Document, model, models, Schema } from "mongoose";

export interface ICourse extends Document {
  _id: string,
  title: string,
  description: string,
  image: string,
  price: number,
  sale_price: number,
  slug: string,
  status: ECourseStatus,
  author: Schema.Types.ObjectId,
  created_at: Date,
  level: ECourseLevel,
  views: number,
  rating: number[],
  info: {
    requirements: string[],
    benefits: string[],
    qa: {
      question: string,
      answer: string
    }[]
  }

  lectures: Schema.Types.ObjectId[],
  _destroy: boolean,
}
const courseSchema = new Schema<ICourse>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String },
  price: { type: Number, required: true },
  sale_price: { type: Number },
  slug: { type: String, required: true, unique: true },
  status: { type: String, enum: Object.values(ECourseStatus), default: ECourseStatus.PENDING },
  level: { type: String, enum: Object.values(ECourseLevel), default: ECourseLevel.BEGINNER },
  author: { type: Schema.Types.ObjectId, ref: "User", required: true },
  created_at: { type: Date, default: Date.now },
  views: { type: Number, default: 0 },
  rating: { type: [Number], default: [] },

  info: {
    requirements: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    qa: {
      type: [
        {
          question: { type: String, required: true },
          answer: { type: String, required: true },
        },
      ],
      default: [],
    },
  },
  lectures: [{ type: Schema.Types.ObjectId, ref: "Lecture" }],
  _destroy: { type: Boolean, default: false },
});
const Course = models.Course || model<ICourse>("Course", courseSchema);

export default Course;