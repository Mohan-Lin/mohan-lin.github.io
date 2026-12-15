'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  animate,
  motion,
  AnimatePresence,
  useSpring,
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
  const hasInitializedPill = useRef(false);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
    top: number;
    height: number;
  } | null>(null);

  const leftEdge = useMotionValue(0);
  const rightEdge = useMotionValue(0);
  const targetWidthMV = useMotionValue(0);
  const pillTop = useSpring(0, { stiffness: 420, damping: 32 });
  const pillHeight = useSpring(0, { stiffness: 420, damping: 32 });
  const magX = useSpring(0, { stiffness: 320, damping: 23, mass: 0.5 });
  const magY = useSpring(0, { stiffness: 320, damping: 23, mass: 0.5 });
  const hoverBoost = useSpring(1, { stiffness: 380, damping: 24 });
  const pressSquishX = useSpring(1, { stiffness: 520, damping: 26 });
  const pressSquishY = useSpring(1, { stiffness: 520, damping: 26 });

  const pillWidth = useTransform([leftEdge, rightEdge], ([l, r]) =>
    Math.max(24, Number(r) - Number(l))
  );
  const stretchRatio = useTransform([pillWidth, targetWidthMV], ([w, tw]) => {
    const base = Math.max(24, Number(tw));
    return Math.min(1.45, Math.max(0.85, Number(w) / base));
  });
  const volumeScaleY = useTransform(stretchRatio, (r) =>
    r > 1.01 ? Math.max(0.89, 1 / Math.pow(r, 0.34)) : 1
  );
  const scaleX = useTransform([hoverBoost, pressSquishX], ([hb, px]) => Number(hb) * Number(px));
  const scaleY = useTransform(
    [volumeScaleY, hoverBoost, pressSquishY],
    ([vy, hb, py]) => Number(vy) * (1 + (Number(hb) - 1) * 0.65) * Number(py)
  );

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const localX = useTransform([mouseX, leftEdge], ([mx, l]) => Number(mx) - Number(l));
  const localY = useTransform([mouseY, pillTop], ([my, t]) => Number(my) - Number(t));
  const rimAngle = useTransform(
    [mouseX, mouseY, leftEdge, rightEdge, pillTop, pillHeight],
    ([mx, my, l, r, t, h]) => {
      const cx = (Number(l) + Number(r)) * 0.5;
      const cy = Number(t) + Number(h) * 0.5;
      return Math.round((Math.atan2(Number(my) - cy, Number(mx) - cx) * 180) / Math.PI + 90);
    }
  );
  const rimBg = useMotionTemplate`conic-gradient(from ${rimAngle}deg at 50% 50%, rgba(255,255,255,1) 0deg, rgba(56,189,248,0.62) 36deg, rgba(255,255,255,0.14) 92deg, rgba(255,255,255,0.86) 178deg, rgba(129,140,248,0.38) 216deg, rgba(255,255,255,0.14) 272deg, rgba(255,255,255,1) 360deg)`;
  const glareBg = useMotionTemplate`radial-gradient(58px circle at ${localX}px ${localY}px, rgba(255,255,255,0.72) 0%, rgba(56,189,248,0.16) 46%, rgba(255,255,255,0) 78%)`;
  const trackCausticBg = useMotionTemplate`radial-gradient(110px 42px at ${mouseX}px ${mouseY}px, rgba(56,189,248,0.20) 0%, rgba(99,102,241,0.09) 48%, rgba(255,255,255,0) 82%)`;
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
  const effectiveActiveHref = pendingHref ?? activeHref;
  const indicatorHref = hoveredHref ?? effectiveActiveHref;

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
    const nextLeft = indicatorStyle.left;
    const nextRight = indicatorStyle.left + indicatorStyle.width;
    targetWidthMV.set(indicatorStyle.width);

    if (!hasInitializedPill.current) {
      hasInitializedPill.current = true;
      leftEdge.jump(nextLeft);
      rightEdge.jump(nextRight);
      pillTop.jump(indicatorStyle.top);
      pillHeight.jump(indicatorStyle.height);
      return;
    }

    const dx = nextLeft - leftEdge.get();
    const leadSpring = { type: 'spring' as const, stiffness: 360, damping: 28, mass: 0.62 };
    const trailSpring = { type: 'spring' as const, stiffness: 205, damping: 23, mass: 0.92 };

    const ctrlL =
      dx > 1
        ? animate(leftEdge, nextLeft, trailSpring)
        : animate(leftEdge, nextLeft, leadSpring);
    const ctrlR =
      dx < -1
        ? animate(rightEdge, nextRight, trailSpring)
        : animate(rightEdge, nextRight, leadSpring);

    pillTop.set(indicatorStyle.top);
    pillHeight.set(indicatorStyle.height);

    return () => {
      ctrlL.stop();
      ctrlR.stop();
    };
  }, [indicatorStyle, leftEdge, rightEdge, targetWidthMV, pillTop, pillHeight]);

  useEffect(() => {
    hoverBoost.set(hoveredHref ? 1.032 : 1);
  }, [hoveredHref, hoverBoost]);

  useEffect(() => {
    window.addEventListener('resize', measureIndicator);
    return () => window.removeEventListener('resize', measureIndicator);
  }, [measureIndicator]);

  const handleNavMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = navContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    mouseX.set(mx);
    mouseY.set(my);
    const centerX = (leftEdge.get() + rightEdge.get()) * 0.5;
    const centerY = pillTop.get() + pillHeight.get() * 0.5;
    magX.set(Math.max(-3.2, Math.min(3.2, (mx - centerX) * 0.11)));
    magY.set(Math.max(-1.4, Math.min(1.4, (my - centerY) * 0.14)));
  };

  const handleNavMouseLeave = () => {
    setHoveredHref(null);
    magX.set(0);
    magY.set(0);
    pressSquishX.set(1);
    pressSquishY.set(1);
  };

  return (
    <Disclosure as="nav" className="fixed top-0 left-0 right-0 z-50">
      {({ open }) => (
        <>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute h-0 w-0 overflow-hidden"
          >
            <defs>
              <filter
                id="apple-liquid-refraction"
                x="-10%"
                y="-10%"
                width="120%"
                height="120%"
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.014 0.032"
                  numOctaves="2"
                  seed="11"
                  result="noise"
                />
                <feGaussianBlur in="noise" stdDeviation="2.4" result="smooth" />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="smooth"
                  scale="5.5"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
          </svg>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative overflow-hidden transition-all duration-300 ease-out',
              scrolled
                ? 'bg-background/84 backdrop-blur-xl border-b border-[#1e3a5f]/12 dark:border-sky-400/18 shadow-sm'
                : 'bg-[#f8fafc]/78 dark:bg-[#0b1526]/78 backdrop-blur-md border-b border-[#1e3a5f]/[0.08] dark:border-sky-400/12'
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
                      className="apple-liquid-glass-track relative flex items-center p-1 space-x-0.5 overflow-visible"
                      onMouseMove={handleNavMouseMove}
                      onMouseLeave={handleNavMouseLeave}
                      onPointerDown={() => {
                        pressSquishX.set(1.045);
                        pressSquishY.set(0.93);
                      }}
                      onPointerUp={() => {
                        pressSquishX.set(1);
                        pressSquishY.set(1);
                      }}
                    >
                      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full z-0">
                        <motion.span
                          className={cn(
                            'absolute inset-0 transition-opacity duration-300',
                            hoveredHref ? 'opacity-100' : 'opacity-0'
                          )}
                          style={{ background: trackCausticBg }}
                        />
                      </div>
                      {indicatorStyle && (
                        <motion.div
                          aria-hidden="true"
                          className={cn(
                            'apple-liquid-glass-pill absolute pointer-events-none overflow-hidden z-[2]',
                            hoveredHref && 'is-hovered'
                          )}
                          style={{
                            left: leftEdge,
                            width: pillWidth,
                            top: pillTop,
                            height: pillHeight,
                            x: magX,
                            y: magY,
                            scaleX,
                            scaleY,
                          }}
                        >
                          <span className="apple-liquid-glass-lens absolute inset-0 rounded-full" />
                          <motion.span
                            className={cn(
                              'absolute inset-0 rounded-full transition-opacity duration-200',
                              hoveredHref ? 'opacity-100' : 'opacity-35'
                            )}
                            style={{ background: glareBg }}
                          />
                          <motion.span
                            className="apple-liquid-glass-rim"
                            style={{ background: rimBg }}
                          />
                        </motion.div>
                      )}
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
                            {isVisuallyActive && hoveredHref && hoveredHref !== effectiveActiveHref && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 rounded-full bg-[#1e3a5f]/[0.055] dark:bg-sky-300/[0.08] ring-1 ring-inset ring-[#1e3a5f]/[0.07] dark:ring-white/10 transition-opacity duration-200"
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
