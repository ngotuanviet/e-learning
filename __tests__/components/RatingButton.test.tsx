import RatingButton from '@/components/lesson/RatingButton';
import { createRating } from '@/lib/actions/rating.actions';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';

jest.mock('@/lib/actions/rating.actions', () => ({
  createRating: jest.fn(),
}));

jest.mock('react-toastify', () => ({
  toast: {
    error: jest.fn(),
    warning: jest.fn(),
    success: jest.fn(),
  },
}));

describe('RatingButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('opens rating modal, selects stars, and submits rating', async () => {
    (createRating as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Gửi đánh giá thành công!',
    });

    render(<RatingButton courseId="course-1" userId="user-1" />);

    fireEvent.click(screen.getByRole('button', { name: /Đánh giá khóa học/i }));
    expect(screen.getByText('Rất tốt (5/5)')).toBeInTheDocument();

    // Click 4th star ("Tốt")
    fireEvent.click(screen.getByTitle('Tốt'));
    expect(screen.getByText('Tốt (4/5)')).toBeInTheDocument();

    fireEvent.change(
      screen.getByPlaceholderText('Nhập cảm nhận của bạn về khóa học này...'),
      { target: { value: 'Khóa học rất chi tiết và dễ hiểu!' } }
    );

    fireEvent.click(screen.getByRole('button', { name: 'Gửi đánh giá' }));

    await waitFor(() => {
      expect(createRating).toHaveBeenCalledWith({
        course: 'course-1',
        user: 'user-1',
        rate: 4,
        content: 'Khóa học rất chi tiết và dễ hiểu!',
      });
    });

    expect(toast.success).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Đã đánh giá/i })).toBeInTheDocument();
  });

  it('shows already rated message when initialHasRated is true', () => {
    render(
      <RatingButton courseId="course-1" userId="user-1" initialHasRated />
    );

    fireEvent.click(screen.getByRole('button', { name: /Đã đánh giá/i }));
    expect(
      screen.getByText(/Bạn đã gửi đánh giá cho khóa học này/i)
    ).toBeInTheDocument();
  });
});
