import OrderManage from '@/components/order/OrderManage';
import { updateOrderStatus } from '@/lib/actions/order.actions';
import { EOrderStatus } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';

jest.mock('@/hooks/useQueryString', () => ({
  __esModule: true,
  default: () => ({
    pathname: '/manage/order',
    currentPage: 1,
    searchParams: new URLSearchParams(),
    handleSearchData: jest.fn(),
    handleSelectFilter: jest.fn(),
    handleChangePage: jest.fn(),
  }),
}));

jest.mock('@/lib/actions/order.actions', () => ({
  updateOrderStatus: jest.fn(),
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), warning: jest.fn() },
}));

const mockOrders = [
  {
    code: 'DH-999111',
    status: EOrderStatus.PENDING,
    total: 500000,
    discount: 0,
    amount: 500000,
    coupon: { code: '' },
    couponId: '',
    couponName: '',
    course: { title: 'Khóa học TypeScript' },
    user: { name: 'Học viên C', email: 'c@test.com' },
  },
];

describe('OrderManage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders pending order and approves it', async () => {
    (updateOrderStatus as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
    });

    render(<OrderManage orders={mockOrders} total={1} />);

    expect(screen.getByText('DH-999111')).toBeInTheDocument();
    expect(screen.getByText('Khóa học TypeScript')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Duyệt đơn hàng'));
    await waitFor(() => {
      expect(updateOrderStatus).toHaveBeenCalledWith({
        code: 'DH-999111',
        status: EOrderStatus.COMPLETED,
        path: '/manage/order',
      });
    });
    expect(toast.success).toHaveBeenCalled();
  });
});
