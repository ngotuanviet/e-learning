'use client'
import { IUser } from '@/app/database/user.model'
import { Button } from '@/components/ui/button'
import { createOrder } from '@/lib/actions/order.actions'
import { EOrderStatus, EUserStatus } from '@/types/enums'
import { createOrderCode } from '@/utils'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
type ButtonProps = {
  user: IUser | null | undefined,
  courseId: string,
  amount: number,
  coupon?: string
}
const ButtonEnroll = ({ user, courseId, amount, coupon }: ButtonProps) => {
  const router = useRouter()
  const handleEnrollCourse = async () => {
    if (!user?.username) {
      toast.error("Vui lòng đăng nhập để mua khoá học này!")
      return;
    }
    if (user.status === EUserStatus.BANNED) {
      toast.error("Tài khoản của bạn đang bị khóa, không thể mua khóa học!")
      return;
    }
    // create new order
    const res = await createOrder({
      code: createOrderCode(),
      user: user._id,
      course: courseId,
      total: amount,
      amount: amount,
      coupon: coupon || undefined,
      status: EOrderStatus.PENDING,
    })
    if (!res.success) {
      toast.error(res.message)
    }
    if (res?.order?.code) {
      router.push(`/order/${res.order.code}`)
    }
    toast.success(res.message)
  }
  return (
    <Button variant={'primary'} className={'w-full'} onClick={handleEnrollCourse}>
      Mua khoá học
    </Button>
  )
}

export default ButtonEnroll