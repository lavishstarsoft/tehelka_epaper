import { Metadata } from 'next';
import ClipPageClient from '@/components/ClipPageClient';
import { getSiteBaseUrl } from '@/lib/site-url';

const normalizeBaseUrl = (rawBase?: string | null) => {
  let base = (rawBase || process.env.NEXTAUTH_URL || 'https://www.Tehelkanewsa.com').trim();
  if (base.includes('Tehelkanewsa.com') && !base.includes('www.Tehelkanewsa.com')) {
    base = base.replace('://Tehelkanewsa.com', '://www.Tehelkanewsa.com');
  }
  return base.replace(/\/$/, '');
};

export async function generateMetadata({ params, searchParams }: any): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const { id } = resolvedParams;
  const { url, x, y, w, h, base, title, date, page, cid } = resolvedSearchParams;

  const requestBaseUrl = await getSiteBaseUrl();
  const baseUrl = normalizeBaseUrl(base || requestBaseUrl);
  const decodedUrl = decodeURIComponent(url || '');
  const decodedTitle = decodeURIComponent(title || 'ePaper Clip');
  const displayDate = date || '';

  // Create an absolute URL for the Open Graph image to point directly to the inline crop API
  const cropImageUrl = `${baseUrl}/api/clip-download?url=${encodeURIComponent(decodedUrl)}&x=${x}&y=${y}&w=${w}&h=${h}&date=${encodeURIComponent(displayDate)}&page=${page}&inline=true`;

  const pageText = page ? ` Page ${page}` : '';
  const dateText = displayDate ? ` - ${displayDate}` : '';
  const descriptionText = `Tehelkanews clip${dateText}${pageText}. Read the latest Telugu daily newspaper edition clipping, stay updated with Telugu news, local updates, and analysis.`.trim();

  return {
    title: decodedTitle || 'Tehelkanews',
    description: descriptionText,
    openGraph: {
      title: decodedTitle || 'Tehelkanews',
      description: descriptionText,
      url: `${baseUrl}/edition/${id}/clip?url=${encodeURIComponent(decodedUrl)}&x=${x}&y=${y}&w=${w}&h=${h}&title=${encodeURIComponent(decodedTitle)}&date=${encodeURIComponent(date || '')}&page=${page}&cid=${cid}`,
      siteName: 'Tehelkanews',
      images: [
        {
          url: cropImageUrl,
          width: 1200,
          height: 630,
          alt: 'Tehelkanews Clip',
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: decodedTitle || 'Tehelkanews',
      description: descriptionText,
      images: [cropImageUrl],
    },
  };
}

export default async function ClipPage({ params, searchParams }: any) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const { id } = resolvedParams;
  const { url, x, y, w, h, title, date, page, cid, base } = resolvedSearchParams;
  const decodedUrl = decodeURIComponent(url || '');
  const decodedTitle = decodeURIComponent(title || 'ePaper Clip');

  // Notice we must use a client-side relative or absolute api path for the page rendering
  const cropImageUrl = `/api/clip-download?url=${encodeURIComponent(decodedUrl)}&x=${x}&y=${y}&w=${w}&h=${h}&date=${encodeURIComponent(date || '')}&page=${page}&inline=true`;
  const requestBaseUrl = await getSiteBaseUrl();
  const baseUrl = normalizeBaseUrl(base || requestBaseUrl);
  const shareUrl = `${baseUrl}/edition/${id}/clip?url=${encodeURIComponent(decodedUrl)}&x=${x}&y=${y}&w=${w}&h=${h}&title=${encodeURIComponent(decodedTitle)}&base=${encodeURIComponent(baseUrl)}&date=${encodeURIComponent(date || '')}&page=${page}&cid=${cid}`;
  const downloadUrl = `/api/clip-download?url=${encodeURIComponent(decodedUrl)}&x=${x}&y=${y}&w=${w}&h=${h}&date=${encodeURIComponent(date || '')}&page=${page}&filename=${encodeURIComponent(`Tehelkanews-clip-${cid || 'clip'}.png`)}`;
  const readUrl = `/edition/${id}?page=${page}&hx=${x}&hy=${y}&hw=${w}&hh=${h}`;

  return (
    <ClipPageClient
      cropImageUrl={cropImageUrl}
      shareUrl={shareUrl}
      downloadUrl={downloadUrl}
      readUrl={readUrl}
      date={date || ''}
      page={page || ''}
      cid={cid || ''}
    />
  );
}
