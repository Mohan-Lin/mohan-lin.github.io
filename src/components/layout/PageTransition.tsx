'use client';

import { useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';

const NAV_ORDER = ['/', '/publications', '/research', '/projects', '/cv', '/services'];

function normalizePath(pathname: string): string {
  return pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
}

function getRouteIndex(pathname: string): number {
  const idx = NAV_ORDER.indexOf(normalizePath(pathname));
  return idx === -1 ? 0 : idx;
}

export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const SILK_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TransitionCustom {
  direction: number;
  exitScrollY: number;
  reduced: boolean;
}

const stageVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0 }
      : {
          opacity: 0,
          x: custom.direction * 42,
          y: 12,
          scale: 0.988,
          filter: 'blur(6px)',
        },
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? {
          opacity: 1,
          transition: { duration: 0.16 },
        }
      : {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          transition: {
            duration: 0.54,
            ease: SILK_EASE,
            opacity: { duration: 0.42, ease: APPLE_EASE },
            filter: { duration: 0.46, ease: SILK_EASE },
          },
          transitionEnd: {
            filter: 'none',
            transform: 'none',
          },
        },
  exit: (custom: TransitionCustom) =>
    custom.reduced
      ? {
          opacity: 0,
          marginTop: -custom.exitScrollY,
          transition: {
            duration: 0.14,
            marginTop: { duration: 0 },
          },
        }
      : {
          opacity: 0,
          x: -custom.direction * 36,
          y: -6,
          scale: 0.986,
          filter: 'blur(6px)',
          marginTop: -custom.exitScrollY,
          transition: {
            duration: 0.44,
            ease: SILK_EASE,
            opacity: { duration: 0.34, ease: APPLE_EASE },
            marginTop: { duration: 0 },
          },
        },
};

function FrozenRouter({ children }: { children: React.ReactNode }) {
  const context = useContext(LayoutRouterContext);
  const [frozen] = useState(() => context);

  if (!frozen) {
    return <>{children}</>;
  }

  return (
    <LayoutRouterContext.Provider value={frozen}>
      {children}
    </LayoutRouterContext.Provider>
  );
}

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const normalizedPathname = normalizePath(pathname);
  const currentIndex = getRouteIndex(normalizedPathname);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [navState, setNavState] = useState<{
    pathname: string;
    prevIndex: number;
    currentIndex: number;
    direction: number;
    exitScrollY: number;
  }>({
    pathname: normalizedPathname,
    prevIndex: currentIndex,
    currentIndex,
    direction: 0,
    exitScrollY: 0,
  });

  if (normalizedPathname !== navState.pathname) {
    const exitScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const direction =
      currentIndex === navState.currentIndex
        ? 0
        : currentIndex > navState.currentIndex
          ? 1
          : -1;

    setNavState({
      pathname: normalizedPathname,
      prevIndex: navState.currentIndex,
      currentIndex,
      direction,
      exitScrollY,
    });
  }

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [normalizedPathname]);

  const custom: TransitionCustom = {
    direction: navState.direction,
    exitScrollY: navState.exitScrollY,
    reduced: prefersReducedMotion,
  };

  return (
    <div className="relative w-full">
      <AnimatePresence mode="popLayout" initial={false} custom={custom}>
        <motion.div
          key={normalizedPathname}
          custom={custom}
          variants={stageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="w-full origin-top [&[data-motion-pop-id]]:pointer-events-none"
        >
          <FrozenRouter>{children}</FrozenRouter>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
