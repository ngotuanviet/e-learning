import { GetObjectCommand } from '@aws-sdk/client-s3';
import { r2 } from '@/lib/r2';

const contentTypes: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const { key: segments } = await params;
  const key = segments.join('/');
  const match = /^courses\/[a-z0-9-]+\/assets\/([a-z0-9][a-z0-9_-]*\.(jpg|jpeg|png|webp|gif|pdf))$/.exec(key);

  if (!match || key.length > 1024) {
    return new Response('Not found', { status: 404 });
  }

  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) {
    return new Response('Asset storage unavailable', { status: 503 });
  }

  const [, filename, extension] = match;
  const range = request.headers.get('range');

  try {
    const object = await r2.send(new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ...(range ? { Range: range } : {}),
    }));

    if (!object.Body) {
      return new Response('Not found', { status: 404 });
    }

    const headers = new Headers({
      'Content-Type': contentTypes[extension],
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes',
    });

    if (object.ContentLength !== undefined) {
      headers.set('Content-Length', String(object.ContentLength));
    }
    if (object.ContentRange) headers.set('Content-Range', object.ContentRange);
    if (object.ETag) headers.set('ETag', object.ETag);
    if (extension === 'pdf') {
      headers.set('Content-Disposition', `attachment; filename="${filename}"`);
    }

    return new Response(object.Body.transformToWebStream(), {
      status: object.ContentRange ? 206 : 200,
      headers,
    });
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } })
      .$metadata?.httpStatusCode;

    if (status === 404) return new Response('Not found', { status: 404 });
    if (status === 416) {
      return new Response('Range not satisfiable', { status: 416 });
    }
    return new Response('Unable to load asset', { status: 502 });
  }
}
