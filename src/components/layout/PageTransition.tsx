'use client';

import { createContext, useContext, useEffect, useState } from 'react';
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

const ENTER_SPRING = { type: 'spring' as const, stiffness: 265, damping: 32, mass: 0.88 };
const EXIT_SPRING = { type: 'spring' as const, stiffness: 245, damping: 32, mass: 0.92 };
const LAMINAR_SPRING = { type: 'spring' as const, stiffness: 255, damping: 31, mass: 0.90 };

interface TransitionCustom {
  direction: number;
  exitScrollY: number;
  reduced: boolean;
}

const PageMotionContext = createContext<{
  direction: number;
  shouldAnimateEnter: boolean;
}>({
  direction: 1,
  shouldAnimateEnter: false,
});

export function LaminarBlock({
  children,
  step = 1,
  className,
}: {
  children: React.ReactNode;
  step?: number;
  className?: string;
}) {
  const { direction, shouldAnimateEnter } = useContext(PageMotionContext);

  if (!shouldAnimateEnter) {
    return <div className={className}>{children}</div>;
  }

  const delay = Math.min(step * 0.028, 0.11);
  const travel = direction * Math.min(14 + step * 8, 38);

  return (
    <motion.div
      className={className}
      initial={{ x: travel, opacity: step === 0 ? 0.85 : 0.72 }}
      animate={{ x: 0, opacity: 1, transitionEnd: { transform: 'none' } }}
      transition={{
        x: { ...LAMINAR_SPRING, delay },
        opacity: { duration: 0.28, delay, ease: APPLE_EASE },
      }}
    >
      {children}
    </motion.div>
  );
}

const stageVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 1 }
      : {
          x: (custom.direction || 1) * 220,
        },
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 1 }
      : {
          x: 0,
          transition: {
            x: ENTER_SPRING,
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
          opacity: [1, 0.76, 0],
          x: -(custom.direction || 1) * 116,
          filter: 'blur(5px)',
          marginTop: -custom.exitScrollY,
          transition: {
            x: EXIT_SPRING,
            filter: { duration: 0.50, ease: LIQUID_PARALLAX_EASE },
            opacity: { duration: 0.58, times: [0, 0.46, 1], ease: LIQUID_PARALLAX_EASE },
            marginTop: { duration: 0 },
          },
        },
};

const incomingContentVariants: Variants = {
  initial: (custom: TransitionCustom) => ({
    opacity: custom.reduced ? 0 : 0.08,
  }),
  animate: (custom: TransitionCustom) => ({
    opacity: 1,
    transition: {
      duration: custom.reduced ? 0.15 : 0.24,
      ease: APPLE_EASE,
    },
  }),
  exit: {
    opacity: 1,
    transition: { duration: 0 },
  },
};

const glassSheetVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0, display: 'none' }
      : { opacity: 0, display: 'block' },
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? {
          opacity: 0,
          transitionEnd: { display: 'none' },
        }
      : {
          opacity: [0, 1, 0.88, 0],
          transition: {
            duration: 0.64,
            times: [0, 0.14, 0.62, 1],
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
    x: (custom.direction || 1) >= 0 ? '210%' : '-60%',
  }),
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0 }
      : {
          opacity: [0, 0.95, 0],
          x: (custom.direction || 1) >= 0 ? '-50%' : '200%',
          transition: {
            duration: 0.62,
            times: [0, 0.36, 1],
            ease: LIQUID_PARALLAX_EASE,
          },
        },
  exit: {
    opacity: 0,
    transition: { duration: 0 },
  },
};

function FrozenStage({
  children,
  direction,
  shouldAnimateEnter,
}: {
  children: React.ReactNode;
  direction: number;
  shouldAnimateEnter: boolean;
}) {
  const context = useContext(LayoutRouterContext);
  const [frozen] = useState(() => context);
  const [motionCtx] = useState(() => ({ direction, shouldAnimateEnter }));

  const content = frozen ? (
    <LayoutRouterContext.Provider value={frozen}>
      {children}
    </LayoutRouterContext.Provider>
  ) : (
    children
  );

  return (
    <PageMotionContext.Provider value={motionCtx}>
      {content}
    </PageMotionContext.Provider>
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
    hasNavigated: boolean;
  }>({
    pathname: normalizedPathname,
    prevIndex: currentIndex,
    currentIndex,
    direction: 1,
    exitScrollY: 0,
    hasNavigated: false,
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
      hasNavigated: true,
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
            variants={glassSheetVariants}
            className={`apple-page-glass-sheet pointer-events-none absolute inset-x-2 sm:inset-x-5 lg:inset-x-10 xl:mx-auto xl:max-w-[76rem] top-2 bottom-4 rounded-[28px] z-0 ${
              (custom.direction || 1) >= 0 ? 'is-from-right' : 'is-from-left'
            }`}
          >
            <motion.div
              custom={custom}
              variants={glassSheenVariants}
              className="apple-page-glass-sheen"
            />
          </motion.div>
          <motion.div
            custom={custom}
            variants={incomingContentVariants}
            className="relative z-10 w-full"
          >
            <FrozenStage
              direction={custom.direction || 1}
              shouldAnimateEnter={navState.hasNavigated && !prefersReducedMotion}
            >
              {children}
            </FrozenStage>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
