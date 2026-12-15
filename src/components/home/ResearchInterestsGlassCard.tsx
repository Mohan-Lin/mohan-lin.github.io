'use client';

import { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ResearchPowerPdfWatermark } from '@/components/ui/PowerGridWatermarks';

interface ResearchInterestsGlassCardProps {
  title: string;
  interests: string[];
}

export default function ResearchInterestsGlassCard({
  title,
  interests,
}: ResearchInterestsGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const pointerX = useMotionValue(144);
  const pointerY = useMotionValue(68);
  const normX = useSpring(0, { stiffness: 280, damping: 26, mass: 0.55 });
  const normY = useSpring(0, { stiffness: 280, damping: 26, mass: 0.55 });
  const cardY = useSpring(0, { stiffness: 360, damping: 28 });
  const cardScale = useSpring(1, { stiffness: 360, damping: 26 });
  const rimAngle = useMotionValue(135);

  const rotateX = useTransform(normY, [-0.5, 0.5], [2.6, -2.6]);
  const rotateY = useTransform(normX, [-0.5, 0.5], [-2.6, 2.6]);
  const watermarkX = useTransform(normX, [-0.5, 0.5], [4.5, -4.5]);
  const watermarkY = useTransform(normY, [-0.5, 0.5], [3.5, -3.5]);

  const glareBg = useMotionTemplate`radial-gradient(190px circle at ${pointerX}px ${pointerY}px, rgba(255, 255, 255, 0.80) 0%, rgba(56, 189, 248, 0.18) 42%, rgba(99, 102, 241, 0.06) 64%, rgba(255, 255, 255, 0) 80%)`;
  const rimBg = useMotionTemplate`conic-gradient(from ${rimAngle}deg at 50% 50%, rgba(255, 255, 255, 0.98) 0deg, rgba(6, 182, 212, 0.62) 38deg, rgba(255, 255, 255, 0.12) 96deg, rgba(255, 255, 255, 0.88) 178deg, rgba(129, 140, 248, 0.36) 216deg, rgba(255, 255, 255, 0.12) 276deg, rgba(255, 255, 255, 0.98) 360deg)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    pointerX.set(mx);
    pointerY.set(my);
    normX.set(Math.max(-0.5, Math.min(0.5, mx / Math.max(1, rect.width) - 0.5)));
    normY.set(Math.max(-0.5, Math.min(0.5, my / Math.max(1, rect.height) - 0.5)));

    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    rimAngle.set(Math.round((Math.atan2(my - cy, mx - cx) * 180) / Math.PI + 90));
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (prefersReducedMotion) return;
    cardY.set(-2);
    cardScale.set(1.012);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    normX.set(0);
    normY.set(0);
    cardY.set(0);
    cardScale.set(1);
  };

  const handlePointerDown = () => {
    if (prefersReducedMotion) return;
    cardScale.set(0.992);
  };

  const handlePointerUp = () => {
    if (prefersReducedMotion) return;
    cardScale.set(isHovered ? 1.012 : 1);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`apple-liquid-glass-card relative overflow-hidden rounded-2xl px-4 py-3.5 mb-6 select-none ${
        isHovered ? 'is-hovered' : ''
      }`}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              y: cardY,
              scale: cardScale,
              transformPerspective: 900,
            }
      }
    >
      {/* Top specular crystal hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/95 dark:via-sky-200/45 to-transparent z-[3]"
      />
      {/* Left luminous optical filament */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 inset-y-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#1e3a5f] via-[#0891b2] to-[#06b6d4] dark:from-sky-400 dark:via-cyan-300 dark:to-indigo-400 shadow-[0_0_10px_rgba(6,182,212,0.38)] z-[3]"
      />
      {/* Inverse depth parallax probability contour watermark */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={prefersReducedMotion ? undefined : { x: watermarkX, y: watermarkY }}
      >
        <ResearchPowerPdfWatermark />
      </motion.div>
      {/* Cursor-tracking radial caustic glare */}
      <motion.span
        aria-hidden="true"
        className="apple-liquid-glass-card-glare pointer-events-none absolute inset-0 rounded-2xl z-[2]"
        style={{ background: glareBg }}
      />
      {/* Pointer-angled dynamic meniscus bezel rim */}
      <motion.span
        aria-hidden="true"
        className="apple-liquid-glass-card-rim z-[4]"
        style={{ background: rimBg }}
      />

      <div className="relative z-10">
        <h3 className="font-sans font-bold text-[14.5px] tracking-[-0.01em] text-primary pb-2 mb-2 border-b border-[#1e3a5f]/[0.08] dark:border-sky-300/[0.12] flex items-center justify-between">
          <span>{title}</span>
          <span
            aria-hidden="true"
            className="h-[7px] w-[7px] rounded-full bg-gradient-to-tr from-[#1e3a5f] to-[#06b6d4] dark:from-sky-400 dark:to-cyan-300 shadow-[0_0_6px_rgba(6,182,212,0.5)]"
          />
        </h3>
        <div className="space-y-1">
          {interests.map((interest, index) => (
            <div
              key={index}
              className="px-2.5 py-1.5 -mx-1.5 rounded-xl text-[12.75px] leading-snug font-medium text-[#162d47] dark:text-slate-100 transition-all duration-200 hover:bg-white/65 dark:hover:bg-sky-300/[0.12] hover:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.92),0_3px_10px_-3px_rgba(15,35,65,0.12)] dark:hover:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.24),0_4px_12px_-3px_rgba(0,0,0,0.45)] hover:translate-x-0.5"
            >
              {interest}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
