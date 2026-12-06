import { createRating } from '@/lib/actions/rating.actions';
import Rating from '@/app/database/rating.model';

jest.mock('mongoose', () => ({
  isValidObjectId: jest.fn((val: string) => /^[a-f\d]{24}$/i.test(val)),
}));

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}));

jest.mock('@/lib/mongoose', () => ({
  connectMongo: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/app/database/course.model', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
  },
}));
jest.mock('@/app/database/user.model', () => ({}));

jest.mock('@/app/database/rating.model', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

const VALID_COURSE_ID = '507f1f77bcf86cd799439011';

describe('rating.actions - createRating', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('prevents duplicate rating for the same user and course', async () => {
    (Rating.findOne as jest.Mock).mockResolvedValue({ _id: 'r-existing' });

    const res = await createRating({
      user: 'u1',
      course: VALID_COURSE_ID,
      rate: 5,
      content: 'Rất tốt',
    });

    expect(res.success).toBe(false);
    expect(res.message).toBe('Bạn đã đánh giá khóa học này rồi');
    expect(Rating.create).not.toHaveBeenCalled();
  });

  it('creates rating when valid and not duplicated', async () => {
    (Rating.findOne as jest.Mock).mockResolvedValue(null);
    (Rating.create as jest.Mock).mockResolvedValue({ _id: 'r-new' });

    const res = await createRating({
      user: 'u1',
      course: VALID_COURSE_ID,
      rate: 5,
      content: '  Khóa học hay  ',
    });

    expect(res.success).toBe(true);
    expect(Rating.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user: 'u1',
        course: VALID_COURSE_ID,
        rate: 5,
        content: 'Khóa học hay',
      })
    );
  });
});
