import CouponForm from '@/app/(dashboard)/course/[slug]/CouponForm';
import { getCouponValidateByCode } from '@/lib/actions/coupon.actions';
import { ECouponType } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';

jest.mock('@/lib/actions/coupon.actions', () => ({
  getCouponValidateByCode: jest.fn(),
}));

jest.mock('react-toastify', () => ({
  toast: {
    warning: jest.fn(),
    error: jest.fn(),
    success: jest.fn(),
    info: jest.fn(),
  },
}));

describe('CouponForm', () => {
  const mockSetPrice = jest.fn();
  const mockSetCouponId = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('applies percentage coupon and allows removing it', async () => {
    (getCouponValidateByCode as jest.Mock).mockResolvedValue({
      success: true,
      coupon: {
        _id: 'coupon-1',
        code: 'SALE20',
        type: ECouponType.PERCENT,
        value: 20,
      },
    });

    render(
      <CouponForm
        courseId="course-1"
        originalPrice={1000000}
        setPrice={mockSetPrice}
        setCouponId={mockSetCouponId}
      />
    );

    const input = screen.getByPlaceholderText('Nhập mã giảm giá...');
    fireEvent.change(input, { target: { value: 'sale20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));

    await waitFor(() => {
      expect(getCouponValidateByCode).toHaveBeenCalledWith('SALE20', 'course-1');
    });

    expect(mockSetPrice).toHaveBeenCalledWith(800000);
    expect(mockSetCouponId).toHaveBeenCalledWith('coupon-1');
    expect(toast.success).toHaveBeenCalled();

    // Remove coupon
    fireEvent.click(screen.getByRole('button', { name: /Hủy/i }));
    expect(mockSetPrice).toHaveBeenLastCalledWith(1000000);
    expect(mockSetCouponId).toHaveBeenLastCalledWith('');
  });

  it('shows error toast when coupon is invalid', async () => {
    (getCouponValidateByCode as jest.Mock).mockResolvedValue({
      success: false,
      message: 'Mã giảm giá đã hết hạn sử dụng',
    });

    render(
      <CouponForm
        courseId="course-1"
        originalPrice={500000}
        setPrice={mockSetPrice}
        setCouponId={mockSetCouponId}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('Nhập mã giảm giá...'), {
      target: { value: 'EXPIRED' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Mã giảm giá đã hết hạn sử dụng');
    });
    expect(mockSetPrice).not.toHaveBeenCalled();
  });
});
