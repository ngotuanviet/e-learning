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
import { commonClassNames, orderStatus } from '@/constants';
import { cn } from 'cn';
import { IconArrowLeft, IconArrowRight, IconCancel, IconCheck, IconDelete } from '@/components/icon';
import { deleteOrder, updateOrderStatus } from '@/lib/actions/order.actions';
import { EOrderStatus } from '@/types/enums';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useQueryString from '@/hooks/useQueryString';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

interface OrderManageProps {

  code: string;
  status: EOrderStatus;
  total: number;
  discount: number;
  amount: number;
  coupon: string;
  couponId: string;
  couponName: string;
  course: {
    title: string
  };
  user: {
    name: string,
    email: string
  }
}

const OrderManage = ({ orders, }: { orders: OrderManageProps[] }) => {
  const [page, setPage] = useState(1);
  const { router, pathname, searchParams, createQueryString } = useQueryString();

  const currentStatus = searchParams.get('status') || '';

  const statusItems = [
    { label: 'Tất cả', value: '' },
    ...orderStatus.map((item) => ({
      label: item.title,
      value: item.value,
    })),
  ];

  useEffect(() => {
    router.push(pathname + '?' + createQueryString('page', page.toString()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleChangePage = (type: 'prev' | 'next') => {
    if (type === 'prev' && page === 1) return;
    if (type === 'prev') setPage(page - 1);
    if (type === 'next') setPage(page + 1);
  };

  const handleSelectStatus = (status: EOrderStatus) => {
    router.push(pathname + '?' + createQueryString('status', status));
  };

  const handleSearchOrder = debounce((e: React.ChangeEvent<HTMLInputElement>) => {
    router.push(pathname + '?' + createQueryString('search', e.target.value));
  }, 500);

  const handleUpdateStatus = async (code: string, status: EOrderStatus) => {
    try {
      const res = await updateOrderStatus({
        code,
        status,
        path: pathname,
      });
      if (!res.success) {
        toast.warning(res.message);
        return;
      }
      toast.success(res.message);
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleStatus = async (code: string, currentStatus: EOrderStatus) => {
    const nextStatus =
      currentStatus === EOrderStatus.PENDING
        ? EOrderStatus.COMPLETED
        : currentStatus === EOrderStatus.COMPLETED
          ? EOrderStatus.CANCELED
          : EOrderStatus.PENDING;
    await handleUpdateStatus(code, nextStatus);
  };

  const handleDeleteOrder = async (code: string) => {
    Swal.fire({
      title: 'Bạn có chắc không?',
      text: 'Bạn muốn xoá đơn hàng này chứ!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Đúng, hãy xoá!',
      cancelButtonText: 'Thoát',
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteOrder({
          code,
          path: pathname,
        });
        if (!res.success) return toast.warning(res.message);
        toast.success(res.message);
      }
    });
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading className="mb-10">Quản lý đơn hàng</Heading>
        <div className="flex gap-3">
          <div className="w-full lg:w-[400px]">
            <Input placeholder="Tìm kiếm đơn hàng..." onChange={handleSearchOrder} />
          </div>
          <Select
            value={currentStatus}
            items={statusItems}
            onValueChange={(value) => handleSelectStatus(value as EOrderStatus)}
          >
            <SelectTrigger className="w-full max-w-48">
              <SelectValue placeholder="Chọn trạng thái">
                {(val) => {
                  const item = statusItems.find((s) => s.value === val);
                  return item ? item.label : 'Chọn trạng thái';
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {statusItems.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Table className="table-responsive">
        <TableHeader>
          <TableRow>
            <TableHead>Mã đơn hàng</TableHead>
            <TableHead>Khóa học</TableHead>
            <TableHead>Thành viên</TableHead>
            <TableHead>Số tiền</TableHead>
            <TableHead>Mã giảm giá</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length > 0 &&
            orders.map((order) => {
              const orderStatusItem = orderStatus.find((item) => item.value === order.status);

              return (
                <TableRow key={order.code}>
                  <TableCell>
                    <strong className="font-bold text-sm lg:text-base">{order.code}</strong>
                  </TableCell>
                  <TableCell>
                    <h3 className="font-bold text-sm lg:text-base">
                      {order.course?.title || '—'}
                    </h3>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-bold text-sm lg:text-base">
                        {order.user?.name || 'Học viên'}
                      </h3>
                      <h4 className="text-sm text-grayDark">{order.user?.email || '—'}</h4>
                    </div>
                  </TableCell>
                  <TableCell className='flex flex-col'>
                    <span className="font-bold lg:text-base text-DarkMode">
                      {order.amount.toLocaleString()}đ
                    </span>
                    {order.discount > 0 && <span>{order.discount.toLocaleString()}</span>}
                    <strong className={cn(orderStatusItem?.className, 'bg-transparent lg:text-base text-sm')}>{order.total.toLocaleString()}đ</strong>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">
                      {order.coupon ? (order.coupon as any)?.code : order.discount ? `${order.discount}%` : '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <BadgeStatus
                      onClick={() => handleToggleStatus(order.code, order.status)}
                      className={orderStatusItem?.className}
                    >
                      {orderStatusItem?.title || order.status}
                    </BadgeStatus>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-3">
                      {order.status !== EOrderStatus.COMPLETED && (
                        <button
                          type="button"
                          title="Duyệt đơn hàng"
                          onClick={() => handleUpdateStatus(order.code, EOrderStatus.COMPLETED)}
                          className={cn(commonClassNames.action, 'hover:text-green-500')}
                        >
                          <IconCheck className="size-5" />
                        </button>
                      )}
                      {order.status !== EOrderStatus.CANCELED && (
                        <button
                          type="button"
                          title="Từ chối đơn hàng"
                          onClick={() => handleUpdateStatus(order.code, EOrderStatus.CANCELED)}
                          className={cn(commonClassNames.action, 'hover:text-orange-500')}
                        >
                          <IconCancel className="size-5" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Xoá đơn hàng"
                        onClick={() => handleDeleteOrder(order.code)}
                        className={cn(commonClassNames.action, 'hover:text-red-500')}
                      >
                        <IconDelete className="size-5" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
      </Table>

      <div className="flex justify-end gap-3 mt-5">
        <button
          className={commonClassNames.paginationButton}
          onClick={() => handleChangePage('prev')}
        >
          <IconArrowLeft className="size-4" />
        </button>
        <button
          className={commonClassNames.paginationButton}
          onClick={() => handleChangePage('next')}
        >
          <IconArrowRight className="size-4" />
        </button>
      </div>
    </>
  );
};

export default OrderManage;

