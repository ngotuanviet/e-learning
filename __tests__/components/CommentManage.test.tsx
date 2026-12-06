import CommentManage from '@/components/comment/CommentManage';
import { deleteComment, updateCommentStatus } from '@/lib/actions/comment.actions';
import { TCommentItem } from '@/types';
import { ECommentStatus } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

jest.mock('@/lib/actions/comment.actions', () => ({
  updateCommentStatus: jest.fn(),
  deleteComment: jest.fn(),
}));

jest.mock('sweetalert2', () => ({
  __esModule: true,
  default: { fire: jest.fn() },
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() },
}));

const mockComments: TCommentItem[] = [
  {
    _id: 'cm1',
    content: 'Nội dung bình luận mẫu',
    lesson: { _id: 'l1', title: 'Bài 1', slug: 'bai-1' },
    user: { _id: 'u1', name: 'Học viên B', email: 'b@test.com' },
    parentId: null,
    level: 0,
    status: ECommentStatus.PENDING,
    created_at: new Date().toISOString(),
  },
];

describe('CommentManage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('approves, rejects, and deletes a comment', async () => {
    (updateCommentStatus as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Cập nhật trạng thái bình luận thành công',
    });
    (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: true });
    (deleteComment as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Xoá bình luận thành công',
    });

    render(<CommentManage comments={mockComments} total={1} />);

    expect(screen.getByText('Bài 1')).toBeInTheDocument();
    expect(screen.getByText('Nội dung bình luận mẫu')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Duyệt bình luận'));
    await waitFor(() => {
      expect(updateCommentStatus).toHaveBeenCalledWith({
        id: 'cm1',
        status: ECommentStatus.APPROVED,
        path: '/manage/comment',
      });
    });

    fireEvent.click(screen.getByTitle('Xoá bình luận'));
    await waitFor(() => {
      expect(deleteComment).toHaveBeenCalledWith({
        id: 'cm1',
        path: '/manage/comment',
      });
    });
  });
});
