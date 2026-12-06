'use client';

import CommentForm from '@/components/comment/CommentForm';
import { IconComment } from '@/components/icon';
import { TCommentItem } from '@/types';
import { cn } from 'cn';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import React, { useState } from 'react';

interface CommentItemProps {
  comment: TCommentItem;
  lessonId: string;
  userId?: string;
  path?: string;
}

const MAX_VISUAL_DEPTH = 3;

const CommentItem = ({
  comment,
  lessonId,
  userId,
  path,
}: CommentItemProps) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(true);

  const replies = comment.replies || [];
  const hasReplies = replies.length > 0;
  const currentLevel = comment.level || 0;
  const shouldIndent = currentLevel < MAX_VISUAL_DEPTH;

  const timeAgo = comment.created_at
    ? formatDistanceToNow(new Date(comment.created_at), {
        addSuffix: true,
        locale: vi,
      })
    : '';

  return (
    <div className="flex flex-col gap-3">
      <div className="p-4 rounded-xl bgDarkMode border borderDarkMode flex gap-3 transition-colors">
        <div className="size-9 rounded-full bg-primary/15 text-primary font-bold text-sm flex items-center justify-center overflow-hidden shrink-0">
          {comment.user?.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={comment.user.avatar}
              alt={comment.user?.name || 'Học viên'}
              className="size-full object-cover"
            />
          ) : (
            (comment.user?.name?.[0] || 'U').toUpperCase()
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span className="font-semibold text-sm">
              {comment.user?.name || 'Học viên'}
            </span>
            {timeAgo && (
              <span className="text-xs text-slate-400">{timeAgo}</span>
            )}
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line break-words">
            {comment.content}
          </p>

          <div className="flex items-center gap-4 mt-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setShowReplyForm((prev) => !prev)}
              className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
            >
              <IconComment className="size-3.5" />
              <span>{showReplyForm ? 'Đóng trả lời' : 'Trả lời'}</span>
            </button>

            {hasReplies && (
              <button
                type="button"
                onClick={() => setShowReplies((prev) => !prev)}
                className="hover:text-primary transition-colors cursor-pointer"
              >
                {showReplies
                  ? `Ẩn ${replies.length} phản hồi`
                  : `Xem ${replies.length} phản hồi`}
              </button>
            )}
          </div>

          {showReplyForm && (
            <div className="mt-3 pt-3 border-t borderDarkMode">
              <CommentForm
                lessonId={lessonId}
                userId={userId}
                parentId={comment._id}
                level={currentLevel + 1}
                path={path}
                autoFocus
                placeholder={`Trả lời ${comment.user?.name || 'học viên'}...`}
                onCancel={() => setShowReplyForm(false)}
                onSuccess={() => {
                  setShowReplyForm(false);
                  setShowReplies(true);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {hasReplies && showReplies && (
        <div
          className={cn(
            'flex flex-col gap-3',
            shouldIndent &&
              'ml-4 sm:ml-8 pl-4 border-l-2 border-gray-200 dark:border-gray-700/70'
          )}
        >
          {replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              lessonId={lessonId}
              userId={userId}
              path={path}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentItem;
