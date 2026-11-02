'use client';

import { useMemo, useState } from 'react';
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

import { ECouponType } from '@/types/enums';
import { cn } from 'cn';
import { toast } from 'react-toastify';
import { createCoupon, updateCoupon } from '@/lib/actions/coupon.actions';
import { useRouter } from 'next/navigation';
import { couponTypes } from '@/constants';
import { ICoupon } from '@/app/database/coupon.model';
import { ICourse } from '@/app/database/course.model';
import { IconDelete } from '@/components/icon';
import InputFormatCurrency from '@/components/ui/input-format';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { debounce } from 'lodash';
import { getCourseAll } from '@/lib/actions/course.actions';
import { TCouponParams } from '@/types';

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
    courses: z.array(z.string()).optional(),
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

interface CouponUpdateProps {
  coupon: TCouponParams;
}

const CouponUpdate = ({ coupon }: CouponUpdateProps) => {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const [selectedCourses, setSelectedCourses] = useState<Pick<ICourse, '_id' | 'title'>[]>(coupon?.courses || []);
  const [findCourse, setFindCourse] = useState<ICourse[]>([]);

  const form = useForm<TCouponFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: coupon?.title,
      code: coupon?.code,
      start_date: coupon?.start_date ? new Date(coupon.start_date) : undefined,
      end_date: coupon?.end_date ? new Date(coupon.end_date) : undefined,
      type: coupon?.type,
      value: coupon?.value,
      active: coupon?.active,
      limit: coupon?.limit,

    },
  });

  const handleSearchCourse = useMemo(
    () =>
      debounce(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.trim();
        if (!value) {
          setFindCourse([]);
          return;
        }
        const courseList = await getCourseAll({ search: value });
        setFindCourse(courseList?.course || []);
      }, 250),
    []
  );

  const handleSelectedCourses = (
    checked: boolean | string,
    course: Pick<ICourse, '_id' | 'title'>
  ) => {
    const isChecked = Boolean(checked);
    setSelectedCourses((prev = []) => {
      const updated = isChecked
        ? prev.some((item) => item._id === course._id)
          ? prev
          : [...prev, course]
        : prev.filter((item) => item._id !== course._id);

      form.setValue(
        'courses',
        updated.map((item) => item._id)
      );
      return updated;
    });
  };
  const onSubmit = async (values: TCouponFormValues) => {
    try {
      setIsSubmitting(true);

      const res = await updateCoupon({
        coupon: {
          ...values,
          courses: selectedCourses.map((item) => item._id)
        },

      });
      if (!res?.success) {
        toast.error(res.message)
      }
      toast.success(res.message);
      form.reset()
      router.push('/manage/coupon');
    } catch (error) {
      console.error('Error submitting coupon:', error);
      toast.error('Có lỗi xảy ra khi tạo mã giảm giá');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-10">
      <Heading className="mb-8">Cập nhật mã giảm giá</Heading>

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
                      disabled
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
              render={({ field }) => {
                // eslint-disable-next-line react-hooks/incompatible-library
                const isPercent = form.watch('type') === ECouponType.PERCENT;

                return (
                  <FormItem className="flex flex-col gap-2">
                    <FormLabel className="text-sm font-semibold">Giá trị *</FormLabel>
                    <FormControl>
                      <InputFormatCurrency customInput={Input} isPercent={isPercent} field={field} />

                    </FormControl>
                    <FormMessage className="text-xs text-red-500" />
                  </FormItem>
                );
              }}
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
                    <div>
                      <Input
                        type="text"
                        placeholder="Nhập tên khoá học muốn áp dụng"
                        onChange={(e) => handleSearchCourse(e)}
                      />
                      {findCourse && findCourse.length > 0 && (
                        <div className="flex flex-col gap-2 mt-3 max-h-48 overflow-y-auto p-2 border borderDarkMode rounded-lg">
                          {findCourse.map((course) => (
                            <Label
                              htmlFor={course._id}
                              key={course._id}
                              className="flex items-center gap-2 font-medium text-sm cursor-pointer p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                            >
                              <Checkbox
                                checked={selectedCourses?.some((item) => item._id === course._id)}
                                onCheckedChange={(checked) => handleSelectedCourses(checked, course)}
                                id={course._id}
                              />
                              <span>{course.title}</span>
                            </Label>
                          ))}
                        </div>
                      )}
                      {selectedCourses && selectedCourses.length > 0 && (
                        <div className="flex items-center flex-wrap gap-2 mt-3">
                          {selectedCourses.map((course) => (
                            <div
                              key={course._id}
                              className="inline-flex items-center gap-2 font-medium text-sm px-3 py-1.5 rounded-lg border borderDarkMode bgDarkMode"
                            >
                              <span>{course.title}</span>
                              <button
                                onClick={() => handleSelectedCourses(false, course)}
                                type="button"
                                className="cursor-pointer"
                              >
                                <IconDelete className="size-4 text-gray-400 hover:text-red-500 transition-colors" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>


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
              {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default CouponUpdate;
