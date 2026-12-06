'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { createComment } from '@/lib/actions/comment.actions';
import { useRouter } from 'next/navigation';
import React, { useState, useTransition } from 'react';
import { toast } from 'react-toastify';

interface CommentFormProps {
  lessonId: string;
  userId?: string;
  parentId?: string | null;
  level?: number;
  path?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const CommentForm = ({
  lessonId,
  userId,
  parentId = null,
  level = 0,
  path,
  placeholder = 'Nhập bình luận của bạn...',
  autoFocus = false,
  onCancel,
  onSuccess,
}: CommentFormProps) => {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.error('Vui lòng đăng nhập để bình luận');
      return;
    }
    if (!content.trim()) {
      toast.warning('Vui lòng nhập nội dung bình luận');
      return;
    }

    startTransition(async () => {
      const res = await createComment({
        content,
        lesson: lessonId,
        user: userId,
        parentId,
        level,
        path,
      });

      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      setContent('');
      onSuccess?.();
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Textarea
        rows={parentId ? 3 : 4}
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={content}
        disabled={isPending}
        onChange={(e) => setContent(e.target.value)}
        className="resize-none bgDarkMode borderDarkMode"
      />
      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            className="h-9 px-4 cursor-pointer"
          >
            Hủy
          </Button>
        )}
        <Button
          type="submit"
          disabled={isPending || !content.trim()}
          className="h-9 px-5 bg-primary text-white hover:bg-primary/90 cursor-pointer"
        >
          {isPending
            ? 'Đang gửi...'
            : parentId
              ? 'Trả lời'
              : 'Gửi bình luận'}
        </Button>
      </div>
    </form>
  );
};

export default CommentForm;
