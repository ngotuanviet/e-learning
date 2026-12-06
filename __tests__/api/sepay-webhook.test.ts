import { POST } from '@/app/api/webhook/sepay/route';
import Coupon from '@/app/database/coupon.model';
import Order from '@/app/database/order.model';
import User from '@/app/database/user.model';
import { EOrderStatus } from '@/types/enums';

jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    }),
  },
}));

jest.mock('@/lib/mongoose', () => ({
  connectMongo: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/app/database/order.model', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
  },
}));

jest.mock('@/app/database/user.model', () => ({
  __esModule: true,
  default: {
    findByIdAndUpdate: jest.fn(),
  },
}));

jest.mock('@/app/database/coupon.model', () => ({
  __esModule: true,
  default: {
    findByIdAndUpdate: jest.fn(),
  },
}));

function makeRequest(body: unknown, authHeader?: string) {
  return {
    headers: {
      get: (key: string) =>
        key.toLowerCase() === 'authorization' ? authHeader || null : null,
    },
    json: async () => body,
  } as unknown as Request;
}

describe('POST /api/webhook/sepay', () => {
  const originalKey = process.env.SEPAY_API_KEY;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.SEPAY_API_KEY = 'secret-sepay-key';
  });

  afterAll(() => {
    process.env.SEPAY_API_KEY = originalKey;
  });

  it('returns 401 when API key is invalid', async () => {
    const res = await POST(
      makeRequest({ transferType: 'in', content: 'DH-123456', transferAmount: 500000 }, 'Apikey wrong')
    );
    expect(res.status).toBe(401);
  });

  it('ignores outgoing transfers', async () => {
    const res = await POST(
      makeRequest({ transferType: 'out', content: 'DH-123456', transferAmount: 500000 }, 'Apikey secret-sepay-key')
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.message).toBe('Ignored outgoing transfer');
  });

  it('returns 400 when transfer amount is insufficient', async () => {
    (Order.findOne as jest.Mock).mockResolvedValue({
      _id: 'ord-1',
      code: 'DH-123456',
      total: 500000,
      status: EOrderStatus.PENDING,
    });

    const res = await POST(
      makeRequest({ transferType: 'in', content: 'Thanh toan DH-123456', transferAmount: 100000 }, 'Apikey secret-sepay-key')
    );
    expect(res.status).toBe(400);
  });

  it('confirms order, enrolls user, and increments coupon usage on valid payment', async () => {
    const orderDoc = {
      _id: 'ord-1',
      code: 'DH-123456',
      total: 400000,
      user: 'user-1',
      course: 'course-1',
      coupon: 'coupon-1',
      status: EOrderStatus.PENDING,
    };
    (Order.findOne as jest.Mock).mockResolvedValue(orderDoc);
    (Order.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...orderDoc,
      status: EOrderStatus.COMPLETED,
    });

    const res = await POST(
      makeRequest(
        {
          transferType: 'in',
          content: 'Chuyen khoan DH123456',
          transferAmount: 400000,
        },
        'Apikey secret-sepay-key'
      )
    );

    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user-1', {
      $addToSet: { courses: 'course-1' },
    });
    expect(Coupon.findByIdAndUpdate).toHaveBeenCalledWith('coupon-1', {
      $inc: { used: 1 },
    });
  });
});
