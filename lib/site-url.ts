import { headers } from 'next/headers';

export async function getSiteBaseUrl(): Promise<string> {
  const headersList = await headers();
  let host = headersList.get('host') || 'www.Tehelkanewsa.com';

  if (host === 'Tehelkanewsa.com') {
    host = 'www.Tehelkanewsa.com';
  }

  const protocol = headersList.get('x-forwarded-proto') || 'https';
  return `${protocol}://${host}`.replace(/\/$/, '');
}
