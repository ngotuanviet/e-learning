'use client';

import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Heading from '@/components/common/Heading';
import BadgeStatus from '@/components/common/BadgeStatus';
import { commonClassNames } from '@/constants';
import { cn } from 'cn';
import { IconAdd, IconArrowLeft, IconArrowRight, IconDelete, IconEdit } from '@/components/icon';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { ICoupon } from '@/app/database/coupon.model';
import { ECouponType } from '@/types/enums';
import useQueryString from '@/hooks/useQueryString';
import { debounce } from 'lodash';
import { TableAction, TableActionItem } from '@/components/common';
import Swal from 'sweetalert2';
import { deleteCoupon } from '@/lib/actions/coupon.actions';
import { toast } from 'react-toastify';

interface CouponManageProps {
  coupons?: ICoupon[];
  total?: number;
}

const CouponManage = ({ coupons = [], total = 0 }: CouponManageProps) => {
  const { router, pathname, searchParams, createQueryString } = useQueryString();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const handleSearchCoupon = debounce((e: React.ChangeEvent<HTMLInputElement>) => {
    router.push(pathname + '?' + createQueryString('search', e.target.value));
  }, 500);

  useEffect(() => {
    router.push(pathname + '?' + createQueryString('page', page.toString()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const isLastPage = total ? page * 10 >= total : coupons.length < 10;

  const handleChangePage = (type: 'prev' | 'next') => {
    if (type === 'prev' && page <= 1) return;
    if (type === 'prev') setPage(page - 1);
    if (type === 'next' && !isLastPage) setPage(page + 1);
  };
  const handleDeleteCoupon = (code: string) => {

    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn muốn xoá mã khuyến mã này chứ!",
      icon: "warning",
      showCancelButton: true,

      confirmButtonText: "Đúng, hãy xoá!",
      cancelButtonText: "không"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteCoupon({
          params: {
            code: code,
            path: `/manage/coupon`,
          },
        })
        if (!res.success) return toast.warning(res.message)
        toast.success("Xoá khoá học thành công")
      }
    });
  }
  return (
    <>
      <Link
        className="size-10 rounded-full bg-primary flexCenter text-white fixed right-5 bottom-5 animate-bounce z-50 shadow-lg"
        href="/manage/coupon/new"
      >
        <IconAdd className="size-6" />
      </Link>

      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading>Quản lý mã giảm giá</Heading>
        <div className="flex gap-3">
          <div className="w-full lg:w-[320px]">
            <Input
              placeholder="Tìm kiếm coupon..."
              defaultValue={searchParams.get('search') || ''}
              onChange={handleSearchCoupon}
            />
          </div>
        </div>
      </div>

      <Table className="table-responsive">
        <TableHeader>
          <TableRow>
            <TableHead>Mã</TableHead>
            <TableHead>Tiêu đề</TableHead>
            <TableHead>Giảm giá</TableHead>
            <TableHead>Sử dụng</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {coupons.length > 0 ? (
            coupons.map((item) => {
              const isActive = item.active === true;
              return (
                <TableRow key={item._id}>
                  <TableCell>
                    <span className="font-bold text-sm lg:text-base text-primary">
                      {item.code}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-sm lg:text-base">
                      {item.title}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-sm lg:text-base">
                      {item.type === ECouponType.PERCENT
                        ? `${item.value}%`
                        : `${item.value?.toLocaleString()}đ`}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm lg:text-base text-slate-500">
                      {item.limit ? `${item.used}/${item.limit}` : 'Không giới hạn'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <BadgeStatus
                      className={isActive
                        ? 'text-green-500 bg-green-500/10'
                        : 'text-orange-500 bg-orange-500/10'
                      }
                    >
                      {isActive ? 'Kích hoạt' : 'Chưa kích hoạt'}
                    </BadgeStatus>
                  </TableCell>
                  <TableCell>
                    <TableAction>
                      <TableActionItem type="edit" url={`/manage/coupon/update?code=${item.code}`} />
                      <TableActionItem type="delete" onClick={() => handleDeleteCoupon(item.code)} />
                    </TableAction>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-10 text-slate-500">
                Không tìm thấy mã giảm giá nào
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex justify-end gap-3 mt-5">
        <button
          disabled={page <= 1}
          className={cn(
            commonClassNames.paginationButton,
            page <= 1 && 'opacity-50 cursor-not-allowed'
          )}
          onClick={() => handleChangePage('prev')}
        >
          <IconArrowLeft className="size-4" />
        </button>
        <button
          disabled={isLastPage}
          className={cn(
            commonClassNames.paginationButton,
            isLastPage && 'opacity-50 cursor-not-allowed'
          )}
          onClick={() => handleChangePage('next')}
        >
          <IconArrowRight className="size-4" />
        </button>
      </div>
    </>
  );
};

export default CouponManage;
