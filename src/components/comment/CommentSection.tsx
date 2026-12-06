'use client';

import CommentForm from '@/components/comment/CommentForm';
import CommentItem from '@/components/comment/CommentItem';
import { TCommentItem } from '@/types';
import React, { useMemo } from 'react';

interface CommentSectionProps {
  lessonId: string;
  userId?: string;
  comments: TCommentItem[];
  path?: string;
}

function buildCommentTree(flatComments: TCommentItem[]): TCommentItem[] {
  const map = new Map<string, TCommentItem>();
  const roots: TCommentItem[] = [];

  flatComments.forEach((item) => {
    map.set(item._id, { ...item, replies: [] });
  });

  flatComments.forEach((item) => {
    const node = map.get(item._id);
    if (!node) return;

    if (item.parentId && map.has(item.parentId)) {
      const parent = map.get(item.parentId);
      parent?.replies?.push(node);
    } else {
      roots.push(node);
    }
  });

  // Sort replies chronologically (oldest first) for natural reading order
  const sortReplies = (nodes: TCommentItem[]) => {
    nodes.forEach((node) => {
      if (node.replies && node.replies.length > 0) {
        node.replies.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        sortReplies(node.replies);
      }
    });
  };
  sortReplies(roots);

  return roots;
}

const CommentSection = ({
  lessonId,
  userId,
  comments = [],
  path,
}: CommentSectionProps) => {
  const commentTree = useMemo(() => buildCommentTree(comments), [comments]);

  return (
    <div className="mt-10 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          Bình luận ({comments.length})
        </h2>
      </div>

      <CommentForm lessonId={lessonId} userId={userId} path={path} />

      <div className="flex flex-col gap-4">
        {commentTree.length > 0 ? (
          commentTree.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              lessonId={lessonId}
              userId={userId}
              path={path}
            />
          ))
        ) : (
          <p className="text-sm text-slate-400 py-4 text-center border border-dashed borderDarkMode rounded-xl">
            Chưa có bình luận nào. Hãy là người đầu tiên đặt câu hỏi!
          </p>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
