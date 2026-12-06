'use client';

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  BadgeStatus,
  Heading,
  Pagination,
  StatusFilter,
  TableSearch,
} from '@/components/common';
import { commentStatus, commonClassNames } from '@/constants';
import { IconCancel, IconCheck, IconDelete } from '@/components/icon';
import { deleteComment, updateCommentStatus } from '@/lib/actions/comment.actions';
import { TCommentItem } from '@/types';
import { ECommentStatus } from '@/types/enums';
import { cn } from 'cn';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

interface CommentManageProps {
  comments: TCommentItem[];
  total?: number;
}

const CommentManage = ({ comments = [], total = 0 }: CommentManageProps) => {
  const handleUpdateStatus = async (id: string, status: ECommentStatus) => {
    const res = await updateCommentStatus({
      id,
      status,
      path: '/manage/comment',
    });
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
  };

  const handleDeleteComment = (id: string) => {
    Swal.fire({
      title: 'Bạn có chắc không?',
      text: 'Xoá bình luận này sẽ xoá luôn các phản hồi liên quan!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đúng, hãy xoá!',
      cancelButtonText: 'Không',
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteComment({
          id,
          path: '/manage/comment',
        });
        if (!res.success) return toast.warning(res.message);
        toast.success(res.message);
      }
    });
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading>Quản lý bình luận</Heading>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full lg:w-[320px]">
            <TableSearch placeholder="Tìm kiếm bình luận..." />
          </div>
          <StatusFilter options={commentStatus} />
        </div>
      </div>

      <Table className="table-responsive">
        <TableHeader>
          <TableRow>
            <TableHead>Bài học</TableHead>
            <TableHead>Học viên</TableHead>
            <TableHead>Nội dung</TableHead>
            <TableHead>Cấp</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {comments.length > 0 ? (
            comments.map((item) => {
              const statusItem = commentStatus.find(
                (s) => s.value === item.status
              );
              const lessonTitle =
                item.lesson && typeof item.lesson === 'object'
                  ? item.lesson.title
                  : '—';

              return (
                <TableRow key={item._id}>
                  <TableCell>
                    <span className="font-semibold text-sm line-clamp-1 max-w-[200px]">
                      {lessonTitle}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">
                        {item.user?.name || 'Học viên'}
                      </span>
                      {item.user?.email && (
                        <span className="text-xs text-slate-400">
                          {item.user.email}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 max-w-[320px]">
                      {item.content}
                    </p>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-medium px-2 py-1 rounded bg-primary/10 text-primary">
                      {item.parentId ? `Cấp ${item.level || 1}` : 'Gốc'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <BadgeStatus className={statusItem?.className}>
                      {statusItem?.title || item.status}
                    </BadgeStatus>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {item.status !== ECommentStatus.APPROVED && (
                        <button
                          type="button"
                          title="Duyệt bình luận"
                          onClick={() =>
                            handleUpdateStatus(item._id, ECommentStatus.APPROVED)
                          }
                          className={cn(
                            commonClassNames.action,
                            'hover:text-green-500'
                          )}
                        >
                          <IconCheck className="size-4" />
                        </button>
                      )}
                      {item.status !== ECommentStatus.REJECTED && (
                        <button
                          type="button"
                          title="Từ chối bình luận"
                          onClick={() =>
                            handleUpdateStatus(item._id, ECommentStatus.REJECTED)
                          }
                          className={cn(
                            commonClassNames.action,
                            'hover:text-orange-500'
                          )}
                        >
                          <IconCancel className="size-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Xoá bình luận"
                        onClick={() => handleDeleteComment(item._id)}
                        className={cn(
                          commonClassNames.action,
                          'hover:text-red-500'
                        )}
                      >
                        <IconDelete className="size-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-10 text-slate-500">
                Không có bình luận nào
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Pagination total={total} />
    </>
  );
};

export default CommentManage;
