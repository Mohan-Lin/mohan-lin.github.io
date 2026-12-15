'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  motion,
  AnimatePresence,
  useMotionValue,
} from 'framer-motion';
import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import LanguageToggle from '@/components/ui/LanguageToggle';
import { HeaderPowerContourWatermark } from '@/components/ui/PowerGridWatermarks';
import LiquidGlassTouchLens from '@/components/ui/LiquidGlassTouchLens';
import type { SiteConfig } from '@/lib/config';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { useMessages } from '@/lib/i18n/useMessages';
import type { I18nRuntimeConfig } from '@/types/i18n';

interface NavigationProps {
  items: SiteConfig['navigation'];
  siteTitle: string;
  enableOnePageMode?: boolean;
  i18n: I18nRuntimeConfig;
  itemsByLocale?: Record<string, SiteConfig['navigation']>;
  siteTitleByLocale?: Record<string, string>;
}

interface NavTrackMirrorProps {
  items: SiteConfig['navigation'];
  isDesktopItemActive: (item: SiteConfig['navigation'][number]) => boolean;
  getDesktopItemHref: (item: SiteConfig['navigation'][number]) => string;
  pendingHref: string | null;
  hoveredHref: string | null;
}

function NavTrackMirror({
  items,
  isDesktopItemActive,
  getDesktopItemHref,
  pendingHref,
  hoveredHref,
}: NavTrackMirrorProps) {
  return (
    <div
      aria-hidden="true"
      className="apple-liquid-glass-track relative flex items-center p-1 space-x-0.5 select-none"
    >
      {items.map((item) => {
        const isActive = isDesktopItemActive(item);
        const href = getDesktopItemHref(item);
        const isVisuallyActive = pendingHref ? href === pendingHref : isActive;

        return (
          <span
            key={item.target}
            className={cn(
              'relative z-10 px-3.5 py-1.5 text-sm font-medium rounded-full select-none',
              isVisuallyActive || hoveredHref === href
                ? 'text-[#0f233c] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-slate-300/85'
            )}
          >
            {isVisuallyActive && (
              <span
                aria-hidden="true"
                className="apple-nav-active-pill pointer-events-none absolute inset-0 rounded-full"
              />
            )}
            <span className="relative z-10 inline-grid items-center">
              <span className="col-start-1 row-start-1">{item.title}</span>
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 font-semibold invisible select-none"
              >
                {item.title}
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}

export default function Navigation({
  items,
  siteTitle,
  enableOnePageMode,
  i18n,
  itemsByLocale,
  siteTitleByLocale,
}: NavigationProps) {
  const pathname = usePathname();
  const locale = useLocaleStore((state) => state.locale);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (pendingHref !== null) {
      setPendingHref(null);
    }
  }

  useEffect(() => {
    if (!pendingHref) return;
    const timer = window.setTimeout(() => setPendingHref(null), 1200);
    return () => window.clearTimeout(timer);
  }, [pendingHref]);
  const messages = useMessages();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const [isTrackHovered, setIsTrackHovered] = useState(false);
  const [isTrackPressed, setIsTrackPressed] = useState(false);
  const [trackSize, setTrackSize] = useState({ width: 520, height: 40 });

  const mouseX = useMotionValue(48);
  const mouseY = useMotionValue(20);
  const resolvedLocale = i18n.enabled ? locale : i18n.defaultLocale;

  const effectiveItems = useMemo(() => {
    return itemsByLocale?.[resolvedLocale] || itemsByLocale?.[i18n.defaultLocale] || items;
  }, [i18n.defaultLocale, items, itemsByLocale, resolvedLocale]);

  const effectiveSiteTitle = useMemo(() => {
    return siteTitleByLocale?.[resolvedLocale] || siteTitleByLocale?.[i18n.defaultLocale] || siteTitle;
  }, [i18n.defaultLocale, resolvedLocale, siteTitle, siteTitleByLocale]);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      setScrolled(isScrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const visibleSections = useRef(new Set<string>());

  useEffect(() => {
    if (enableOnePageMode) {
      setActiveHash(window.location.hash);
      const handleHashChange = () => setActiveHash(window.location.hash);
      window.addEventListener('hashchange', handleHashChange);

      visibleSections.current.clear();

      const observerCallback = (entries: IntersectionObserverEntry[]) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.current.add(entry.target.id);
          } else {
            visibleSections.current.delete(entry.target.id);
          }
        });

        const firstVisible = effectiveItems.find(
          (item) => item.type === 'page' && visibleSections.current.has(item.target)
        );
        if (firstVisible) {
          setActiveHash(firstVisible.target === 'about' ? '' : `#${firstVisible.target}`);
        }
      };

      const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      };

      const observer = new IntersectionObserver(observerCallback, observerOptions);

      effectiveItems.forEach((item) => {
        if (item.type === 'page') {
          const element = document.getElementById(item.target);
          if (element) observer.observe(element);
        }
      });

      return () => {
        window.removeEventListener('hashchange', handleHashChange);
        observer.disconnect();
      };
    }
  }, [enableOnePageMode, effectiveItems]);

  const isDesktopItemActive = (item: SiteConfig['navigation'][number]) =>
    enableOnePageMode
      ? activeHash === `#${item.target}` || (!activeHash && item.target === 'about')
      : (item.href === '/'
        ? pathname === '/'
        : pathname.startsWith(item.href));

  const getDesktopItemHref = (item: SiteConfig['navigation'][number]) =>
    enableOnePageMode ? `/#${item.target}` : item.href;

  useEffect(() => {
    const el = navContainerRef.current;
    if (!el) return;

    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setTrackSize({ width: rect.width, height: rect.height });
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [effectiveItems, resolvedLocale]);

  const handleNavMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = navContainerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setTrackSize({ width: rect.width, height: rect.height });
      }
      mouseX.jump(e.clientX - rect.left);
      mouseY.jump(e.clientY - rect.top);
    }
    setIsTrackHovered(true);
  };

  const handleNavMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = navContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleNavMouseLeave = () => {
    setIsTrackHovered(false);
    setIsTrackPressed(false);
    setHoveredHref(null);
  };

  return (
    <Disclosure as="nav" className="fixed top-0 left-0 right-0 z-50">
      {({ open }) => (
        <>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 overflow-hidden transition-all duration-300 ease-out z-0',
                scrolled
                  ? 'bg-background/84 backdrop-blur-xl border-b border-[#1e3a5f]/12 dark:border-sky-400/18 shadow-sm'
                  : 'bg-[#f8fafc]/78 dark:bg-[#0b1526]/78 backdrop-blur-md border-b border-[#1e3a5f]/[0.08] dark:border-sky-400/12'
              )}
            >
              <HeaderPowerContourWatermark />
            </div>
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16 lg:h-20">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0"
                >
                  <Link
                    href="/"
                    className="text-xl lg:text-2xl font-serif font-bold tracking-[-0.02em] text-[#0f233c] dark:text-primary hover:text-accent transition-colors duration-200"
                  >
                    {effectiveSiteTitle}
                  </Link>
                </motion.div>

                <div className="hidden lg:block">
                  <div className="ml-10 flex items-center space-x-3">
                    <div
                      ref={navContainerRef}
                      className="relative overflow-visible select-none"
                      onMouseEnter={handleNavMouseEnter}
                      onMouseMove={handleNavMouseMove}
                      onMouseLeave={handleNavMouseLeave}
                      onPointerDown={() => setIsTrackPressed(true)}
                      onPointerUp={() => setIsTrackPressed(false)}
                      onPointerCancel={() => setIsTrackPressed(false)}
                    >
                      <div className="apple-liquid-glass-track relative flex items-center p-1 space-x-0.5">
                        {effectiveItems.map((item) => {
                          const isActive = isDesktopItemActive(item);
                          const href = getDesktopItemHref(item);
                          const isVisuallyActive = pendingHref ? href === pendingHref : isActive;

                          return (
                            <Link
                              key={item.target}
                              href={href}
                              data-nav-href={href}
                              prefetch={true}
                              scroll={enableOnePageMode ? true : false}
                              onClick={() => {
                                if (enableOnePageMode) {
                                  setActiveHash(`#${item.target}`);
                                } else if (href !== pathname) {
                                  setPendingHref(href);
                                }
                              }}
                              onMouseEnter={() => setHoveredHref(href)}
                              className={cn(
                                'relative z-10 px-3.5 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 select-none',
                                isVisuallyActive || hoveredHref === href
                                  ? 'text-[#0f233c] dark:text-white font-semibold'
                                  : 'text-neutral-600 dark:text-slate-300/85'
                              )}
                            >
                              {isVisuallyActive && (
                                <span
                                  aria-hidden="true"
                                  className="apple-nav-active-pill pointer-events-none absolute inset-0 rounded-full"
                                />
                              )}
                              <span className="relative z-10 inline-grid items-center">
                                <span className="col-start-1 row-start-1">{item.title}</span>
                                <span
                                  aria-hidden="true"
                                  className="col-start-1 row-start-1 font-semibold invisible select-none"
                                >
                                  {item.title}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>

                      <LiquidGlassTouchLens
                        active={isTrackHovered}
                        pointerX={mouseX}
                        pointerY={mouseY}
                        pressed={isTrackPressed}
                        width={92}
                        height={46}
                        magnification={1.15}
                        backdropClassName="bg-[#f8fafc] dark:bg-[#0b1526]"
                        cardWidth={trackSize.width}
                        cardHeight={trackSize.height}
                      >
                        <NavTrackMirror
                          items={effectiveItems}
                          isDesktopItemActive={isDesktopItemActive}
                          getDesktopItemHref={getDesktopItemHref}
                          pendingHref={pendingHref}
                          hoveredHref={hoveredHref}
                        />
                      </LiquidGlassTouchLens>
                    </div>
                    <LanguageToggle i18n={i18n} />
                    <ThemeToggle />
                  </div>
                </div>

                <div className="lg:hidden flex items-center space-x-2">
                  <LanguageToggle i18n={i18n} />
                  <ThemeToggle />
                  <Disclosure.Button className="inline-flex items-center justify-center p-2 rounded-md text-neutral-600 hover:text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent transition-colors duration-200">
                    <span className="sr-only">{messages.navigation.openMainMenu}</span>
                    <motion.div
                      animate={{ rotate: open ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {open ? (
                        <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                      ) : (
                        <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                      )}
                    </motion.div>
                  </Disclosure.Button>
                </div>
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {open && (
              <Disclosure.Panel static>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="lg:hidden bg-background/95 backdrop-blur-xl border-b border-neutral-200/50 shadow-lg"
                >
                  <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    {effectiveItems.map((item, index) => {
                      const isActive = enableOnePageMode
                        ? (item.href === '/' ? pathname === '/' && !activeHash : activeHash === `#${item.target}`)
                        : (item.href === '/'
                          ? pathname === '/'
                          : pathname.startsWith(item.href));

                      const href = enableOnePageMode
                        ? (item.href === '/' ? '/' : `/#${item.target}`)
                        : item.href;

                      return (
                        <motion.div
                          key={item.target}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Disclosure.Button
                            as={Link}
                            href={href}
                            prefetch={true}
                            scroll={enableOnePageMode ? true : false}
                            onClick={() => enableOnePageMode && setActiveHash(item.href === '/' ? '' : `#${item.target}`)}
                            className={cn(
                              'block px-3 py-2 rounded-md text-base font-medium transition-all duration-200',
                              isActive
                                ? 'text-primary bg-accent/10 border-l-4 border-accent'
                                : 'text-neutral-600 hover:text-primary hover:bg-neutral-50'
                            )}
                          >
                            {item.title}
                          </Disclosure.Button>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </Disclosure.Panel>
            )}
          </AnimatePresence>
        </>
      )}
    </Disclosure>
  );
}
