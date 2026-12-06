import { getCouponValidateByCode } from '@/lib/actions/coupon.actions';
import Coupon from '@/app/database/coupon.model';

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}));

jest.mock('@/lib/mongoose', () => ({
  connectMongo: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/app/database/course.model', () => ({}));

jest.mock('@/app/database/coupon.model', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
  },
}));

function mockCouponQuery(result: unknown) {
  (Coupon.findOne as jest.Mock).mockReturnValue({
    populate: jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue(result),
    }),
  });
}

describe('coupon.actions - getCouponValidateByCode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects empty code', async () => {
    const res = await getCouponValidateByCode('', 'course-1');
    expect(res.success).toBe(false);
    expect(res.message).toBe('Vui lòng nhập mã giảm giá');
  });

  it('rejects non-existent coupon', async () => {
    mockCouponQuery(null);
    const res = await getCouponValidateByCode('UNKNOWN', 'course-1');
    expect(res.success).toBe(false);
    expect(res.message).toBe('Mã giảm giá không tồn tại');
  });

  it('rejects inactive coupon', async () => {
    mockCouponQuery({ _id: 'cp-1', code: 'OFF10', active: false, courses: [] });
    const res = await getCouponValidateByCode('OFF10', 'course-1');
    expect(res.success).toBe(false);
    expect(res.message).toBe('Mã giảm giá không còn hoạt động');
  });

  it('rejects coupon when usage limit is reached', async () => {
    mockCouponQuery({
      _id: 'cp-1',
      code: 'OFF10',
      active: true,
      limit: 5,
      used: 5,
      courses: [],
    });
    const res = await getCouponValidateByCode('OFF10', 'course-1');
    expect(res.success).toBe(false);
    expect(res.message).toBe('Mã giảm giá đã hết lượt sử dụng');
  });

  it('rejects coupon not applicable to course', async () => {
    mockCouponQuery({
      _id: 'cp-1',
      code: 'OFF10',
      active: true,
      courses: [{ _id: 'course-2' }],
    });
    const res = await getCouponValidateByCode('OFF10', 'course-1');
    expect(res.success).toBe(false);
    expect(res.message).toBe('Mã giảm giá không áp dụng cho khóa học này');
  });

  it('accepts valid coupon for matching course', async () => {
    const validCoupon = {
      _id: 'cp-1',
      code: 'OFF20',
      active: true,
      limit: 10,
      used: 2,
      courses: [{ _id: 'course-1' }],
    };
    mockCouponQuery(validCoupon);
    const res = await getCouponValidateByCode('OFF20', 'course-1');
    expect(res.success).toBe(true);
    expect(res.coupon?._id).toBe('cp-1');
  });
});
