'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionValue } from 'framer-motion';
import { ResearchPowerPdfWatermark } from '@/components/ui/PowerGridWatermarks';
import LiquidGlassTouchLens from '@/components/ui/LiquidGlassTouchLens';

interface ResearchInterestsGlassCardProps {
  title: string;
  interests: string[];
}

function ResearchInterestsCardSurface({
  title,
  interests,
  isHovered,
}: {
  title: string;
  interests: string[];
  isHovered: boolean;
}) {
  return (
    <div
      className={`apple-liquid-glass-card relative overflow-hidden rounded-2xl px-4 py-3.5 ${
        isHovered ? 'is-hovered' : ''
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#1e3a5f] via-[#0891b2] to-[#06b6d4]"
      />
      <ResearchPowerPdfWatermark />
      <div className="relative z-10">
        <h3 className="font-sans font-bold text-primary mb-2.5">{title}</h3>
        <div className="space-y-1.5 text-[13px] font-medium text-[#1e3550] dark:text-slate-200">
          {interests.map((interest, index) => (
            <div key={index}>{interest}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ResearchInterestsGlassCard({
  title,
  interests,
}: ResearchInterestsGlassCardProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [cardSize, setCardSize] = useState({ width: 320, height: 140 });

  const pointerX = useMotionValue(144);
  const pointerY = useMotionValue(68);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCardSize({ width: rect.width, height: rect.height });
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerX.set(e.clientX - rect.left);
    pointerY.set(e.clientY - rect.top);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCardSize({ width: rect.width, height: rect.height });
      }
      pointerX.jump(e.clientX - rect.left);
      pointerY.jump(e.clientY - rect.top);
    }
    setIsHovered(true);
  };

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      className="relative mb-6 overflow-visible select-none"
    >
      <ResearchInterestsCardSurface
        title={title}
        interests={interests}
        isHovered={isHovered}
      />

      <LiquidGlassTouchLens
        active={isHovered}
        pointerX={pointerX}
        pointerY={pointerY}
        pressed={isPressed}
        width={108}
        height={62}
        cardWidth={cardSize.width}
        cardHeight={cardSize.height}
      >
        <ResearchInterestsCardSurface
          title={title}
          interests={interests}
          isHovered={isHovered}
        />
      </LiquidGlassTouchLens>
    </div>
  );
}
