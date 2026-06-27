'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

interface MenuLink {
  label: string;
  url: string;
}

function NavbarContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get('category');
  
  // Create a normalized current URL for active state matching
  const currentUrl = pathname + (searchParams.toString() ? '?' + searchParams.toString() : '');

  const [enableMenuBar, setEnableMenuBar] = useState(true);
  const [links, setLinks] = useState<MenuLink[]>([]);
  const [visibleLinks, setVisibleLinks] = useState<MenuLink[]>([]);
  const [overflowLinks, setOverflowLinks] = useState<MenuLink[]>([]);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data?.settings) {
          setEnableMenuBar(data.settings.enableMenuBar !== false);
          if (data.settings.menuLinks) {
            setLinks(data.settings.menuLinks);
          }
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching settings for navbar:', err);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isDesktop || links.length === 0) {
      setVisibleLinks(links);
      setOverflowLinks([]);
      return;
    }

    const measure = () => {
      if (!navContainerRef.current || !measureRef.current) return;

      const containerWidth = navContainerRef.current.clientWidth;
      if (!containerWidth) return;

      const getOuterWidth = (el: HTMLElement) => {
        const style = window.getComputedStyle(el);
        return (
          el.getBoundingClientRect().width +
          parseFloat(style.marginLeft || '0') +
          parseFloat(style.marginRight || '0')
        );
      };

      const moreEl = measureRef.current.querySelector('[data-role="more"]') as HTMLElement | null;
      const linkEls = Array.from(measureRef.current.querySelectorAll('[data-role="link"]')) as HTMLElement[];

      if (!moreEl || linkEls.length !== links.length) {
        setVisibleLinks(links);
        setOverflowLinks([]);
        return;
      }

      const moreWidth = getOuterWidth(moreEl);
      const linkWidths = linkEls.map(getOuterWidth);

      const totalWidth = linkWidths.reduce((sum, w) => sum + w, 0);
      if (totalWidth <= containerWidth) {
        setVisibleLinks(links);
        setOverflowLinks([]);
        return;
      }

      const availableWidth = containerWidth - moreWidth;
      let usedWidth = 0;
      let visibleCount = 0;

      for (const width of linkWidths) {
        if (usedWidth + width <= availableWidth) {
          usedWidth += width;
          visibleCount += 1;
        } else {
          break;
        }
      }

      setVisibleLinks(links.slice(0, visibleCount));
      setOverflowLinks(links.slice(visibleCount));
    };

    const rafId = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    if (navContainerRef.current) {
      observer.observe(navContainerRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [links, isDesktop]);

  if (isLoading) return null;
  if (!enableMenuBar) return null;
  if (links.length === 0) return null;

  const isActive = (url: string) => {
    if (url === '/' && pathname === '/' && !currentCategory) return true;
    if (url === currentUrl) return true;
    // Basic fallback for category match
    if (currentCategory && url.includes(`category=${currentCategory}`)) return true;
    return false;
  };

  return (
    <nav className="bg-[#1721d8] text-white sticky top-0 z-40 shadow-sm border-t border-white/10 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={navContainerRef}
          className="relative flex items-center justify-start md:justify-center h-11 overflow-x-auto md:overflow-visible no-scrollbar scroll-smooth w-full"
        >
          <div className="flex space-x-4 md:space-x-6 text-[11px] md:text-[13px] font-bold uppercase tracking-wider whitespace-nowrap py-1 px-4 md:px-0">
            {(isDesktop ? visibleLinks : links).map((link, idx) => (
              <Link
                key={idx}
                href={link.url}
                className={`transition-all py-1.5 px-2.5 rounded-md ${
                  isActive(link.url)
                     ? 'bg-white/15 text-white'
                     : 'text-white/80 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {isDesktop && overflowLinks.length > 0 && (
              <div className="relative group">
                <button
                  type="button"
                  className="transition-all py-1.5 px-2.5 rounded-md text-white/80 hover:text-white hover:bg-white/5 flex items-center gap-2"
                >
                  MORE
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">
                    {overflowLinks.length}
                  </span>
                </button>
                <div className="absolute right-0 top-full mt-2 min-w-[180px] bg-white text-gray-700 rounded-xl shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-2">
                    {overflowLinks.map((link, idx) => (
                      <Link
                        key={idx}
                        href={link.url}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          isActive(link.url)
                            ? 'bg-[#1721d8] text-white'
                            : 'text-gray-700 hover:bg-[#1721d8] hover:text-white'
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            ref={measureRef}
            className="absolute -top-full left-0 opacity-0 pointer-events-none flex space-x-4 md:space-x-6 text-[11px] md:text-[13px] font-bold uppercase tracking-wider whitespace-nowrap"
            aria-hidden="true"
          >
            {links.map((link, idx) => (
              <span key={idx} data-role="link" className="py-1.5 px-2.5">
                {link.label}
              </span>
            ))}
            <span data-role="more" className="py-1.5 px-2.5">
              MORE
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}
