'use client';

import { useEffect, useRef, useState } from 'react';
import {
  animate,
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
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasActiveDroplet = useRef(false);

  const [isHovered, setIsHovered] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const pointerX = useMotionValue(144);
  const pointerY = useMotionValue(68);
  const smoothX = useSpring(pointerX, { stiffness: 300, damping: 28 });
  const smoothY = useSpring(pointerY, { stiffness: 300, damping: 28 });

  const normX = useSpring(0, { stiffness: 260, damping: 26, mass: 0.55 });
  const normY = useSpring(0, { stiffness: 260, damping: 26, mass: 0.55 });
  const cardY = useSpring(0, { stiffness: 340, damping: 28 });
  const cardScale = useSpring(1, { stiffness: 340, damping: 26 });
  const rimAngle = useMotionValue(135);
  const smoothRimAngle = useSpring(rimAngle, { stiffness: 220, damping: 26 });

  const rotateX = useTransform(normY, [-0.5, 0.5], [2.6, -2.6]);
  const rotateY = useTransform(normX, [-0.5, 0.5], [-2.6, 2.6]);
  const watermarkX = useTransform(normX, [-0.5, 0.5], [4.5, -4.5]);
  const watermarkY = useTransform(normY, [-0.5, 0.5], [3.5, -3.5]);
  const sheenShift = useTransform(normX, [-0.5, 0.5], [22, 68]);

  const windowSheenBg = useMotionTemplate`linear-gradient(115deg, rgba(255, 255, 255, 0) ${sheenShift}%, rgba(255, 255, 255, 0.72) calc(${sheenShift}% + 12%), rgba(15, 35, 65, 0.04) calc(${sheenShift}% + 19%), rgba(255, 255, 255, 0) calc(${sheenShift}% + 32%))`;
  const specularHighlightBg = useMotionTemplate`radial-gradient(110px 48px at ${smoothX}px ${smoothY}px, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.32) 44%, rgba(255, 255, 255, 0) 76%)`;
  const rimBg = useMotionTemplate`conic-gradient(from ${smoothRimAngle}deg at 50% 50%, rgba(255, 255, 255, 1) 0deg, rgba(253, 224, 171, 0.72) 16deg, rgba(15, 35, 65, 0.12) 56deg, rgba(255, 255, 255, 0.18) 120deg, rgba(255, 255, 255, 0.94) 176deg, rgba(125, 211, 252, 0.62) 196deg, rgba(15, 35, 65, 0.12) 244deg, rgba(255, 255, 255, 0.20) 316deg, rgba(255, 255, 255, 1) 360deg)`;

  // Morphing Liquid Glass droplet across research interest rows
  const topEdge = useMotionValue(0);
  const bottomEdge = useMotionValue(32);
  const targetHeightMV = useMotionValue(32);
  const dropletLeft = useMotionValue(-6);
  const dropletWidth = useMotionValue(260);
  const dropletPressScale = useSpring(1, { stiffness: 460, damping: 26 });

  const dropletHeight = useTransform([topEdge, bottomEdge], ([t, b]) =>
    Math.max(20, Number(b) - Number(t))
  );
  const stretchRatio = useTransform([dropletHeight, targetHeightMV], ([h, th]) =>
    Math.min(1.42, Math.max(0.88, Number(h) / Math.max(20, Number(th))))
  );
  const dropletScaleX = useTransform([stretchRatio, dropletPressScale], ([r, ps]) =>
    (Number(r) > 1.01 ? Math.max(0.962, 1 / Math.pow(Number(r), 0.14)) : 1) * Number(ps)
  );
  const localDropletX = useTransform(smoothX, (x) => Number(x) - 10);
  const dropletGlintBg = useMotionTemplate`radial-gradient(64px 22px at ${localDropletX}px 2px, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.28) 52%, rgba(255, 255, 255, 0) 85%)`;

  useEffect(() => {
    if (hoveredIndex === null) {
      hasActiveDroplet.current = false;
      return;
    }

    const el = itemRefs.current[hoveredIndex];
    if (!el) return;

    const nextTop = el.offsetTop;
    const nextBottom = el.offsetTop + el.offsetHeight;
    dropletLeft.set(el.offsetLeft);
    dropletWidth.set(el.offsetWidth);
    targetHeightMV.set(el.offsetHeight);

    if (!hasActiveDroplet.current || prefersReducedMotion) {
      hasActiveDroplet.current = true;
      topEdge.jump(nextTop);
      bottomEdge.jump(nextBottom);
      return;
    }

    const dy = nextTop - topEdge.get();
    const leadSpring = { type: 'spring' as const, stiffness: 430, damping: 30, mass: 0.54 };
    const trailSpring = { type: 'spring' as const, stiffness: 220, damping: 24, mass: 0.88 };

    const ctrlTop =
      dy > 1
        ? animate(topEdge, nextTop, trailSpring)
        : animate(topEdge, nextTop, leadSpring);
    const ctrlBottom =
      dy < -1
        ? animate(bottomEdge, nextBottom, trailSpring)
        : animate(bottomEdge, nextBottom, leadSpring);

    return () => {
      ctrlTop.stop();
      ctrlBottom.stop();
    };
  }, [
    hoveredIndex,
    prefersReducedMotion,
    topEdge,
    bottomEdge,
    dropletLeft,
    dropletWidth,
    targetHeightMV,
  ]);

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
    setHoveredIndex(null);
    normX.set(0);
    normY.set(0);
    cardY.set(0);
    cardScale.set(1);
    dropletPressScale.set(1);
  };

  const handlePointerDown = () => {
    if (prefersReducedMotion) return;
    cardScale.set(0.992);
    dropletPressScale.set(0.985);
  };

  const handlePointerUp = () => {
    if (prefersReducedMotion) return;
    cardScale.set(isHovered ? 1.012 : 1);
    dropletPressScale.set(1);
  };

  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="apple-card-liquid-lens"
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.025"
              numOctaves="2"
              seed="9"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.8" result="smooth" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smooth"
              scale="6.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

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
          className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent z-[3]"
        />
        {/* Left luminous optical filament */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 inset-y-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#1e3a5f] via-[#0891b2] to-[#06b6d4] dark:from-sky-400 dark:via-cyan-300 dark:to-indigo-400 shadow-[0_0_10px_rgba(6,182,212,0.32)] z-[3]"
        />
        {/* Inverse depth parallax probability contour watermark */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={prefersReducedMotion ? undefined : { x: watermarkX, y: watermarkY }}
        >
          <ResearchPowerPdfWatermark />
        </motion.div>
        {/* Angled studio window reflection across curved crystal */}
        <motion.span
          aria-hidden="true"
          className="apple-liquid-glass-card-sheen pointer-events-none absolute inset-0 rounded-2xl z-[2]"
          style={{ background: windowSheenBg }}
        />
        {/* Crisp colorless specular glint following cursor */}
        <motion.span
          aria-hidden="true"
          className="apple-liquid-glass-card-sheen pointer-events-none absolute inset-0 rounded-2xl z-[2]"
          style={{ background: specularHighlightBg }}
        />
        {/* High-contrast dual-lobe Fresnel trough + specular bezel rim */}
        <motion.span
          aria-hidden="true"
          className="apple-liquid-glass-card-rim z-[4]"
          style={{ background: rimBg }}
        />

        <div className="relative z-10">
          <h3 className="font-sans font-bold text-[14.5px] tracking-[-0.01em] text-primary pb-2 mb-2 border-b border-[#1e3a5f]/[0.09] dark:border-sky-300/[0.14] flex items-center justify-between">
            <span>{title}</span>
            <span
              aria-hidden="true"
              className="h-[7px] w-[7px] rounded-full bg-gradient-to-tr from-[#1e3a5f] to-[#06b6d4] dark:from-sky-400 dark:to-cyan-300 shadow-[0_0_6px_rgba(6,182,212,0.45)]"
            />
          </h3>
          <div
            ref={listRef}
            className="relative space-y-1"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <motion.div
              aria-hidden="true"
              className={`apple-liquid-glass-item-droplet pointer-events-none absolute overflow-hidden z-[2] transition-opacity duration-200 ${
                hoveredIndex !== null ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                top: topEdge,
                height: dropletHeight,
                left: dropletLeft,
                width: dropletWidth,
                scaleX: dropletScaleX,
              }}
            >
              <span className="apple-liquid-glass-item-lens absolute inset-0 rounded-[inherit]" />
              <motion.span
                className="absolute inset-0 rounded-[inherit]"
                style={{ background: dropletGlintBg }}
              />
            </motion.div>

            {interests.map((interest, index) => (
              <div
                key={index}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                className={`relative z-10 px-2.5 py-1.5 -mx-1.5 rounded-xl text-[12.75px] leading-snug font-medium transition-colors duration-200 ${
                  hoveredIndex === index
                    ? 'text-[#0c1e35] dark:text-white font-semibold'
                    : 'text-[#162d47] dark:text-slate-100'
                }`}
              >
                {interest}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </>
  );
}
