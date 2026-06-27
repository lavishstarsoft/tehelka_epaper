'use client';

import { usePathname } from 'next/navigation';

export default function FrontendLayoutWrapper({
  children,
  header,
  navbar,
  footer,
  bottomNav
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  navbar: React.ReactNode;
  footer: React.ReactNode;
  bottomNav: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      {navbar}
      <main className="flex-1 w-full max-w-[1400px] mx-auto p-2 sm:p-4 pb-bottom-nav md:pb-4">
        {children}
      </main>
      {footer}
      {bottomNav}
    </>
  );
}
