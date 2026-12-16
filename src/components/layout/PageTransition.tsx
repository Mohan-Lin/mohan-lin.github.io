'use client';

import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from 'framer-motion';
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';

const NAV_ORDER = ['/', '/publications', '/research', '/projects', '/cv', '/services'];

function normalizePath(pathname: string): string {
  return pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
}

function getRouteIndex(pathname: string): number {
  const idx = NAV_ORDER.indexOf(normalizePath(pathname));
  return idx === -1 ? 0 : idx;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const SILK_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const LIQUID_PARALLAX_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

interface TransitionCustom {
  direction: number;
  reduced: boolean;
  shouldAnimateEnter: boolean;
}

interface TransitionSnapshot {
  direction: number;
  exitScrollY: number;
}

export function LaminarBlock({
  children,
  className,
}: {
  children: React.ReactNode;
  step?: number;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

const stageVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0.92 }
      : {
          x: `${(custom.direction || 1) * 100}%`,
        },
  animate: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 1, transition: { duration: 0.16 } }
      : {
          x: '0%',
          transition: {
            x: { duration: 0.56, ease: LIQUID_PARALLAX_EASE },
          },
          transitionEnd: {
            transform: 'none',
          },
        },
  exit: (custom: TransitionCustom) =>
    custom.reduced
      ? {
          opacity: 0,
          transition: { duration: 0.14 },
        }
      : {
          x: `${-(custom.direction || 1) * 28}%`,
          transition: {
            x: { duration: 0.56, ease: LIQUID_PARALLAX_EASE },
          },
        },
};

const leadingBevelVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced || !custom.shouldAnimateEnter
      ? { opacity: 0, visibility: 'hidden' }
      : { opacity: 0, visibility: 'visible' },
  animate: (custom: TransitionCustom) =>
    custom.reduced || !custom.shouldAnimateEnter
      ? { opacity: 0, visibility: 'hidden', transition: { duration: 0 } }
      : {
          opacity: [0, 1, 1, 0],
          visibility: 'visible',
          transition: {
            duration: 0.56,
            times: [0, 0.04, 0.84, 1],
            ease: LIQUID_PARALLAX_EASE,
          },
          transitionEnd: {
            visibility: 'hidden',
          },
        },
  exit: {
    opacity: 0,
    visibility: 'hidden',
    transition: { duration: 0 },
  },
};

const upperSheenVariants: Variants = {
  initial: (custom: TransitionCustom) =>
    custom.reduced || !custom.shouldAnimateEnter
      ? { opacity: 0, visibility: 'hidden' }
      : {
          opacity: 0,
          visibility: 'visible',
          x: (custom.direction || 1) >= 0 ? '-48%' : '78%',
        },
  animate: (custom: TransitionCustom) =>
    custom.reduced || !custom.shouldAnimateEnter
      ? { opacity: 0, visibility: 'hidden', transition: { duration: 0 } }
      : {
          opacity: [0, 0.96, 0.72, 0],
          visibility: 'visible',
          x: (custom.direction || 1) >= 0 ? '122%' : '-92%',
          transition: {
            duration: 0.58,
            times: [0, 0.18, 0.72, 1],
            ease: APPLE_EASE,
          },
          transitionEnd: {
            visibility: 'hidden',
          },
        },
  exit: {
    opacity: 0,
    visibility: 'hidden',
    transition: { duration: 0 },
  },
};

const lowerOcclusionVariants: Variants = {
  initial: { opacity: 0, visibility: 'hidden' },
  animate: { opacity: 0, visibility: 'hidden', transition: { duration: 0 } },
  exit: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0, visibility: 'hidden', transition: { duration: 0 } }
      : {
          opacity: [0, 1],
          visibility: 'visible',
          transition: {
            duration: 0.54,
            ease: LIQUID_PARALLAX_EASE,
          },
        },
};

const lowerReflectionVariants: Variants = {
  initial: { opacity: 0, visibility: 'hidden' },
  animate: { opacity: 0, visibility: 'hidden', transition: { duration: 0 } },
  exit: (custom: TransitionCustom) =>
    custom.reduced
      ? { opacity: 0, visibility: 'hidden', transition: { duration: 0 } }
      : {
          opacity: [0, 0.85, 0],
          visibility: 'visible',
          x: (custom.direction || 1) >= 0 ? ['0%', '-36%'] : ['0%', '36%'],
          transition: {
            duration: 0.54,
            times: [0, 0.28, 1],
            ease: APPLE_EASE,
          },
        },
};

