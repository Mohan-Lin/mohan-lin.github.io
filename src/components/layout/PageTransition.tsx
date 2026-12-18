'use client';

import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ContextType,
} from 'react';
import { usePathname } from 'next/navigation';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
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

const NORMAL_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 32,
  mass: 0.92,
  restDelta: 0.08,
  restSpeed: 0.25,
};

const INTERRUPT_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 35,
  mass: 0.76,
  restDelta: 0.08,
  restSpeed: 0.25,
};

type RouterContextValue = ContextType<typeof LayoutRouterContext>;
type StageRole = 'resting' | 'entering' | 'exiting-under' | 'exiting-over';

interface StageEntry {
  id: number;
  pathname: string;
  node: React.ReactNode;
  routerContext: RouterContextValue;
  role: StageRole;
  zIndex: number;
  direction: number;
  initialXPercent: number;
  targetXPercent: number;
  isInterrupt: boolean;
  pinnedScrollY: number;
  pendingRestoreScrollY: number | null;
  transitionGen: number;
  hasSettled: boolean;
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

function FrozenContent({
  children,
  routerContext,
}: {
  children: React.ReactNode;
  routerContext: RouterContextValue;
}) {
  if (!routerContext) {
    return <>{children}</>;
  }

  return (
    <LayoutRouterContext.Provider value={routerContext}>
      {children}
    </LayoutRouterContext.Provider>
  );
}

interface StageViewProps {
  stage: StageEntry;
  liveChildren: React.ReactNode;
  liveRouterContext: RouterContextValue;
  isLiveRoute: boolean;
  prefersReducedMotion: boolean;
  onSettled: (stageId: number, gen: number) => void;
}

function StageView({
  stage,
  liveChildren,
  liveRouterContext,
  isLiveRoute,
  prefersReducedMotion,
  onSettled,
}: StageViewProps) {
  const xPercent = useMotionValue(prefersReducedMotion ? 0 : stage.initialXPercent);
  const xTransform = useTransform(xPercent, (v) => `${v}%`);
  const stageOpacity = useMotionValue(
    prefersReducedMotion && stage.role === 'entering' ? 0 : 1
  );

  const bevelOpacity = useMotionValue(0);
  const occlusionOpacity = useMotionValue(0);
  const sheenX = useMotionValue(stage.direction >= 0 ? -48 : 78);
  const sheenXTransform = useTransform(sheenX, (v) => `${v}%`);
  const sheenOpacity = useMotionValue(0);
  const reflX = useMotionValue(0);
  const reflXTransform = useTransform(reflX, (v) => `${v}%`);
  const reflOpacity = useMotionValue(0);

  const lastSheenGenRef = useRef<number>(-1);
  const lastReflGenRef = useRef<number>(-1);

  useEffect(() => {
    const controls: Array<{ stop: () => void }> = [];
    const activeGen = stage.transitionGen;
    const role = stage.role;

    if (role === 'resting') {
      xPercent.jump(0);
      stageOpacity.jump(1);
      bevelOpacity.jump(0);
      occlusionOpacity.jump(0);
      sheenOpacity.jump(0);
      reflOpacity.jump(0);
      return;
    }

    if (prefersReducedMotion) {
      xPercent.jump(0);
      bevelOpacity.jump(0);
      occlusionOpacity.jump(0);
      sheenOpacity.jump(0);
      reflOpacity.jump(0);

      const targetOp = role === 'entering' ? 1 : 0;
      const ctrl = animate(stageOpacity, targetOp, {
        duration: 0.14,
        onComplete: () => onSettled(stage.id, activeGen),
      });
      controls.push(ctrl);
      return () => {
        controls.forEach((c) => c.stop());
      };
    }

    stageOpacity.jump(1);
    const springConfig = stage.isInterrupt ? INTERRUPT_SPRING : NORMAL_SPRING;

    let bevelFadeStarted = false;
    const shouldBevelFadeNearRest = role === 'entering';

    const unsubX = shouldBevelFadeNearRest
      ? xPercent.on('change', (val) => {
          if (!bevelFadeStarted && Math.abs(val - stage.targetXPercent) < 8) {
            bevelFadeStarted = true;
            controls.push(animate(bevelOpacity, 0, { duration: 0.14, ease: APPLE_EASE }));
          }
        })
      : undefined;

    const mainCtrl = animate(xPercent, stage.targetXPercent, {
      ...springConfig,
      onComplete: () => {
        if (role === 'entering') {
          bevelOpacity.set(0);
        }
        onSettled(stage.id, activeGen);
      },
    });
    controls.push(mainCtrl);

    if (role === 'entering') {
      controls.push(animate(occlusionOpacity, 0, { duration: 0.24, ease: APPLE_EASE }));
      controls.push(animate(reflOpacity, 0, { duration: 0.12, ease: APPLE_EASE }));

      if (Math.abs(xPercent.get() - stage.targetXPercent) >= 8) {
        controls.push(animate(bevelOpacity, 1, { duration: 0.08, ease: APPLE_EASE }));
      } else {
        controls.push(animate(bevelOpacity, 0, { duration: 0.1, ease: APPLE_EASE }));
      }

      if (lastSheenGenRef.current !== activeGen) {
        lastSheenGenRef.current = activeGen;
        const startX = stage.direction >= 0 ? -48 : 78;
        const endX = stage.direction >= 0 ? 122 : -92;
        sheenX.jump(startX);
        sheenOpacity.jump(0);
        controls.push(
          animate(sheenX, endX, {
            duration: stage.isInterrupt ? 0.42 : 0.54,
            ease: APPLE_EASE,
          })
        );
        controls.push(
          animate(sheenOpacity, [0, 0.94, 0.68, 0], {
            duration: stage.isInterrupt ? 0.42 : 0.54,
            times: [0, 0.18, 0.72, 1],
            ease: APPLE_EASE,
          })
        );
      }
    } else if (role === 'exiting-over') {
      controls.push(animate(occlusionOpacity, 0, { duration: 0.12 }));
      controls.push(animate(sheenOpacity, 0, { duration: 0.12, ease: APPLE_EASE }));
      controls.push(animate(reflOpacity, 0, { duration: 0.1 }));
      controls.push(animate(bevelOpacity, 1, { duration: 0.08, ease: APPLE_EASE }));
    } else if (role === 'exiting-under') {
      controls.push(animate(bevelOpacity, 0, { duration: 0.12, ease: APPLE_EASE }));
      controls.push(animate(sheenOpacity, 0, { duration: 0.12, ease: APPLE_EASE }));
      controls.push(
        animate(occlusionOpacity, 1, {
          duration: stage.isInterrupt ? 0.36 : 0.5,
          ease: LIQUID_PARALLAX_EASE,
        })
      );

      if (lastReflGenRef.current !== activeGen) {
        lastReflGenRef.current = activeGen;
        const endRefl = stage.direction >= 0 ? -36 : 36;
        reflX.jump(0);
        reflOpacity.jump(0);
        controls.push(
          animate(reflX, endRefl, {
            duration: stage.isInterrupt ? 0.38 : 0.5,
            ease: APPLE_EASE,
          })
        );
        controls.push(
          animate(reflOpacity, [0, 0.82, 0], {
            duration: stage.isInterrupt ? 0.38 : 0.5,
            times: [0, 0.28, 1],
            ease: APPLE_EASE,
          })
        );
      }
    }

    return () => {
      unsubX?.();
      controls.forEach((c) => c.stop());
    };
  }, [
    stage.id,
    stage.role,
    stage.targetXPercent,
    stage.transitionGen,
    stage.direction,
    stage.isInterrupt,
    prefersReducedMotion,
    xPercent,
    stageOpacity,
    bevelOpacity,
    occlusionOpacity,
    sheenX,
    sheenOpacity,
    reflX,
    reflOpacity,
    onSettled,
  ]);

  const isResting = stage.role === 'resting';
  const isExiting = stage.role === 'exiting-under' || stage.role === 'exiting-over';
  const needsViewportClip = isExiting || (stage.role === 'entering' && stage.pinnedScrollY > 0);

  const renderedChildren = isLiveRoute && !isExiting ? liveChildren : stage.node;
  const renderedContext = isLiveRoute && !isExiting ? liveRouterContext : stage.routerContext;

  const dir = stage.direction || 1;

  return (
    <motion.div
      style={
        isResting
          ? undefined
          : isExiting
            ? {
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                width: '100%',
                zIndex: stage.zIndex,
                x: xTransform,
                opacity: prefersReducedMotion ? stageOpacity : 1,
              }
            : {
                position: 'relative',
                zIndex: stage.zIndex,
                x: xTransform,
                opacity: prefersReducedMotion ? stageOpacity : 1,
              }
      }
      className={
        isResting
          ? 'relative z-10 w-full min-h-[calc(100dvh-4rem)] lg:min-h-[calc(100dvh-5rem)] bg-background'
          : isExiting
            ? 'pointer-events-none h-[100dvh] bg-background will-change-transform'
            : needsViewportClip
              ? 'relative w-full h-[100dvh] bg-background will-change-transform'
              : 'relative w-full min-h-[calc(100dvh-4rem)] lg:min-h-[calc(100dvh-5rem)] bg-background will-change-transform'
      }
    >
      {!prefersReducedMotion && !isResting && (
        <>
          {/* Leading curved Liquid Glass meniscus & cast shadow on active upper plane */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: bevelOpacity }}
            className={`apple-duo-leading-bevel ${dir >= 0 ? 'is-from-right' : 'is-from-left'}`}
          />

          {/* Wide unfolding studio light contour sweep across incoming plane */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[100dvh] overflow-hidden z-30"
          >
            <motion.div
              style={{ x: sheenXTransform, opacity: sheenOpacity }}
              className={`apple-duo-upper-sheen ${dir >= 0 ? 'is-from-right' : 'is-from-left'}`}
            />
          </div>

          {/* Closing cover ambient occlusion & receding reflection on lower plane */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: occlusionOpacity }}
            className={`apple-duo-lower-occlusion ${
              dir >= 0 ? 'is-closing-left' : 'is-closing-right'
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[100dvh] overflow-hidden z-30"
          >
            <motion.div
              style={{ x: reflXTransform, opacity: reflOpacity }}
              className={`apple-duo-lower-reflection ${
                dir >= 0 ? 'is-closing-left' : 'is-closing-right'
              }`}
            />
          </div>
        </>
      )}

      <div
        className={
          needsViewportClip
            ? 'relative z-10 w-full h-[100dvh] overflow-hidden'
            : 'relative z-10 w-full'
        }
      >
        <div
          className="w-full"
          style={
            !needsViewportClip || stage.pinnedScrollY === 0
              ? undefined
              : { transform: `translate3d(0, -${stage.pinnedScrollY}px, 0)` }
          }
        >
          <FrozenContent routerContext={renderedContext}>
            {renderedChildren}
          </FrozenContent>
        </div>
      </div>
    </motion.div>
  );
}

function buildNextStages(
  prev: StageEntry[],
  nextPathname: string,
  nextChildren: React.ReactNode,
  nextRouterContext: RouterContextValue,
  capturedScrollY: number,
  liveCommittedPath: string,
  liveCommittedNode: React.ReactNode,
  liveCommittedCtx: RouterContextValue,
  nextId: number
): StageEntry[] {
  const maxGen = prev.reduce((m, s) => Math.max(m, s.transitionGen), 0);
  const nextGen = maxGen + 1;

  const existingTarget = prev.find((s) => s.pathname === nextPathname);
  if (existingTarget) {
    const other = prev.find((s) => s.id !== existingTarget.id);
    if (!other) {
      return [
        {
          ...existingTarget,
          node: nextChildren,
          routerContext: nextRouterContext,
          role: 'resting',
          zIndex: 10,
          targetXPercent: 0,
          pinnedScrollY: 0,
          pendingRestoreScrollY: null,
          transitionGen: nextGen,
          hasSettled: true,
        },
      ];
    }

    const otherSnapshotNode =
      other.pathname === liveCommittedPath ? liveCommittedNode : other.node;
    const otherSnapshotCtx =
      other.pathname === liveCommittedPath ? liveCommittedCtx : other.routerContext;

    if (existingTarget.zIndex < other.zIndex) {
      // Target sits on the LOWER plane: bring it smoothly back to 0% underneath while folding the upper plane back out.
      const promotedLower: StageEntry = {
        ...existingTarget,
        node: nextChildren,
        routerContext: nextRouterContext,
        role: 'entering',
        targetXPercent: 0,
        isInterrupt: true,
        pendingRestoreScrollY: existingTarget.pinnedScrollY > 0 ? existingTarget.pinnedScrollY : null,
        transitionGen: nextGen,
        hasSettled: false,
      };
      const foldedUpper: StageEntry = {
        ...other,
        node: otherSnapshotNode,
        routerContext: otherSnapshotCtx,
        role: 'exiting-over',
        targetXPercent: (other.direction || 1) * 100,
        isInterrupt: true,
        pendingRestoreScrollY: null,
        transitionGen: nextGen,
        hasSettled: false,
      };
      return [promotedLower, foldedUpper];
    }

    // Target sits on the UPPER plane (e.g. A -> B -> A -> B): slide upper plane back to 0% while receding lower plane.
    const promotedUpper: StageEntry = {
      ...existingTarget,
      node: nextChildren,
      routerContext: nextRouterContext,
      role: 'entering',
      targetXPercent: 0,
      isInterrupt: true,
      pinnedScrollY: 0,
      pendingRestoreScrollY: null,
      transitionGen: nextGen,
      hasSettled: false,
    };
    const recededLower: StageEntry = {
      ...other,
      node: otherSnapshotNode,
      routerContext: otherSnapshotCtx,
      role: 'exiting-under',
      direction: existingTarget.direction || 1,
      targetXPercent: -(existingTarget.direction || 1) * 28,
      isInterrupt: true,
      pendingRestoreScrollY: null,
      transitionGen: nextGen,
      hasSettled: false,
    };
    return [recededLower, promotedUpper];
  }

  // Forward / lateral navigation to a route not currently mounted in the 2-slot deck.
  const currentActive =
    prev.find((s) => s.role === 'resting' || s.role === 'entering') ?? prev[prev.length - 1];

  const prevIdx = getRouteIndex(currentActive.pathname);
  const nextIdx = getRouteIndex(nextPathname);
  const dir = nextIdx === prevIdx ? 1 : nextIdx > prevIdx ? 1 : -1;
  const isMidFlightChain = prev.length > 1 || currentActive.role === 'entering';

  const outgoingNode =
    currentActive.pathname === liveCommittedPath ? liveCommittedNode : currentActive.node;
  const outgoingCtx =
    currentActive.pathname === liveCommittedPath ? liveCommittedCtx : currentActive.routerContext;

  const outgoingScrollY =
    currentActive.role === 'entering' && currentActive.pinnedScrollY > 0
      ? currentActive.pinnedScrollY
      : capturedScrollY;

  const outgoingEntry: StageEntry = {
    ...currentActive,
    node: outgoingNode,
    routerContext: outgoingCtx,
    role: 'exiting-under',
    zIndex: 10,
    direction: dir,
    targetXPercent: -dir * 28,
    isInterrupt: isMidFlightChain,
    pinnedScrollY: outgoingScrollY,
    pendingRestoreScrollY: null,
    transitionGen: nextGen,
    hasSettled: false,
  };

  const incomingStartX = dir * (isMidFlightChain ? 78 : 100);

  const incomingEntry: StageEntry = {
    id: nextId,
    pathname: nextPathname,
    node: nextChildren,
    routerContext: nextRouterContext,
    role: 'entering',
    zIndex: 20,
    direction: dir,
    initialXPercent: incomingStartX,
    targetXPercent: 0,
    isInterrupt: isMidFlightChain,
    pinnedScrollY: 0,
    pendingRestoreScrollY: null,
    transitionGen: nextGen,
    hasSettled: false,
  };

  return [outgoingEntry, incomingEntry];
}

interface TransitionMachineState {
  lastPathname: string;
  nextStageId: number;
  stages: StageEntry[];
  scrollCommand: {
    key: number;
    top: number;
  };
}

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const normalizedPathname = normalizePath(pathname);
  const routerContext = useContext(LayoutRouterContext);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [machine, setMachine] = useState<TransitionMachineState>(() => ({
    lastPathname: normalizedPathname,
    nextStageId: 2,
    stages: [
      {
        id: 1,
        pathname: normalizedPathname,
        node: children,
        routerContext,
        role: 'resting',
        zIndex: 10,
        direction: 1,
        initialXPercent: 0,
        targetXPercent: 0,
        isInterrupt: false,
        pinnedScrollY: 0,
        pendingRestoreScrollY: null,
        transitionGen: 0,
        hasSettled: true,
      },
    ],
    scrollCommand: { key: 0, top: 0 },
  }));

  const liveCommitRef = useRef<{
    pathname: string;
    node: React.ReactNode;
    routerContext: RouterContextValue;
  }>({
    pathname: normalizedPathname,
    node: children,
    routerContext,
  });

  useEffect(() => {
    liveCommitRef.current = {
      pathname: normalizedPathname,
      node: children,
      routerContext,
    };
  }, [normalizedPathname, children, routerContext]);

  if (normalizedPathname !== machine.lastPathname) {
    const capturedScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const committed = liveCommitRef.current;

    setMachine((prev) => ({
      lastPathname: normalizedPathname,
      nextStageId: prev.nextStageId + 1,
      stages: buildNextStages(
        prev.stages,
        normalizedPathname,
        children,
        routerContext,
        capturedScrollY,
        committed.pathname,
        committed.node,
        committed.routerContext,
        prev.nextStageId
      ),
      scrollCommand: { key: prev.scrollCommand.key + 1, top: 0 },
    }));
  }

  const handleStageSettled = useCallback((stageId: number, gen: number) => {
    setMachine((prev) => {
      const target = prev.stages.find((s) => s.id === stageId);
      if (!target || target.transitionGen !== gen) {
        return prev;
      }

      if (target.role === 'exiting-under' || target.role === 'exiting-over') {
        const remaining = prev.stages.filter((s) => s.id !== stageId);
        if (remaining.length === 1 && remaining[0].hasSettled && remaining[0].role === 'entering') {
          const settledStage = remaining[0];
          const restoreY = settledStage.pendingRestoreScrollY;
          return {
            ...prev,
            stages: [
              {
                ...settledStage,
                role: 'resting',
                zIndex: 10,
                pinnedScrollY: 0,
                pendingRestoreScrollY: null,
                hasSettled: true,
              },
            ],
            scrollCommand:
              restoreY !== null && restoreY > 0
                ? { key: prev.scrollCommand.key + 1, top: restoreY }
                : prev.scrollCommand,
          };
        }
        return {
          ...prev,
          stages: remaining,
        };
      }

      if (target.role === 'entering') {
        const hasOtherStages = prev.stages.some((s) => s.id !== stageId);
        if (!hasOtherStages) {
          const restoreY = target.pendingRestoreScrollY;
          return {
            ...prev,
            stages: [
              {
                ...target,
                role: 'resting',
                zIndex: 10,
                pinnedScrollY: 0,
                pendingRestoreScrollY: null,
                hasSettled: true,
              },
            ],
            scrollCommand:
              restoreY !== null && restoreY > 0
                ? { key: prev.scrollCommand.key + 1, top: restoreY }
                : prev.scrollCommand,
          };
        }
        return {
          ...prev,
          stages: prev.stages.map((s) => (s.id === stageId ? { ...s, hasSettled: true } : s)),
        };
      }

      return prev;
    });
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (machine.scrollCommand.key === 0) return;
    window.scrollTo({ top: machine.scrollCommand.top, left: 0, behavior: 'instant' });
  }, [machine.scrollCommand]);

  const orderedStages = [...machine.stages].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="relative z-10 w-full overflow-x-clip">
      {orderedStages.map((stage) => (
        <StageView
          key={stage.id}
          stage={stage}
          liveChildren={children}
          liveRouterContext={routerContext}
          isLiveRoute={stage.pathname === normalizedPathname}
          prefersReducedMotion={prefersReducedMotion}
          onSettled={handleStageSettled}
        />
      ))}
    </div>
  );
}
