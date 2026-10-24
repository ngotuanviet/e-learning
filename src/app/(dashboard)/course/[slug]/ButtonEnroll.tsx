'use client'
import { IUser } from '@/app/database/user.model'
import { Button } from '@/components/ui/button'
import { createOrder } from '@/lib/actions/order.actions'
import { EOrderStatus } from '@/types/enums'
import { createOrderCode } from '@/utils'
import { toast } from 'react-toastify'
type ButtonProps = {
  user: IUser | null | undefined,
  courseId: string,
  amount: number
}
const ButtonEnroll = ({ user, courseId, amount }: ButtonProps) => {
  const handleEnrollCourse = async () => {
    if (!user?.username) {
      toast.error("Vui lòng đăng nhập để mua khoá học này!")
      return;
    }
    // create new order
    const newOrder = await createOrder({ code: createOrderCode(), user: user._id, course: courseId, total: amount, amount: amount, status: EOrderStatus.PENDING })
    if (!newOrder.success) {
      toast.error(newOrder.message)
    }
    toast.success(newOrder.message)
  }
  return (
    <Button variant={'primary'} className={'w-full'} onClick={handleEnrollCourse}>
      Mua khoá học
    </Button>
  )
}

export default ButtonEnroll