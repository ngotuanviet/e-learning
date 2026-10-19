import { Document, model, models, Schema } from "mongoose";

export interface ILecture extends Document<string> {
  _id: string,
  title: string,
  lessons: Schema.Types.ObjectId[],
  course: Schema.Types.ObjectId,
  order: number,
  _destroy: boolean,
  created_at: Date,
}
const lectureSchema = new Schema<ILecture>({
  title: { type: String, required: true },
  lessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
  course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  order: { type: Number, required: true },
  _destroy: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

lectureSchema.index({ course: 1, order: 1 });

const Lecture = models.Lecture || model<ILecture>("Lecture", lectureSchema);
export default Lecture;