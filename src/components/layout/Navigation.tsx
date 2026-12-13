'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  motion,
  AnimatePresence,
  useSpring,
  useVelocity,
  useTransform,
  useMotionValue,
  useMotionTemplate,
} from 'framer-motion';
import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import LanguageToggle from '@/components/ui/LanguageToggle';
import { HeaderPowerContourWatermark } from '@/components/ui/PowerGridWatermarks';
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
  const messages = useMessages();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const hasInitializedPill = useRef(false);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
    top: number;
    height: number;
  } | null>(null);

  const pillLeft = useSpring(0, { stiffness: 350, damping: 26, mass: 0.72 });
  const pillWidth = useSpring(0, { stiffness: 370, damping: 28, mass: 0.68 });
  const pillTop = useSpring(0, { stiffness: 400, damping: 30 });
  const pillHeight = useSpring(0, { stiffness: 400, damping: 30 });
  const hoverScale = useSpring(1, { stiffness: 420, damping: 24 });

  const leftVelocity = useVelocity(pillLeft);
  const stretchX = useTransform(leftVelocity, [-1600, 0, 1600], [1.14, 1, 1.14]);
  const squashY = useTransform(leftVelocity, [-1600, 0, 1600], [0.90, 1, 0.90]);
  const scaleX = useTransform([stretchX, hoverScale], ([sx, hs]) => Number(sx) * Number(hs));
  const scaleY = useTransform([squashY, hoverScale], ([sy, hs]) => Number(sy) * Number(hs));

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const localX = useTransform([mouseX, pillLeft], ([mx, pl]) => Number(mx) - Number(pl));
  const localY = useTransform([mouseY, pillTop], ([my, pt]) => Number(my) - Number(pt));
  const glareBg = useMotionTemplate`radial-gradient(64px circle at ${localX}px ${localY}px, rgba(255,255,255,0.85) 0%, rgba(6,182,212,0.22) 45%, rgba(255,255,255,0) 78%)`;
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

  const activeItem = effectiveItems.find((item) => isDesktopItemActive(item)) ?? null;
  const activeHref = activeItem ? getDesktopItemHref(activeItem) : null;
  const indicatorHref = hoveredHref ?? activeHref;

  const measureIndicator = useCallback(() => {
    const container = navContainerRef.current;
    if (!container || !indicatorHref) {
      setIndicatorStyle(null);
      return;
    }
    const el = container.querySelector<HTMLElement>(
      `[data-nav-href="${CSS.escape(indicatorHref)}"]`
    );
    if (!el) {
      setIndicatorStyle(null);
      return;
    }
    setIndicatorStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
      top: el.offsetTop,
      height: el.offsetHeight,
    });
  }, [indicatorHref]);

  useEffect(() => {
    measureIndicator();
  }, [measureIndicator]);

  useEffect(() => {
    if (!indicatorStyle) return;
    if (!hasInitializedPill.current) {
      hasInitializedPill.current = true;
      pillLeft.jump(indicatorStyle.left);
      pillWidth.jump(indicatorStyle.width);
      pillTop.jump(indicatorStyle.top);
      pillHeight.jump(indicatorStyle.height);
    } else {
      pillLeft.set(indicatorStyle.left);
      pillWidth.set(indicatorStyle.width);
      pillTop.set(indicatorStyle.top);
      pillHeight.set(indicatorStyle.height);
    }
  }, [indicatorStyle, pillLeft, pillWidth, pillTop, pillHeight]);

  useEffect(() => {
    hoverScale.set(hoveredHref ? 1.04 : 1);
  }, [hoveredHref, hoverScale]);

  useEffect(() => {
    window.addEventListener('resize', measureIndicator);
    return () => window.removeEventListener('resize', measureIndicator);
  }, [measureIndicator]);

  const handleNavMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = navContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <Disclosure as="nav" className="fixed top-0 left-0 right-0 z-50">
      {({ open }) => (
        <>
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6 }}
            className={cn(
              'relative overflow-hidden transition-all duration-300 ease-out',
              scrolled
                ? 'bg-background/88 backdrop-blur-xl border-b border-[#1e3a5f]/12 dark:border-sky-400/18 shadow-md'
                : 'bg-gradient-to-b from-[#ecf4fc]/95 via-[#f5f9fd]/88 to-[#f8fafc]/80 dark:from-[#0e1d34]/95 dark:via-[#0b1526]/88 dark:to-[#0b1526]/80 backdrop-blur-md border-b border-[#1e3a5f]/10 dark:border-sky-400/15'
            )}
          >
            <HeaderPowerContourWatermark />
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
                      className="apple-liquid-glass-track relative flex items-center p-1 space-x-0.5"
                      onMouseMove={handleNavMouseMove}
                      onMouseLeave={() => setHoveredHref(null)}
                    >
                      {indicatorStyle && (
                        <motion.div
                          aria-hidden="true"
                          className="apple-liquid-glass-pill absolute pointer-events-none overflow-hidden z-0"
                          style={{
                            left: pillLeft,
                            width: pillWidth,
                            top: pillTop,
                            height: pillHeight,
                            scaleX,
                            scaleY,
                          }}
                        >
                          <motion.span
                            className={cn(
                              'absolute inset-0 rounded-full transition-opacity duration-200',
                              hoveredHref ? 'opacity-100' : 'opacity-45'
                            )}
                            style={{ background: glareBg }}
                          />
                          {(!hoveredHref || hoveredHref === activeHref) && (
                            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#06b6d4]/85 dark:bg-cyan-400/90 shadow-[0_0_6px_rgba(6,182,212,0.55)]" />
                          )}
                        </motion.div>
                      )}
                      {effectiveItems.map((item) => {
                        const isActive = isDesktopItemActive(item);
                        const href = getDesktopItemHref(item);

                        return (
                          <Link
                            key={item.target}
                            href={href}
                            data-nav-href={href}
                            prefetch={true}
                            onClick={() => enableOnePageMode && setActiveHash(`#${item.target}`)}
                            onMouseEnter={() => setHoveredHref(href)}
                            className={cn(
                              'relative z-10 px-3.5 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 select-none',
                              isActive || hoveredHref === href
                                ? 'text-[#0f233c] dark:text-white font-semibold'
                                : 'text-neutral-600 dark:text-slate-300/85'
                            )}
                          >
                            {item.title}
                            {isActive && hoveredHref && hoveredHref !== activeHref && (
                              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#06b6d4] dark:bg-cyan-400" />
                            )}
                          </Link>
                        );
                      })}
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
