import { EOrderStatus } from "@/types/enums";
import { Document, model, models, Schema } from "mongoose";

export interface IOrder extends Document<string> {
  _id: string,
  created_at: Date,
  total: number,
  amount: number,
  discount: number,
  code: string,
  course: Schema.Types.ObjectId,
  user: Schema.Types.ObjectId,
  status: EOrderStatus,
  coupon: Schema.Types.ObjectId,

}

const orderSchema = new Schema<IOrder>({
  code: {
    type: String,
    required: true,
    unique: true
  },
  total: {
    type: Number,

  },
  amount: {
    type: Number,
  },
  discount: {
    type: Number,
    default: 0

  },
  created_at: {
    type: Date,
    default: Date.now()
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: "course"
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "user"
  },
  coupon: {
    type: Schema.Types.ObjectId,
    ref: "coupon"
  },
  status: {
    type: String,
    enum: Object.values(EOrderStatus),
    default: EOrderStatus.PENDING
  }
})
orderSchema.index({ user: 1, course: 1 });


const Order = models.Order || model<IOrder>("Order", orderSchema);

export default Order;