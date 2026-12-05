'use client';

import { IconCancel, IconStar } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ratingList } from '@/constants';
import { createRating } from '@/lib/actions/rating.actions';
import { cn } from 'cn';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

interface RatingButtonProps {
  courseId: string;
  userId?: string;
  initialHasRated?: boolean;
}

const RatingButton = ({
  courseId,
  userId,
  initialHasRated = false,
}: RatingButtonProps) => {
  const [open, setOpen] = useState(false);
  const [ratingValue, setRatingValue] = useState(5);
  const [hoverValue, setHoverValue] = useState(0);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRated, setHasRated] = useState(initialHasRated);

  const activeStar = hoverValue || ratingValue;
  const activeLabel =
    ratingList.find((item) => item.value === activeStar)?.title || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.error('Vui lòng đăng nhập để đánh giá khóa học');
      return;
    }
    if (!content.trim()) {
      toast.warning('Vui lòng nhập nội dung đánh giá');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await createRating({
        course: courseId,
        user: userId,
        rate: ratingValue,
        content,
      });

      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      setHasRated(true);
      setContent('');
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error('Có lỗi xảy ra khi gửi đánh giá');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 h-10"
      >
        <IconStar className="size-4 text-amber-400" />
        <span>{hasRated ? 'Đã đánh giá' : 'Đánh giá khóa học'}</span>
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-grayDarker border borderDarkMode p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Đánh giá khóa học</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <IconCancel className="size-5" />
              </button>
            </div>

            {hasRated ? (
              <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-300">
                Bạn đã gửi đánh giá cho khóa học này. Cảm ơn bạn đã đóng góp ý kiến!
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2">
                    {ratingList.map((item) => {
                      const isFilled = item.value <= activeStar;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onMouseEnter={() => setHoverValue(item.value)}
                          onMouseLeave={() => setHoverValue(0)}
                          onClick={() => setRatingValue(item.value)}
                          className="p-1 cursor-pointer transition-transform hover:scale-110"
                          title={item.title}
                        >
                          <IconStar
                            className={cn(
                              'size-8 transition-colors',
                              isFilled
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-gray-300 dark:text-gray-600'
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-sm font-semibold text-amber-500">
                    {activeLabel} ({activeStar}/5)
                  </span>
                </div>

                <div>
                  <Textarea
                    rows={4}
                    placeholder="Nhập cảm nhận của bạn về khóa học này..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="resize-none bgDarkMode borderDarkMode"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={isSubmitting}
                    className="h-10 px-5 cursor-pointer"
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !content.trim()}
                    className="h-10 px-5 bg-primary text-white hover:bg-primary/90 cursor-pointer"
                  >
                    {isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default RatingButton;
