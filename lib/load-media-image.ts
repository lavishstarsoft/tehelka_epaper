import { GetObjectCommand } from '@aws-sdk/client-s3';
import R2 from '@/lib/r2';

/** Extract R2 object key from /api/media/... paths (optional absolute URL or query string). */
export function getR2KeyFromMediaPath(sourceUrl: string): string | null {
  const withoutQuery = sourceUrl.split('?')[0].split('#')[0];
  let pathname = withoutQuery;

  try {
    if (withoutQuery.startsWith('http://') || withoutQuery.startsWith('https://')) {
      pathname = new URL(withoutQuery).pathname;
    }
  } catch {
    return null;
  }

  const prefix = '/api/media/';
  if (!pathname.startsWith(prefix)) return null;

  return decodeURIComponent(pathname.slice(prefix.length));
}

export async function loadImageBuffer(
  sourceUrl: string,
  origin?: string
): Promise<Buffer> {
  const cleanUrl = sourceUrl.split('?')[0];
  const r2Key = getR2KeyFromMediaPath(sourceUrl);

  if (r2Key && process.env.CLOUDFLARE_R2_BUCKET_NAME) {
    const response = await R2.send(
      new GetObjectCommand({
        Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
        Key: r2Key,
      })
    );

    if (!response.Body) {
      throw new Error(`R2 object empty: ${r2Key}`);
    }

    return Buffer.from(await response.Body.transformToByteArray());
  }

  let absoluteUrl = sourceUrl;
  if (sourceUrl.startsWith('/')) {
    const base = origin || process.env.NEXTAUTH_URL || 'http://127.0.0.1:3010';
    absoluteUrl = `${base.replace(/\/$/, '')}${sourceUrl}`;
  }

  const response = await fetch(absoluteUrl, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to fetch image (${response.status}): ${cleanUrl}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

export function toAbsoluteMediaUrl(pathOrUrl: string, baseUrl: string): string {
  if (!pathOrUrl) {
    return `${baseUrl.replace(/\/$/, '')}/logo.png`;
  }

  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }

  return `${baseUrl.replace(/\/$/, '')}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

/** WhatsApp/Facebook OG: top 25% of page 1 as JPEG via /api/crop. */
export function buildEditionOgImageUrl(pageImage: string, baseUrl: string): string {
  if (!pageImage || pageImage === '/logo.png') {
    return toAbsoluteMediaUrl('/logo.png', baseUrl);
  }

  const sourcePath = pageImage.startsWith('http')
    ? new URL(pageImage).pathname + (new URL(pageImage).search || '')
    : pageImage;

  const cropPath = `/api/crop?url=${encodeURIComponent(sourcePath)}&x=0&y=0&w=100&h=25&inline=true&og=main25`;
  return toAbsoluteMediaUrl(cropPath, baseUrl);
}
