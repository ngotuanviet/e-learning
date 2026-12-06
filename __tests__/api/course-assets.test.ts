/** @jest-environment node */

import { GET } from '@/app/api/course-assets/[...key]/route';
import { r2 } from '@/lib/r2';

jest.mock('@/lib/r2', () => ({
  r2: { send: jest.fn() },
}));

const key = ['courses', 'business-analyst-ba-for-practitioners', 'assets', 'cover-123.jpg'];
const context = (parts = key) => ({ params: Promise.resolve({ key: parts }) });
const send = r2.send as jest.Mock;

describe('course assets stored in R2', () => {
  const originalBucket = process.env.R2_BUCKET_NAME;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.R2_BUCKET_NAME = 'test-bucket';
  });

  afterAll(() => {
    if (originalBucket === undefined) delete process.env.R2_BUCKET_NAME;
    else process.env.R2_BUCKET_NAME = originalBucket;
  });

  function object(body = 'image bytes', extra = {}) {
    return {
      Body: { transformToWebStream: () => new Blob([body]).stream() },
      ContentLength: Buffer.byteLength(body),
      ETag: '"test-etag"',
      ...extra,
    };
  }

  it.each([
    ['courses', 'course', 'lessons', 'video.mp4'],
    ['courses', 'course', 'assets', '..', 'private.pdf'],
    ['courses', 'course', 'assets', 'script.svg'],
  ])('refuses paths outside supported course assets: %j', async (...parts) => {
    const response = await GET(new Request('http://localhost/api/course-assets'), context(parts));

    expect(response.status).toBe(404);
    expect(send).not.toHaveBeenCalled();
  });

  it('streams an image from the configured bucket', async () => {
    send.mockResolvedValue(object());

    const response = await GET(new Request('http://localhost/api/course-assets'), context());

    expect(send.mock.calls[0][0].input).toEqual({ Bucket: 'test-bucket', Key: key.join('/') });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('etag')).toBe('"test-etag"');
    expect(await response.text()).toBe('image bytes');
  });

  it('supports partial PDF downloads without exposing signed URLs', async () => {
    send.mockResolvedValue(object('%PDF', { ContentRange: 'bytes 0-3/100' }));

    const response = await GET(
      new Request('http://localhost/api/course-assets', { headers: { Range: 'bytes=0-3' } }),
      context(['courses', 'course', 'assets', 'fdd-123.pdf']),
    );

    expect(send.mock.calls[0][0].input.Range).toBe('bytes=0-3');
    expect(response.status).toBe(206);
    expect(response.headers.get('content-range')).toBe('bytes 0-3/100');
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(response.headers.get('content-disposition')).toContain('fdd-123.pdf');
    expect(response.headers.has('location')).toBe(false);
    expect(await response.text()).toBe('%PDF');
  });

  it.each([404, 416, 403])('handles storage HTTP %i without exposing error details', async (status) => {
    send.mockRejectedValue({ $metadata: { httpStatusCode: status }, message: 'private storage details' });

    const response = await GET(new Request('http://localhost/api/course-assets'), context());

    expect(response.status).toBe(status === 403 ? 502 : status);
    expect(await response.text()).not.toContain('private storage details');
  });

  it('does not query storage when the bucket is unconfigured', async () => {
    delete process.env.R2_BUCKET_NAME;

    const response = await GET(new Request('http://localhost/api/course-assets'), context());

    expect(response.status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });
});
