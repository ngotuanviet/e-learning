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
import { commonClassNames, ratingStatus } from '@/constants';
import { IconCheck, IconDelete, IconStar } from '@/components/icon';
import { deleteRating, updateRating } from '@/lib/actions/rating.actions';
import { TRatingItem } from '@/types';
import { ERatingStatus } from '@/types/enums';
import { cn } from 'cn';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

interface RatingManageProps {
  ratings: TRatingItem[];
  total?: number;
}

const RatingManage = ({ ratings = [], total = 0 }: RatingManageProps) => {
  const handleToggleStatus = async (id: string, currentStatus: ERatingStatus) => {
    const nextStatus =
      currentStatus === ERatingStatus.ACTIVE
        ? ERatingStatus.UNACTIVE
        : ERatingStatus.ACTIVE;

    const res = await updateRating({
      id,
      status: nextStatus,
      path: '/manage/rating',
    });

    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
  };

  const handleDeleteRating = (id: string) => {
    Swal.fire({
      title: 'Bạn có chắc không?',
      text: 'Bạn muốn xoá đánh giá này chứ!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đúng, hãy xoá!',
      cancelButtonText: 'Không',
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteRating({
          id,
          path: '/manage/rating',
        });
        if (!res.success) return toast.warning(res.message);
        toast.success(res.message);
      }
    });
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading>Quản lý đánh giá</Heading>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full lg:w-[320px]">
            <TableSearch placeholder="Tìm kiếm nội dung đánh giá..." />
          </div>
          <StatusFilter options={ratingStatus} />
        </div>
      </div>

      <Table className="table-responsive">
        <TableHeader>
          <TableRow>
            <TableHead>Khóa học</TableHead>
            <TableHead>Học viên</TableHead>
            <TableHead>Đánh giá</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ratings.length > 0 ? (
            ratings.map((item) => {
              const statusItem = ratingStatus.find((s) => s.value === item.status);
              return (
                <TableRow key={item._id}>
                  <TableCell>
                    {item.course?.slug ? (
                      <Link
                        href={`/course/${item.course.slug}`}
                        className="font-semibold text-sm lg:text-base hover:text-primary transition-colors line-clamp-1 max-w-[220px]"
                      >
                        {item.course.title}
                      </Link>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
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
                    <div className="flex flex-col gap-1 max-w-[340px]">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <IconStar
                            key={idx}
                            className={cn(
                              'size-4',
                              idx < item.rate
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-gray-300 dark:text-gray-600'
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {item.content}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <BadgeStatus
                      className={cn(statusItem?.className, 'cursor-pointer')}
                      onClick={() => handleToggleStatus(item._id, item.status)}
                    >
                      {statusItem?.title || item.status}
                    </BadgeStatus>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title={
                          item.status === ERatingStatus.ACTIVE
                            ? 'Ẩn đánh giá'
                            : 'Duyệt đánh giá'
                        }
                        onClick={() => handleToggleStatus(item._id, item.status)}
                        className={cn(
                          commonClassNames.action,
                          item.status === ERatingStatus.ACTIVE
                            ? 'text-green-500'
                            : 'hover:text-green-500'
                        )}
                      >
                        <IconCheck className="size-4" />
                      </button>
                      <button
                        type="button"
                        title="Xoá đánh giá"
                        onClick={() => handleDeleteRating(item._id)}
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
              <TableCell colSpan={5} className="text-center py-10 text-slate-500">
                Không có đánh giá nào
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Pagination total={total} />
    </>
  );
};

export default RatingManage;
