import CommentSection from '@/components/comment/CommentSection';
import { createComment } from '@/lib/actions/comment.actions';
import { TCommentItem } from '@/types';
import { ECommentStatus } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';

const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

jest.mock('@/lib/actions/comment.actions', () => ({
  createComment: jest.fn(),
}));

jest.mock('react-toastify', () => ({
  toast: {
    error: jest.fn(),
    warning: jest.fn(),
    success: jest.fn(),
  },
}));

const mockComments: TCommentItem[] = [
  {
    _id: 'c1',
    content: 'Bài học rất hay!',
    lesson: 'lesson-1',
    user: { _id: 'u1', name: 'Nguyễn Văn A' },
    parentId: null,
    level: 0,
    status: ECommentStatus.APPROVED,
    created_at: new Date().toISOString(),
  },
  {
    _id: 'c2',
    content: 'Cảm ơn bạn đã chia sẻ!',
    lesson: 'lesson-1',
    user: { _id: 'u2', name: 'Trần Thị B' },
    parentId: 'c1',
    level: 1,
    status: ECommentStatus.APPROVED,
    created_at: new Date().toISOString(),
  },
];

describe('CommentSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nested comments and allows toggling replies', () => {
    render(
      <CommentSection
        lessonId="lesson-1"
        userId="u1"
        comments={mockComments}
        path="/course/lesson?slug=bai-1"
      />
    );

    expect(screen.getByText('Bình luận (2)')).toBeInTheDocument();
    expect(screen.getByText('Bài học rất hay!')).toBeInTheDocument();
    expect(screen.getByText('Cảm ơn bạn đã chia sẻ!')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ẩn 1 phản hồi' }));
    expect(screen.queryByText('Cảm ơn bạn đã chia sẻ!')).not.toBeInTheDocument();
  });

  it('submits a new top-level comment and a nested reply', async () => {
    (createComment as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Đã thêm bình luận',
    });

    render(
      <CommentSection
        lessonId="lesson-1"
        userId="u1"
        comments={mockComments}
        path="/course/lesson?slug=bai-1"
      />
    );

    // Top-level comment
    fireEvent.change(screen.getByPlaceholderText('Nhập bình luận của bạn...'), {
      target: { value: 'Cho mình hỏi phần hook này ạ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi bình luận' }));

    await waitFor(() => {
      expect(createComment).toHaveBeenCalledWith({
        content: 'Cho mình hỏi phần hook này ạ',
        lesson: 'lesson-1',
        user: 'u1',
        parentId: null,
        level: 0,
        path: '/course/lesson?slug=bai-1',
      });
    });

    // Nested reply on c1
    const replyButtons = screen.getAllByRole('button', { name: 'Trả lời' });
    fireEvent.click(replyButtons[0]);

    const replyBox = screen.getByPlaceholderText('Trả lời Nguyễn Văn A...');
    fireEvent.change(replyBox, { target: { value: 'Trả lời chi tiết nè' } });
    const submitReplyBtn = screen
      .getAllByRole('button', { name: 'Trả lời' })
      .find((btn) => btn.getAttribute('type') === 'submit');
    expect(submitReplyBtn).toBeDefined();
    fireEvent.click(submitReplyBtn!);

    await waitFor(() => {
      expect(createComment).toHaveBeenLastCalledWith({
        content: 'Trả lời chi tiết nè',
        lesson: 'lesson-1',
        user: 'u1',
        parentId: 'c1',
        level: 1,
        path: '/course/lesson?slug=bai-1',
      });
    });
  });
});
