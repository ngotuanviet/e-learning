'use client';

import { BadgeStatus, Heading } from '@/components/common';
import { IconCheckCircle } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { orderStatus } from '@/constants';
import { getOrderStatusByCode } from '@/lib/actions/order.actions';
import { EOrderStatus } from '@/types/enums';
import { cn } from 'cn';
import { Copy, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

interface OrderPaymentProps {
  code: string;
  total: number;
  initialStatus: EOrderStatus;
  courseTitle: string;
  courseSlug?: string;
}

const OrderPayment = ({
  code,
  total,
  initialStatus,
  courseTitle,
  courseSlug,
}: OrderPaymentProps) => {
  const [status, setStatus] = useState<EOrderStatus>(initialStatus);
  const [isChecking, setIsChecking] = useState(false);

  const bankCode = process.env.NEXT_PUBLIC_SEPAY_BANK_CODE || '';
  const accountNumber = process.env.NEXT_PUBLIC_SEPAY_ACCOUNT_NUMBER || '';
  const accountName = process.env.NEXT_PUBLIC_SEPAY_ACCOUNT_NAME || '';
  const hasBankConfig = Boolean(bankCode && accountNumber);

  const qrUrl = hasBankConfig
    ? `https://qr.sepay.vn/img?acc=${encodeURIComponent(
        accountNumber
      )}&bank=${encodeURIComponent(bankCode)}&amount=${total}&des=${encodeURIComponent(
        code
      )}`
    : '';

  const checkStatus = useCallback(
    async (manual = false) => {
      if (manual) setIsChecking(true);
      try {
        const res = await getOrderStatusByCode(code);
        if (res.success && res.status) {
          setStatus(res.status);
          if (res.status === EOrderStatus.COMPLETED) {
            toast.success('Thanh toán thành công! Khóa học đã được mở khóa.');
          } else if (manual) {
            toast.info('Đơn hàng đang chờ xác nhận thanh toán...');
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (manual) setIsChecking(false);
      }
    },
    [code]
  );

  useEffect(() => {
    if (status !== EOrderStatus.PENDING) return;

    const interval = setInterval(() => {
      checkStatus(false);
    }, 4000);

    return () => clearInterval(interval);
  }, [status, checkStatus]);

  const handleCopy = (value: string, label: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    toast.success(`Đã sao chép ${label}`);
  };

  const statusItem = orderStatus.find((item) => item.value === status);

  if (status === EOrderStatus.COMPLETED) {
    return (
      <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-white dark:bg-grayDarker border borderDarkMode text-center flex flex-col items-center gap-4">
        <div className="size-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center">
          <IconCheckCircle className="size-10" />
        </div>
        <Heading className="mb-0">Thanh toán thành công!</Heading>
        <p className="text-sm text-slate-500 dark:text-slate-300">
          Đơn hàng <strong className="text-primary">{code}</strong> cho khóa học{' '}
          <strong>{courseTitle}</strong> ({total.toLocaleString()}đ) đã được xác nhận.
        </p>
        <div className="flex flex-wrap gap-3 mt-2">
          <Link href="/study">
            <Button className="h-11 px-6 bg-primary text-white hover:bg-primary/90 cursor-pointer">
              Vào khu vực học tập
            </Button>
          </Link>
          {courseSlug && (
            <Link href={`/course/${courseSlug}`}>
              <Button variant="outline" className="h-11 px-6 cursor-pointer">
                Xem lại khóa học
              </Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Heading className="mb-1">Thanh toán đơn hàng #{code}</Heading>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Khóa học: <strong className="text-foreground">{courseTitle}</strong>
          </p>
        </div>
        <BadgeStatus className={statusItem?.className}>
          {statusItem?.title || status}
        </BadgeStatus>
      </div>

      {status === EOrderStatus.CANCELED ? (
        <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
          Đơn hàng này đã bị hủy. Vui lòng tạo đơn hàng mới nếu bạn muốn tiếp tục mua khóa học.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-grayDarker border borderDarkMode flex flex-col items-center justify-center gap-4">
            <h3 className="font-bold text-base">Quét mã QR để thanh toán</h3>
            {hasBankConfig ? (
              <>
                <div className="p-3 bg-white rounded-xl border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrUrl}
                    alt={`QR thanh toán đơn hàng ${code}`}
                    className="size-64 object-contain"
                  />
                </div>
                <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                  Mở ứng dụng ngân hàng và quét mã QR. Hệ thống sẽ tự động xác nhận sau vài giây.
                </p>
              </>
            ) : (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500 text-center">
                Chưa cấu hình <code>NEXT_PUBLIC_SEPAY_BANK_CODE</code> và{' '}
                <code>NEXT_PUBLIC_SEPAY_ACCOUNT_NUMBER</code> trong <code>.env.local</code> để hiển thị mã QR VietQR.
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-grayDarker border borderDarkMode flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <h3 className="font-bold text-base">Thông tin chuyển khoản thủ công</h3>

              <div className="flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between p-3 rounded-lg bgDarkMode border borderDarkMode">
                  <span className="text-slate-400">Ngân hàng</span>
                  <span className="font-semibold">{bankCode || 'Chưa cấu hình'}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bgDarkMode border borderDarkMode">
                  <span className="text-slate-400">Số tài khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{accountNumber || 'Chưa cấu hình'}</span>
                    {accountNumber && (
                      <button
                        type="button"
                        onClick={() => handleCopy(accountNumber, 'số tài khoản')}
                        className="text-primary hover:opacity-80 cursor-pointer"
                        title="Sao chép"
                      >
                        <Copy className="size-4" />
                      </button>
                    )}
                  </div>
                </div>

                {accountName && (
                  <div className="flex items-center justify-between p-3 rounded-lg bgDarkMode border borderDarkMode">
                    <span className="text-slate-400">Chủ tài khoản</span>
                    <span className="font-semibold uppercase">{accountName}</span>
                  </div>
                )}

                <div className="flex items-center justify-between p-3 rounded-lg bgDarkMode border borderDarkMode">
                  <span className="text-slate-400">Số tiền</span>
                  <div className="flex items-center gap-2">
                    <strong className="text-red-400 text-base">
                      {total.toLocaleString()}đ
                    </strong>
                    <button
                      type="button"
                      onClick={() => handleCopy(String(total), 'số tiền')}
                      className="text-primary hover:opacity-80 cursor-pointer"
                      title="Sao chép"
                    >
                      <Copy className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <span className="text-slate-500 dark:text-slate-300">Nội dung CK</span>
                  <div className="flex items-center gap-2">
                    <strong className="text-primary text-base">{code}</strong>
                    <button
                      type="button"
                      onClick={() => handleCopy(code, 'nội dung chuyển khoản')}
                      className="text-primary hover:opacity-80 cursor-pointer"
                      title="Sao chép"
                    >
                      <Copy className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => checkStatus(true)}
              disabled={isChecking}
              className="w-full h-11 bg-primary text-white hover:bg-primary/90 cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className={cn('size-4', isChecking && 'animate-spin')} />
              <span>
                {isChecking ? 'Đang kiểm tra...' : 'Tôi đã thanh toán / Kiểm tra lại'}
              </span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderPayment;
