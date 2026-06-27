import Link from 'next/link';
import Image from 'next/image';
import { Mail } from 'lucide-react';
import clientPromise from '@/lib/mongodb';
import { resolveMediaUrl } from '@/lib/r2';

export default async function Footer() {
  let logoUrl = '/logo.png';
  let footerHeight = 64;
  let footerHeadOfficeTitle = 'Head Office (Tehelkanews Media)';
  let footerDescription = 'Tehelkanews is a trusted Telugu daily newspaper bringing you authentic news with integrity. We are committed to truthful journalism and serving our readers.';
  let email = 'info@tehelkanews.com';
  let address = 'Media House, MG Road,\nVijayawada, Andhra Pradesh - 520001';
  let footerLinks = [
    { label: 'Home', url: '/' },
    { label: 'Contact Us', url: '/contact' },
    { label: 'Terms', url: '/terms' },
    { label: 'Privacy', url: '/privacy' }
  ];
  let footerDisclaimer = 'This website provides general information about Tehelkanews and its publications for informational purposes only. All news content is subject to editorial guidelines and journalistic standards. Tehelkanews maintains policies for accuracy, fairness, and ethical reporting. For corrections or clarifications, please contact our editorial team.';
  let footerCopyrightText = `© ${new Date().getFullYear()} Tehelkanews Media. All rights reserved.`;
  let footerDeveloperText = 'Developed by LMJ Tech';
  let footerDeveloperUrl = '#';

  try {
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');
    const settings = await db.collection('settings').findOne({ type: 'global' });
    if (settings) {
      if (settings.logoUrl) logoUrl = resolveMediaUrl(settings.logoUrl);
      if (settings.footerHeight) footerHeight = settings.footerHeight;
      if (settings.footerHeadOfficeTitle) footerHeadOfficeTitle = settings.footerHeadOfficeTitle;
      if (settings.footerDescription) footerDescription = settings.footerDescription;
      if (settings.email) email = settings.email;
      if (settings.address) address = settings.address;
      if (settings.footerLinks && settings.footerLinks.length > 0) footerLinks = settings.footerLinks;
      if (settings.footerDisclaimer) footerDisclaimer = settings.footerDisclaimer;
      if (settings.footerCopyrightText) footerCopyrightText = settings.footerCopyrightText;
      if (settings.footerDeveloperText) footerDeveloperText = settings.footerDeveloperText;
      if (settings.footerDeveloperUrl) footerDeveloperUrl = settings.footerDeveloperUrl;
    }
  } catch (error) {
    console.error('Error fetching settings for footer logo:', error);
  }

  return (
    <footer className="hidden md:block bg-[#2D2D2D] mt-auto">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row justify-between gap-10">
          {/* Left - Brand & Description */}
          <div className="lg:max-w-md">
            <Link href="/" className="flex items-center mb-4">
              <div className="relative" style={{ height: `${footerHeight}px`, width: `${footerHeight * 5}px` }}>
                <Image
                  src={logoUrl}
                  alt="Tehelkanews Logo"
                  fill
                  sizes={`${footerHeight * 5}px`}
                  className="object-contain object-left"
                />
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mt-4 whitespace-pre-wrap">
              {footerDescription}
            </p>
          </div>

          {/* Right - Head Office */}
          <div className="lg:text-right">
            <h3 className="text-xl font-semibold text-white mb-3">{footerHeadOfficeTitle}</h3>
            <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
              {address}
            </p>
            <div className="flex items-center gap-2 mt-4 lg:justify-end">
              <Mail size={16} className="text-[#FFFFFF]" />
              <a href={`mailto:${email}`} className="text-[#FFFFFF] hover:underline text-sm">
                {email}
              </a>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mt-10 pt-6 border-t border-gray-600">
          {footerLinks.map((link: any, idx: number) => (
            <Link key={idx} href={link.url} className="text-white font-medium hover:text-[#1721d8] transition-colors text-sm">
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Disclaimer & Copyright */}
      <div className="border-t border-gray-600 bg-[#252525]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-gray-500 text-xs leading-relaxed mb-4 whitespace-pre-wrap">
            {footerDisclaimer}
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-gray-500 text-xs">
              {footerCopyrightText}
            </p>
            <p className="text-gray-500 text-xs">
              <a href={footerDeveloperUrl} target="_blank" rel="noopener noreferrer" className="text-[#FFFFFF] hover:underline">
                {footerDeveloperText}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
