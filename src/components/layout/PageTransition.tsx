'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

const NAV_ORDER = ['/', '/publications', '/research', '/projects', '/cv', '/services'];

function getRouteIndex(pathname: string): number {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const idx = NAV_ORDER.indexOf(normalized);
  return idx === -1 ? 0 : idx;
}

export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentIndex = getRouteIndex(pathname);
  const [navState, setNavState] = useState<{
    prevIndex: number;
    currentIndex: number;
    hasNavigated: boolean;
  }>({
    prevIndex: currentIndex,
    currentIndex,
    hasNavigated: false,
  });

  if (currentIndex !== navState.currentIndex) {
    setNavState({
      prevIndex: navState.currentIndex,
      currentIndex,
      hasNavigated: true,
    });
  }

  const direction =
    !navState.hasNavigated || navState.currentIndex === navState.prevIndex
      ? 0
      : navState.currentIndex > navState.prevIndex
        ? 1
        : -1;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <motion.div
      key={pathname}
      initial={
        navState.hasNavigated
          ? { opacity: 0, x: direction * 14, y: 5 }
          : false
      }
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration: 0.26,
        ease: APPLE_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
