import { ELectureType } from "@/types/enums";
import { Document, model, models, Schema } from "mongoose";

export interface ILesson extends Document<string> {
  _id: string,
  title: string,
  slug: string,
  lecture: Schema.Types.ObjectId,
  course: Schema.Types.ObjectId,
  order: number,
  duration: number,
  video_url: string,
  content: string,
  type: ELectureType,
  _destroy: boolean,
  created_at: Date,
}
const lessonSchema = new Schema<ILesson>({
  title: { type: String, required: true },
  slug: { type: String, required: true },
  lecture: { type: Schema.Types.ObjectId, ref: "Lecture", required: true },
  course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  order: { type: Number, default: 0 },
  duration: { type: Number, default: 0 },
  video_url: { type: String },
  content: { type: String },
  type: { type: String, enum: Object.values(ELectureType), default: ELectureType.VIDEO },
  _destroy: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

lessonSchema.index({ slug: 1, course: 1 });
lessonSchema.index({ course: 1, order: 1 });
lessonSchema.index({ lecture: 1 });

const Lesson = models.Lesson || model<ILesson>("Lesson", lessonSchema);
export default Lesson;