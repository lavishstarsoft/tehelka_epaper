import { Metadata } from 'next';
import clientPromise from '@/lib/mongodb';
import EditionReader from '@/components/EditionReader';
import { notFound } from 'next/navigation';
import { ObjectId } from 'mongodb';
import { buildEditionOgImageUrl } from '@/lib/load-media-image';
import { getSiteBaseUrl } from '@/lib/site-url';

interface EditionPage {
  filename: string;
  url: string;
  pageNum: number;
  previewUrl?: string;
}

interface Edition {
  _id: string;
  name: string;
  alias: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
  pages: EditionPage[];
  pageCount: number;
}

async function getEdition(id: string): Promise<Edition | null> {
  try {
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');

    // Check if id is a valid ObjectId or treating it as alias string
    const query = ObjectId.isValid(id) && id.length === 24
      ? { _id: new ObjectId(id) }
      : { alias: id };

    const edition = await db.collection('editions').findOne(query);

    if (!edition) return null;

    // Convert Mongo object to plain JS object with string IDs
    return JSON.parse(JSON.stringify(edition));
  } catch (error) {
    console.error('Error fetching edition:', error);
    return null;
  }
}

async function getSettings() {
  try {
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');
    const settings = await db.collection('settings').findOne({ type: 'global' });
    return settings;
  } catch (error) {
    console.error('Error fetching settings:', error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const edition = await getEdition(id);

  if (!edition) {
    return {
      title: 'Edition Not Found | Tehelkanews',
    };
  }

  // Get base URL dynamically from headers to ensure correct domains on sharing
  const baseUrl = await getSiteBaseUrl();

  const pageImage = edition.pages[0]?.url || edition.pages[0]?.previewUrl || '/logo.png';
  const absoluteImageUrl = buildEditionOgImageUrl(pageImage, baseUrl);

  const editionSlug = edition.alias || id;
  const canonicalUrl = `${baseUrl}/edition/${editionSlug}`;

  const defaultDescription = `Read the Tehelkanews Telugu Daily ePaper online. Edition: ${edition.name}. Stay updated with the latest Telugu news, local updates, and daily edition reports.`.trim();

  return {
    title: `${edition.name} - Tehelkanews Telugu Daily ePaper`,
    description: defaultDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${edition.name} | Tehelkanews ePaper`,
      description: defaultDescription,
      url: canonicalUrl,
      siteName: 'Tehelkanews',
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: edition.name,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${edition.name} | Tehelkanews ePaper`,
      description: defaultDescription,
      images: [absoluteImageUrl],
    },
  };
}

export default async function EditionDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [edition, settings] = await Promise.all([
    getEdition(id),
    getSettings()
  ]);

  if (!edition) {
    notFound();
  }

  const pageFlipSoundEnabled = settings?.pageFlipSoundEnabled ?? true;

  return (
    <EditionReader initialEdition={edition} alias={id} pageFlipSoundEnabled={pageFlipSoundEnabled} />
  );
}
