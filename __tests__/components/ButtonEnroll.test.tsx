import ButtonEnroll from '@/app/(dashboard)/course/[slug]/ButtonEnroll';
import { IUser } from '@/app/database/user.model';
import { createOrder } from '@/lib/actions/order.actions';
import { EOrderStatus } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('@/lib/actions/order.actions', () => ({
  createOrder: jest.fn(),
}));

jest.mock('react-toastify', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

describe('ButtonEnroll', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('prompts login when user is not authenticated', async () => {
    render(<ButtonEnroll user={null} courseId="course-1" amount={500000} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mua khoá học' }));
    expect(toast.error).toHaveBeenCalledWith('Vui lòng đăng nhập để mua khoá học này!');
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('creates order and redirects to order detail page', async () => {
    (createOrder as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Mua thành công',
      order: { code: 'DH-123456' },
    });

    const user = { _id: 'user-1', username: 'hocvien' } as unknown as IUser;
    render(
      <ButtonEnroll
        user={user}
        courseId="course-1"
        amount={400000}
        coupon="coupon-1"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mua khoá học' }));

    await waitFor(() => {
      expect(createOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          user: 'user-1',
          course: 'course-1',
          total: 400000,
          amount: 400000,
          coupon: 'coupon-1',
          status: EOrderStatus.PENDING,
        })
      );
    });

    expect(mockPush).toHaveBeenCalledWith('/order/DH-123456');
  });
});
