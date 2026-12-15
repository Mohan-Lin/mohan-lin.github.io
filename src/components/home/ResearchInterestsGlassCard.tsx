'use client';

import { useRef, useState } from 'react';
import { useMotionValue } from 'framer-motion';
import { ResearchPowerPdfWatermark } from '@/components/ui/PowerGridWatermarks';
import LiquidGlassTouchLens from '@/components/ui/LiquidGlassTouchLens';

interface ResearchInterestsGlassCardProps {
  title: string;
  interests: string[];
}

export default function ResearchInterestsGlassCard({
  title,
  interests,
}: ResearchInterestsGlassCardProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const pointerX = useMotionValue(144);
  const pointerY = useMotionValue(68);

  const updatePointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerX.set(e.clientX - rect.left);
    pointerY.set(e.clientY - rect.top);
  };

  return (
    <div
      ref={wrapperRef}
      onMouseMove={updatePointer}
      onMouseEnter={(e) => {
        updatePointer(e);
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      className="relative mb-6 overflow-visible select-none"
    >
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

      {/* Floating Apple Touch-Cursor Liquid Glass Pill Lens */}
      <LiquidGlassTouchLens
        active={isHovered}
        pointerX={pointerX}
        pointerY={pointerY}
        pressed={isPressed}
        width={76}
        height={46}
      />
    </div>
  );
}
