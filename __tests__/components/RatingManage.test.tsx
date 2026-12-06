import RatingManage from '@/components/rating/RatingManage';
import { deleteRating, updateRating } from '@/lib/actions/rating.actions';
import { TRatingItem } from '@/types';
import { ERatingStatus } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

jest.mock('@/hooks/useQueryString', () => ({
  __esModule: true,
  default: () => ({
    currentPage: 1,
    searchParams: new URLSearchParams(),
    handleSearchData: jest.fn(),
    handleSelectFilter: jest.fn(),
    handleChangePage: jest.fn(),
  }),
}));

jest.mock('@/lib/actions/rating.actions', () => ({
  updateRating: jest.fn(),
  deleteRating: jest.fn(),
}));

jest.mock('sweetalert2', () => ({
  __esModule: true,
  default: { fire: jest.fn() },
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() },
}));

const mockRatings: TRatingItem[] = [
  {
    _id: 'r1',
    rate: 5,
    content: 'Tuyệt vời!',
    status: ERatingStatus.UNACTIVE,
    created_at: new Date().toISOString(),
    user: { _id: 'u1', name: 'Học viên A', email: 'a@test.com' },
    course: { _id: 'c1', title: 'Next.js Pro', slug: 'nextjs-pro' },
  },
];

describe('RatingManage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('toggles rating status and deletes rating on confirmation', async () => {
    (updateRating as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Duyệt đánh giá thành công',
    });
    (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: true });
    (deleteRating as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Xoá đánh giá thành công',
    });

    render(<RatingManage ratings={mockRatings} total={1} />);

    expect(screen.getByText('Next.js Pro')).toBeInTheDocument();
    expect(screen.getByText('Tuyệt vời!')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Duyệt đánh giá'));
    await waitFor(() => {
      expect(updateRating).toHaveBeenCalledWith({
        id: 'r1',
        status: ERatingStatus.ACTIVE,
        path: '/manage/rating',
      });
    });
    expect(toast.success).toHaveBeenCalledWith('Duyệt đánh giá thành công');

    fireEvent.click(screen.getByTitle('Xoá đánh giá'));
    await waitFor(() => {
      expect(deleteRating).toHaveBeenCalledWith({
        id: 'r1',
        path: '/manage/rating',
      });
    });
  });
});
