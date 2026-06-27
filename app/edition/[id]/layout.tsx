import { Metadata, ResolvingMetadata } from 'next';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { buildEditionOgImageUrl } from '@/lib/load-media-image';
import { getSiteBaseUrl } from '@/lib/site-url';

export async function generateMetadata(
  { params }: { params: any },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  try {
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');

    const query = ObjectId.isValid(id) && id.length === 24
      ? { _id: new ObjectId(id) }
      : { alias: id };

    const edition = await db.collection('editions').findOne(query);

    if (!edition) {
      return {};
    }

    const baseUrl = await getSiteBaseUrl();
    const pageImage = edition.pages?.[0]?.url || edition.pages?.[0]?.previewUrl || '/logo.png';
    const absoluteImageUrl = buildEditionOgImageUrl(pageImage, baseUrl);
    const editionSlug = typeof edition.alias === 'string' ? edition.alias : id;
    const canonicalUrl = `${baseUrl}/edition/${editionSlug}`;

    return {
      title: `${edition.name} - Tehelkanews ePaper`,
      description: edition.metaDescription || `Read ${edition.name} online from Tehelkanews Daily ePaper.`,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: edition.metaTitle || `${edition.name} - Tehelkanews`,
        description: edition.metaDescription || `Read ${edition.name} online from Tehelkanews Daily ePaper.`,
        url: canonicalUrl,
        siteName: 'Tehelkanews',
        locale: 'te_IN',
        images: [
          {
            url: absoluteImageUrl,
            width: 1200,
            height: 630,
            alt: `${edition.name} Front Page`,
          },
        ],
        type: 'article',
      },
      twitter: {
        card: 'summary_large_image',
        title: edition.metaTitle || `${edition.name} - Tehelkanews`,
        description: edition.metaDescription || `Read ${edition.name} online from Tehelkanews Daily ePaper.`,
        images: [absoluteImageUrl],
      },
    };
  } catch (error) {
    console.error('Metadata fetch error:', error);
    return {};
  }
}

export default function EditionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>;
}
