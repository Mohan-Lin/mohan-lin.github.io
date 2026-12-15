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
export const LIQUID_PARALLAX_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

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
          x: (custom.direction || 1) * 260,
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
          transition: {
            x: { duration: 0.58, ease: LIQUID_PARALLAX_EASE },
            opacity: { duration: 0.20, ease: APPLE_EASE },
          },
          transitionEnd: {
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
          x: -(custom.direction || 1) * 78,
          filter: 'blur(7px)',
          marginTop: -custom.exitScrollY,
          transition: {
            x: { duration: 0.56, ease: LIQUID_PARALLAX_EASE },
            filter: { duration: 0.48, ease: LIQUID_PARALLAX_EASE },
            opacity: { duration: 0.54, ease: [0.4, 0, 0.6, 1] },
            marginTop: { duration: 0 },
          },
        },
};

const glassCarrierVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0, display: 'none' }
      : { opacity: 1, display: 'block' },
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? {
          opacity: 0,
          transitionEnd: { display: 'none' },
        }
      : {
          opacity: [1, 0.92, 0],
          transition: {
            duration: 0.58,
            times: [0, 0.62, 1],
            ease: LIQUID_PARALLAX_EASE,
          },
          transitionEnd: { display: 'none' },
        },
  exit: {
    opacity: 0,
    display: 'none',
    transition: { duration: 0 },
  },
};

const glassSheenVariants: Variants = {
  initial: (custom: TransitionCustom) => ({
    opacity: 0,
    left: (custom.direction || 1) >= 0 ? '58%' : '10%',
  }),
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0 }
      : {
          opacity: [0, 0.9, 0],
          left: (custom.direction || 1) >= 0 ? '14%' : '54%',
          transition: {
            duration: 0.56,
            times: [0, 0.38, 1],
            ease: LIQUID_PARALLAX_EASE,
          },
        },
  exit: {
    opacity: 0,
    transition: { duration: 0 },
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
    direction: 1,
    exitScrollY: 0,
  });

  if (normalizedPathname !== navState.pathname) {
    const exitScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const direction =
      currentIndex === navState.currentIndex
        ? 1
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
          className="relative z-20 w-full min-h-[calc(100vh-4rem)] lg:min-h-[calc(100vh-5rem)] [&[data-motion-pop-id]]:z-10 [&[data-motion-pop-id]]:pointer-events-none"
        >
          <motion.div
            aria-hidden="true"
            custom={custom}
            variants={glassCarrierVariants}
            className={`apple-page-glass-carrier pointer-events-none absolute inset-0 ${
              (custom.direction || 1) >= 0 ? 'is-from-right' : 'is-from-left'
            }`}
          >
            <motion.div
              custom={custom}
              variants={glassSheenVariants}
              className="apple-page-glass-sheen"
            />
          </motion.div>
          <div className="relative z-10 w-full">
            <FrozenRouter>{children}</FrozenRouter>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