function FrozenStage({ children }: { children: React.ReactNode }) {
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

function TransitionStage({
  children,
  custom,
  exitContextRef,
}: {
  children: React.ReactNode;
  custom: TransitionCustom;
  exitContextRef: MutableRefObject<TransitionSnapshot>;
}) {
  const isPresent = useIsPresent();
  const exitSnapshotRef = useRef<TransitionSnapshot | null>(null);

  if (!isPresent && exitSnapshotRef.current === null) {
    exitSnapshotRef.current = { ...exitContextRef.current };
  }

  const pinnedExitScrollY = exitSnapshotRef.current?.exitScrollY ?? 0;
  const activeDirection = isPresent
    ? custom.direction || 1
    : exitSnapshotRef.current?.direction ?? (custom.direction || 1);

  return (
    <motion.div
      custom={custom}
      variants={stageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={
        isPresent
          ? undefined
          : {
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              width: '100%',
              height: '100dvh',
              overflow: 'hidden',
            }
      }
      className={
        isPresent
          ? 'relative z-20 w-full min-h-[calc(100dvh-5.5rem)] lg:min-h-[calc(100dvh-5rem)] bg-background will-change-transform'
          : 'pointer-events-none z-10 bg-background will-change-transform'
      }
    >
      {/* Leading curved Liquid Glass meniscus & cast shadow on incoming foldable plane */}
      <motion.div
        aria-hidden="true"
        custom={custom}
        variants={leadingBevelVariants}
        className={`apple-duo-leading-bevel ${
          activeDirection >= 0 ? 'is-from-right' : 'is-from-left'
        }`}
      />

      {/* Wide unfolding studio light contour sweep across incoming plane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[100dvh] overflow-hidden z-30"
      >
        <motion.div
          custom={custom}
          variants={upperSheenVariants}
          className={`apple-duo-upper-sheen ${
            activeDirection >= 0 ? 'is-from-right' : 'is-from-left'
          }`}
        />
      </div>

      {/* Closing cover ambient occlusion & receding reflection on outgoing lower plane */}
      <motion.div
        aria-hidden="true"
        custom={custom}
        variants={lowerOcclusionVariants}
        className={`apple-duo-lower-occlusion ${
          activeDirection >= 0 ? 'is-closing-left' : 'is-closing-right'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[100dvh] overflow-hidden z-30"
      >
        <motion.div
          custom={custom}
          variants={lowerReflectionVariants}
          className={`apple-duo-lower-reflection ${
            activeDirection >= 0 ? 'is-closing-left' : 'is-closing-right'
          }`}
        />
      </div>

      <div
        className="relative z-10 w-full"
        style={
          isPresent || pinnedExitScrollY === 0
            ? undefined
            : { transform: `translate3d(0, -${pinnedExitScrollY}px, 0)` }
        }
      >
        <FrozenStage>{children}</FrozenStage>
      </div>
    </motion.div>
  );
}

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const normalizedPathname = normalizePath(pathname);
  const currentIndex = getRouteIndex(normalizedPathname);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const latestTransitionRef = useRef<TransitionSnapshot>({
    direction: 1,
    exitScrollY: 0,
  });

  const [navState, setNavState] = useState<{
    pathname: string;
    prevIndex: number;
    currentIndex: number;
    direction: number;
    hasNavigated: boolean;
  }>({
    pathname: normalizedPathname,
    prevIndex: currentIndex,
    currentIndex,
    direction: 1,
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

    latestTransitionRef.current = { direction, exitScrollY };

    setNavState({
      pathname: normalizedPathname,
      prevIndex: navState.currentIndex,
      currentIndex,
      direction,
      hasNavigated: true,
    });
  }

  useIsomorphicLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [normalizedPathname]);

  const custom: TransitionCustom = {
    direction: navState.direction,
    reduced: prefersReducedMotion,
    shouldAnimateEnter: navState.hasNavigated && !prefersReducedMotion,
  };

  return (
    <div className="relative w-full overflow-x-clip">
      <AnimatePresence mode="sync" initial={false} custom={custom}>
        <TransitionStage
          key={normalizedPathname}
          custom={custom}
          exitContextRef={latestTransitionRef}
        >
          {children}
        </TransitionStage>
      </AnimatePresence>
    </div>
  );
}
