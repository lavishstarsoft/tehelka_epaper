import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';
import clientPromise from '@/lib/mongodb';
import { resolveMediaUrl } from '@/lib/r2';


export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');

    let settings = await db.collection('settings').findOne({ type: 'global' });

    if (!settings) {
      // Default settings
      const newSettings = {
        type: 'global',
        siteName: 'Tehelkanews Telugu Daily',
        tagline: '',
        siteUrl: 'https://Tehelkanewsa.com',
        email: 'contact@Tehelkanewsa.com',
        phone: '+91 9876543210',
        address: 'Vijayawada, Andhra Pradesh, India',
        timezone: 'Asia/Kolkata',
        language: 'te',
        primaryColor: '#1721d8',
        secondaryColor: '#2D2D2D',
        logoUrl: '',
        enableNotifications: true,
        enableWatermark: true,
        watermarkText: 'Tehelkanews',
        pdfQuality: 'high',
        imageQuality: 'high',
        // Ad Settings
        adEnabled: false,
        adType: 'custom',
        googleAdCode: '',
        customAdImage: '',
        customAdLink: '',
        headerHeight: 56,
        footerHeight: 64,
        pageFlipSoundEnabled: true,
        // Branding Settings
        watermarkLogoUrl: '',
        // Menu Settings
        enableMenuBar: true,
        menuLinks: [
          { label: 'HOME', url: '/' }
        ],
        // Footer Settings
        footerHeadOfficeTitle: 'Head Office (Tehelkanews Media)',
        footerDescription: 'Tehelkanews is a trusted Telugu daily newspaper bringing you authentic news with integrity. We are committed to truthful journalism and serving our readers.',
        footerLinks: [
          { label: 'Home', url: '/' },
          { label: 'Contact Us', url: '/contact' },
          { label: 'Terms', url: '/terms' },
          { label: 'Privacy', url: '/privacy' }
        ],
        footerDisclaimer: 'This website provides general information about Tehelkanews and its publications for informational purposes only. All news content is subject to editorial guidelines and journalistic standards. Tehelkanews maintains policies for accuracy, fairness, and ethical reporting. For corrections or clarifications, please contact our editorial team.',
        footerCopyrightText: '© ' + new Date().getFullYear() + ' Tehelkanews Media. All rights reserved.',
        footerDeveloperText: 'Developed by LMJ Tech',
        footerDeveloperUrl: '#',
      };
      await db.collection('settings').insertOne(newSettings);
      settings = newSettings as any;
    }

    if (settings) {
      settings.logoUrl = resolveMediaUrl(settings.logoUrl);
      settings.customAdImage = resolveMediaUrl(settings.customAdImage);
      settings.watermarkLogoUrl = resolveMediaUrl(settings.watermarkLogoUrl);
    }

    return NextResponse.json(
      { success: true, settings },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');

    const updateData = { ...body };
    delete updateData._id;
    updateData.updatedAt = new Date();

    await db.collection('settings').updateOne(
      { type: 'global' },
      { $set: updateData },
      { upsert: true }
    );

    revalidateTag('home-data');
    revalidatePath('/');

    return NextResponse.json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
