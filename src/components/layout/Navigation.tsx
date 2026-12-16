'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  motion,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionTemplate,
  useVelocity,
  useReducedMotion,
} from 'framer-motion';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import LanguageToggle from '@/components/ui/LanguageToggle';
import { HeaderPowerContourWatermark } from '@/components/ui/PowerGridWatermarks';
import type { SiteConfig } from '@/lib/config';
import { useLocaleStore } from '@/lib/stores/localeStore';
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
    if (hoveredHref !== null) {
      setHoveredHref(null);
    }
  }

  useEffect(() => {
    if (!pendingHref) return;
    const timer = window.setTimeout(() => setPendingHref(null), 1200);
    return () => window.clearTimeout(timer);
  }, [pendingHref]);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const scrollWrapperRef = useRef<HTMLDivElement>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const hasInitializedPill = useRef(false);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
    top: number;
    height: number;
  } | null>(null);

  const pillCenterX = useSpring(0, { stiffness: 320, damping: 28, mass: 0.56 });
  const pillWidth = useSpring(24, { stiffness: 350, damping: 30, mass: 0.52 });
  const pillTop = useSpring(4, { stiffness: 420, damping: 32 });
  const pillHeight = useSpring(32, { stiffness: 420, damping: 32 });
  const magX = useSpring(0, { stiffness: 300, damping: 24, mass: 0.5 });
  const magY = useSpring(0, { stiffness: 300, damping: 24, mass: 0.5 });
  const hoverBoost = useSpring(1, { stiffness: 360, damping: 25 });
  const pressSquishX = useSpring(1, { stiffness: 520, damping: 26 });
  const pressSquishY = useSpring(1, { stiffness: 520, damping: 26 });

  const pillLeft = useTransform([pillCenterX, pillWidth], ([cx, w]) =>
    Number(cx) - Number(w) * 0.5
  );
  const rawVx = useVelocity(pillCenterX);
  const smoothVx = useSpring(rawVx, { stiffness: 190, damping: 23, mass: 0.48 });
  const velocityStretchX = useTransform(smoothVx, (vx) =>
    prefersReducedMotion ? 1 : 1 + Math.min(0.085, Math.abs(Number(vx)) / 2400)
  );
  const velocitySquashY = useTransform(smoothVx, (vx) =>
    prefersReducedMotion
      ? 1
      : 1 / (1 + Math.min(0.085, Math.abs(Number(vx)) / 2400) * 0.44)
  );
  const scaleX = useTransform(
    [velocityStretchX, hoverBoost, pressSquishX],
    ([vsx, hb, px]) => Number(vsx) * Number(hb) * Number(px)
  );
  const scaleY = useTransform(
    [velocitySquashY, hoverBoost, pressSquishY],
    ([vsy, hb, py]) => Number(vsy) * (1 + (Number(hb) - 1) * 0.65) * Number(py)
  );
  const shadowOffsetX = useTransform([magX, smoothVx], ([mx, vx]) =>
    Number(mx) + (prefersReducedMotion ? 0 : Math.max(-3.5, Math.min(3.5, -Number(vx) / 360)))
  );
  const shadowOffsetY = useTransform(magY, (my) => Number(my) + 2);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const localX = useTransform([mouseX, pillLeft], ([mx, l]) => Number(mx) - Number(l));
  const localY = useTransform([mouseY, pillTop], ([my, t]) => Number(my) - Number(t));
  const rimAngle = useSpring(135, { stiffness: 220, damping: 26 });

  const rimBg = useMotionTemplate`conic-gradient(from ${rimAngle}deg at 50% 50%, rgba(255, 255, 255, 0.98) 0deg, rgba(255, 255, 255, 0.24) 62deg, rgba(15, 23, 42, 0.08) 120deg, rgba(255, 255, 255, 0.88) 182deg, rgba(255, 255, 255, 0.20) 246deg, rgba(15, 23, 42, 0.08) 304deg, rgba(255, 255, 255, 0.98) 360deg)`;
  const glareBg = useMotionTemplate`radial-gradient(62px circle at ${localX}px ${localY}px, rgba(255, 255, 255, 0.64) 0%, rgba(255, 255, 255, 0.16) 46%, rgba(255, 255, 255, 0) 78%)`;
  const trackSheenBg = useMotionTemplate`radial-gradient(110px 40px at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.08) 52%, rgba(255, 255, 255, 0) 84%)`;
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
  }, [measureIndicator, effectiveItems, resolvedLocale]);

  useEffect(() => {
    const el = navContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measureIndicator);
    ro.observe(el);
    window.addEventListener('resize', measureIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureIndicator);
    };
  }, [measureIndicator]);

  useEffect(() => {
    const wrapper = scrollWrapperRef.current;
    const container = navContainerRef.current;
    if (!wrapper || !container || !effectiveActiveHref) return;
    if (wrapper.scrollWidth <= wrapper.clientWidth + 1) return;

    const el = container.querySelector<HTMLElement>(
      `[data-nav-href="${CSS.escape(effectiveActiveHref)}"]`
    );
    if (!el) return;

    const targetLeft = el.offsetLeft - wrapper.clientWidth * 0.5 + el.offsetWidth * 0.5;
    wrapper.scrollTo({
      left: Math.max(0, Math.min(wrapper.scrollWidth - wrapper.clientWidth, targetLeft)),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [effectiveActiveHref, prefersReducedMotion, effectiveItems]);

  useEffect(() => {
    if (!indicatorStyle) return;
    const targetCenterX = indicatorStyle.left + indicatorStyle.width * 0.5;

    if (!hasInitializedPill.current || prefersReducedMotion) {
      hasInitializedPill.current = true;
      pillCenterX.jump(targetCenterX);
      pillWidth.jump(indicatorStyle.width);
      pillTop.jump(indicatorStyle.top);
      pillHeight.jump(indicatorStyle.height);
      return;
    }

    pillCenterX.set(targetCenterX);
    pillWidth.set(indicatorStyle.width);
    pillTop.set(indicatorStyle.top);
    pillHeight.set(indicatorStyle.height);
  }, [indicatorStyle, pillCenterX, pillWidth, pillTop, pillHeight, prefersReducedMotion]);

  useEffect(() => {
    hoverBoost.set(!prefersReducedMotion && hoveredHref ? 1.026 : 1);
  }, [hoveredHref, hoverBoost, prefersReducedMotion]);

  const handleNavPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const container = navContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    mouseX.set(mx);
    mouseY.set(my);
    const centerX = pillCenterX.get();
    const centerY = pillTop.get() + pillHeight.get() * 0.5;
    if (!prefersReducedMotion) {
      magX.set(Math.max(-2.8, Math.min(2.8, (mx - centerX) * 0.1)));
      magY.set(Math.max(-1.2, Math.min(1.2, (my - centerY) * 0.12)));
    }
    const rawDeg = (Math.atan2(my - centerY, mx - centerX) * 180) / Math.PI + 90;
    const currentDeg = rimAngle.get();
    const delta = ((((rawDeg - currentDeg) % 360) + 540) % 360) - 180;
    rimAngle.set(currentDeg + delta);
  };

  const handleNavPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    setHoveredHref(null);
    magX.set(0);
    magY.set(0);
    pressSquishX.set(1);
    pressSquishY.set(1);
    const currentDeg = rimAngle.get();
    const delta = ((((135 - currentDeg) % 360) + 540) % 360) - 180;
    rimAngle.set(currentDeg + delta);
  };

  return (
    <nav aria-label="Main navigation" className="fixed top-0 left-0 right-0 z-50">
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
        <div className="relative z-10 max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between pt-2 pb-2 lg:py-0 lg:h-20 gap-y-1.5">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="order-1 flex-shrink-0 pl-1 sm:pl-0"
            >
              <Link
                href="/"
                prefetch={true}
                scroll={enableOnePageMode ? true : false}
                onClick={() => {
                  if (enableOnePageMode) {
                    setActiveHash('');
                  } else if (pathname !== '/') {
                    setPendingHref('/');
                  }
                }}
                className="text-lg sm:text-xl lg:text-2xl font-serif font-bold tracking-[-0.02em] text-[#0f233c] dark:text-primary hover:text-accent transition-colors duration-200"
              >
                {effectiveSiteTitle}
              </Link>
            </motion.div>

            <div className="order-2 lg:order-3 flex items-center space-x-2 pr-0.5 sm:pr-0">
              <LanguageToggle i18n={i18n} />
              <ThemeToggle />
            </div>

            <div className="order-3 w-full lg:order-2 lg:w-auto lg:ml-auto lg:mr-3 flex justify-center">
              <div
                ref={scrollWrapperRef}
                className="max-w-full overflow-x-auto lg:overflow-visible no-scrollbar px-1 py-1 -my-1"
              >
                <div
                  ref={navContainerRef}
                  className="apple-liquid-glass-track relative inline-flex items-center p-1 space-x-0.5 overflow-visible whitespace-nowrap select-none"
                  onPointerMove={handleNavPointerMove}
                  onPointerLeave={handleNavPointerLeave}
                  onPointerDown={() => {
                    if (!prefersReducedMotion) {
                      pressSquishX.set(1.04);
                      pressSquishY.set(0.945);
                    }
                  }}
                  onPointerUp={() => {
                    pressSquishX.set(1);
                    pressSquishY.set(1);
                  }}
                  onPointerCancel={() => {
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
                      style={{ background: trackSheenBg }}
                    />
                  </div>
                  {indicatorStyle && (
                    <>
                      <motion.div
                        aria-hidden="true"
                        className={cn(
                          'apple-liquid-glass-pill-shadow pointer-events-none absolute z-[1]',
                          hoveredHref && 'is-hovered'
                        )}
                        style={{
                          left: pillLeft,
                          width: pillWidth,
                          top: pillTop,
                          height: pillHeight,
                          x: shadowOffsetX,
                          y: shadowOffsetY,
                          scaleX,
                          scaleY,
                        }}
                      />
                      <motion.div
                        aria-hidden="true"
                        className={cn(
                          'apple-liquid-glass-pill absolute pointer-events-none overflow-hidden z-[2]',
                          hoveredHref && 'is-hovered'
                        )}
                        style={{
                          left: pillLeft,
                          width: pillWidth,
                          top: pillTop,
                          height: pillHeight,
                          x: magX,
                          y: magY,
                          scaleX,
                          scaleY,
                        }}
                      >
                        <span className="apple-liquid-glass-pill-meniscus pointer-events-none absolute inset-0 rounded-full" />
                        <motion.span
                          className={cn(
                            'pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200',
                            hoveredHref ? 'opacity-100' : 'opacity-30'
                          )}
                          style={{ background: glareBg }}
                        />
                        <motion.span
                          className="apple-liquid-glass-rim"
                          style={{ background: rimBg }}
                        />
                      </motion.div>
                    </>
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
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') {
                            setHoveredHref(href);
                          }
                        }}
                        className={cn(
                          'relative z-10 px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-[13px] lg:px-3.5 lg:py-1.5 lg:text-sm font-medium rounded-full transition-colors duration-200 select-none',
                          isVisuallyActive || hoveredHref === href
                            ? 'text-[#0f233c] dark:text-white font-semibold'
                            : 'text-neutral-600 dark:text-slate-300/85'
                        )}
                      >
                        {isVisuallyActive && hoveredHref && hoveredHref !== effectiveActiveHref && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full bg-white/55 dark:bg-white/[0.07] ring-1 ring-inset ring-[#1e3a5f]/[0.07] dark:ring-white/10 transition-opacity duration-200"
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
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </nav>
  );
}
