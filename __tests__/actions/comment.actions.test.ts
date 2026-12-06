import { createComment, deleteComment } from '@/lib/actions/comment.actions';
import Comment from '@/app/database/comment.model';

jest.mock('@/lib/mongoose', () => ({
  connectMongo: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/app/database/lesson.model', () => ({}));
jest.mock('@/app/database/user.model', () => ({}));

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}));

jest.mock('@/app/database/comment.model', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findById: jest.fn(),
    deleteMany: jest.fn(),
  },
}));

describe('comment.actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a comment and populates user', async () => {
    (Comment.create as jest.Mock).mockResolvedValue({ _id: 'cm-1' });
    (Comment.findById as jest.Mock).mockReturnValue({
      populate: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue({
          _id: 'cm-1',
          content: 'Hỏi bài 1',
          user: { _id: 'u1', name: 'A' },
        }),
      }),
    });

    const res = await createComment({
      content: 'Hỏi bài 1',
      lesson: 'l1',
      user: 'u1',
      path: '/course/lesson?slug=bai-1',
    });

    expect(res.success).toBe(true);
    expect(res.comment?._id).toBe('cm-1');
  });

  it('deletes a comment along with its child replies', async () => {
    (Comment.findById as jest.Mock).mockResolvedValue({ _id: 'cm-1' });
    (Comment.deleteMany as jest.Mock).mockResolvedValue({ deletedCount: 2 });

    const res = await deleteComment({ id: 'cm-1', path: '/manage/comment' });

    expect(res.success).toBe(true);
    expect(Comment.deleteMany).toHaveBeenCalledWith({
      $or: [{ _id: 'cm-1' }, { parentId: 'cm-1' }],
    });
  });
});
