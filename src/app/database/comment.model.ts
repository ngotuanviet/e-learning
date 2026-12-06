import { ECommentStatus } from "@/types/enums";
import { Document, model, models, Schema } from "mongoose";

export interface IComment extends Document<string> {
  _id: string;
  content: string;
  lesson: Schema.Types.ObjectId;
  user: Schema.Types.ObjectId;
  parentId?: Schema.Types.ObjectId | null;
  level: number;
  status: ECommentStatus;
  created_at: Date;
}

const commentSchema = new Schema<IComment>({
  content: {
    type: String,
    required: true,
  },
  lesson: {
    type: Schema.Types.ObjectId,
    ref: "Lesson",
    required: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  parentId: {
    type: Schema.Types.ObjectId,
    ref: "Comment",
    default: null,
  },
  level: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: Object.values(ECommentStatus),
    default: ECommentStatus.APPROVED,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

commentSchema.index({ lesson: 1, status: 1, created_at: -1 });
commentSchema.index({ parentId: 1 });

const Comment = models.Comment || model<IComment>("Comment", commentSchema);

export default Comment;
