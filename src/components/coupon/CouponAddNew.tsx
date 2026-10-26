'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Heading from '@/components/common/Heading';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ECouponType } from '@/types/enums';
import { cn } from 'cn';
import { toast } from 'react-toastify';
import { ICourse } from '@/app/database/course.model';
import { ICoupon } from '@/app/database/coupon.model';
import { createCoupon } from '@/lib/actions/coupon.actions';
import { useRouter } from 'next/navigation';
import { couponTypes } from '@/constants';

const formSchema = z
  .object({
    title: z.string().min(3, { message: 'Tiêu đề phải có ít nhất 3 ký tự' }),
    code: z
      .string()
      .min(3, { message: 'Mã giảm giá phải có ít nhất 3 ký tự' })
      .max(20, { message: 'Mã giảm giá tối đa 20 ký tự' })
      .regex(/^[A-Z0-9_-]+$/, {
        message: 'Mã chỉ gồm chữ IN HOA, số, gạch ngang (-) hoặc gạch dưới (_)',
      }),
    start_date: z.date().optional(),
    end_date: z.date().optional(),
    type: z.enum([ECouponType.PERCENT, ECouponType.AMOUNT]),
    value: z.number().min(1, { message: 'Giá trị phải lớn hơn 0' }),
    active: z.boolean(),
    limit: z
      .number()
      .min(1, { message: 'Số lượng tối đa phải lớn hơn 0' })
      .optional()
      .or(z.literal(0)),
    courses: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.type === ECouponType.PERCENT && data.value > 100) {
        return false;
      }
      return true;
    },
    {
      message: 'Phần trăm giảm giá không được vượt quá 100%',
      path: ['value'],
    }
  )
  .refine(
    (data) => {
      if (data.start_date && data.end_date && data.end_date < data.start_date) {
        return false;
      }
      return true;
    },
    {
      message: 'Ngày kết thúc phải sau ngày bắt đầu',
      path: ['end_date'],
    }
  );

type TCouponFormValues = z.infer<typeof formSchema>;

interface CouponAddNewProps {
  courses: ICourse[] | undefined;
}

const CouponAddNew = ({ courses }: CouponAddNewProps) => {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const form = useForm<TCouponFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      code: '',
      type: ECouponType.PERCENT,
      value: 0,
      active: true,
      limit: 0,
      courses: '',
    },
  });

  const onSubmit = async (values: TCouponFormValues) => {
    try {
      setIsSubmitting(true);
      const newCoupon = await createCoupon(values);
      if (!newCoupon?.code) {
        toast.error('Có lỗi xảy ra khi tạo mã giảm giá')
      }
      toast.success('Tạo mã giảm giá thành công!');
      form.reset()
      router.push('/manage/coupon');
    } catch (error) {
      console.error('Error submitting coupon:', error);
      toast.error('Có lỗi xảy ra khi tạo mã giảm giá');
    } finally {
      setIsSubmitting(false);
    }
  };
  const courseItems =
    courses && courses.length > 0
      ? courses.map((course) => ({
        label: course.title,
        value: course._id,
      }))
      : [];
  return (
    <div className="pb-10">
      <Heading className="mb-8">Tạo mới mã giảm giá</Heading>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 items-start">
            {/* Row 1: Tiêu đề & Code */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Tiêu đề *</FormLabel>
                  <FormControl>
                    <Input placeholder="Tiêu đề" {...field} />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Code *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Mã giảm giá"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            {/* Row 2: Ngày bắt đầu & Ngày kết thúc */}
            <FormField
              control={form.control}
              name="start_date"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Ngày bắt đầu</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      setDate={field.onChange}
                      placeholder="Pick a date"
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="end_date"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Ngày kết thúc</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      setDate={field.onChange}
                      placeholder="Pick a date"
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            {/* Row 3: Loại coupon & Giá trị */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Loại coupon</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-6 h-12">
                      {
                        couponTypes.map((couponType, i) => (
                          <label key={i} className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                            <input
                              type="radio"
                              value={couponType.value}
                              checked={field.value === couponType.value}
                              onChange={() => field.onChange(couponType.value)}
                              className="size-4 accent-primary cursor-pointer"
                            />
                            <span>{couponType.title}</span>
                          </label>
                        ))
                      }


                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Giá trị *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={
                        form.watch('type') === ECouponType.PERCENT
                          ? 'VD: 20 (%)'
                          : 'VD: 50000 (đ)'
                      }
                      value={field.value === 0 ? '' : field.value}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === '' ? 0 : Number(e.target.value)
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            {/* Row 4: Trạng thái & Số lượng tối đa */}
            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Trạng thái</FormLabel>
                  <FormControl>
                    <div className="flex items-center h-12">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={field.value}
                        onClick={() => field.onChange(!field.value)}
                        className={cn(
                          'w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 cursor-pointer',
                          field.value ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'
                        )}
                      >
                        <div
                          className={cn(
                            'bg-white size-4 rounded-full shadow-md transform transition-transform duration-300',
                            field.value ? 'translate-x-6' : 'translate-x-0'
                          )}
                        />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="limit"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Số lượng tối đa</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Nhập số lượng"
                      value={field.value === 0 ? '' : field.value}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === '' ? 0 : Number(e.target.value)
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />

            {/* Row 5: Khóa học */}
            <FormField
              control={form.control}
              name="courses"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel className="text-sm font-semibold">Khóa học</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Nhập số lượng"

                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500" />
                </FormItem>
              )}
            />
          </div>

          {/* Submit button */}
          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              variant={'primary'}
            >
              {isSubmitting ? 'Đang tạo...' : 'Tạo mã'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default CouponAddNew;
