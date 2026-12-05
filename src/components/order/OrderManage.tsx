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
import Heading from '@/components/common/Heading';
import BadgeStatus from '@/components/common/BadgeStatus';
import { commonClassNames, orderStatus } from '@/constants';
import { cn } from 'cn';
import { IconCancel, IconCheck } from '@/components/icon';
import { updateOrderStatus } from '@/lib/actions/order.actions';
import { EOrderStatus } from '@/types/enums';
import useQueryString from '@/hooks/useQueryString';
import { Pagination, StatusFilter, TableSearch } from '@/components/common';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

interface OrderManageProps {

  code: string;
  status: EOrderStatus;
  total: number;
  discount: number;
  amount: number;
  coupon: {
    code: string
  };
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

const OrderManage = ({
  orders,
  total = 0,
}: {
  orders: OrderManageProps[];
  total?: number;
}) => {
  const { pathname } = useQueryString();

  const handleUpdateStatus = async (code: string, status: EOrderStatus) => {
    try {
      if (status === EOrderStatus.CANCELED) {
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
            const res = await updateOrderStatus({
              code,
              status,
              path: pathname,
            })
            if (!res.success) return toast.warning(res.message);
            toast.success(res.message);
          }
        });
      }
      if (status === EOrderStatus.COMPLETED) {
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
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading className="mb-10">Quản lý đơn hàng</Heading>
        <div className="flex gap-3">
          <div className="w-full lg:w-[400px]">
            <TableSearch placeholder="Tìm kiếm đơn hàng..." />
          </div>
          <StatusFilter options={orderStatus} />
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
                      {order.coupon ? (order.coupon)?.code : order.discount ? `${order.discount}%` : '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <BadgeStatus

                      className={orderStatusItem?.className}
                    >
                      {orderStatusItem?.title || order.status}
                    </BadgeStatus>
                  </TableCell>
                  <TableCell>

                    <div className="flex gap-3">
                      {order.status === EOrderStatus.PENDING ? (
                        <button
                          type="button"
                          title="Duyệt đơn hàng"
                          onClick={() => handleUpdateStatus(order.code, EOrderStatus.COMPLETED)}
                          className={cn(commonClassNames.action, 'hover:text-green-500')}
                        >
                          <IconCheck className="size-5" />
                        </button>
                      ) : null}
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

                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
      </Table>

      <Pagination total={total} />
    </>
  );
};

export default OrderManage;


