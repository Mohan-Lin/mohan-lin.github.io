'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

interface ProfilePhotoGlassFrameProps {
  src: string;
  alt: string;
}

export default function ProfilePhotoGlassFrame({
  src,
  alt,
}: ProfilePhotoGlassFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const normX = useSpring(0, { stiffness: 170, damping: 26, mass: 0.9 });
  const normY = useSpring(0, { stiffness: 170, damping: 26, mass: 0.9 });
  const frameY = useSpring(0, { stiffness: 185, damping: 26, mass: 0.88 });
  const frameScale = useSpring(1, { stiffness: 185, damping: 26, mass: 0.88 });
  const rimAngle = useMotionValue(132);
  const smoothRimAngle = useSpring(rimAngle, { stiffness: 190, damping: 26 });

  const rotateX = useTransform(normY, [-0.5, 0.5], [2.4, -2.4]);
  const rotateY = useTransform(normX, [-0.5, 0.5], [-2.4, 2.4]);
  const sheenShift = useTransform(normX, [-0.5, 0.5], [14, 62]);

  const rimBg = useMotionTemplate`conic-gradient(from ${smoothRimAngle}deg at 50% 50%, rgba(255, 255, 255, 1) 0deg, rgba(253, 224, 171, 0.72) 18deg, rgba(15, 35, 65, 0.14) 58deg, rgba(255, 255, 255, 0.18) 122deg, rgba(255, 255, 255, 0.95) 178deg, rgba(125, 211, 252, 0.65) 198deg, rgba(15, 35, 65, 0.14) 246deg, rgba(255, 255, 255, 0.20) 318deg, rgba(255, 255, 255, 1) 360deg)`;
  const surfaceSheenBg = useMotionTemplate`linear-gradient(122deg, rgba(255, 255, 255, 0) ${sheenShift}%, rgba(255, 255, 255, 0.52) calc(${sheenShift}% + 10%), rgba(255, 255, 255, 0.16) calc(${sheenShift}% + 18%), rgba(255, 255, 255, 0) calc(${sheenShift}% + 30%))`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el || prefersReducedMotion) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    normX.set(Math.max(-0.5, Math.min(0.5, mx / Math.max(1, rect.width) - 0.5)));
    normY.set(Math.max(-0.5, Math.min(0.5, my / Math.max(1, rect.height) - 0.5)));

    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    rimAngle.set(Math.round((Math.atan2(my - cy, mx - cx) * 180) / Math.PI + 90));
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (prefersReducedMotion) return;
    frameY.set(-2.5);
    frameScale.set(1.01);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    normX.set(0);
    normY.set(0);
    frameY.set(0);
    frameScale.set(1);
  };

  const handlePointerDown = () => {
    if (prefersReducedMotion) return;
    frameScale.set(0.992);
  };

  const handlePointerUp = () => {
    if (prefersReducedMotion) return;
    frameScale.set(isHovered ? 1.01 : 1);
  };

  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="apple-portrait-edge-lens"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.018"
              numOctaves="2"
              seed="14"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.6" result="smooth" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smooth"
              scale="7"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <motion.div
        ref={frameRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className={`apple-liquid-glass-portrait-frame group relative w-[266px] h-[266px] p-[5px] mx-auto mb-6 rounded-[28px] overflow-hidden select-none ${
          isHovered ? 'is-hovered' : ''
        }`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                y: frameY,
                scale: frameScale,
                transformPerspective: 950,
              }
        }
      >
        {/* Blurred ambient color bleed behind the 5px crystal plinth */}
        <Image
          src={src}
          alt=""
          aria-hidden="true"
          width={256}
          height={256}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl opacity-45 dark:opacity-35"
        />
        {/* Frosted crystal plinth surface */}
        <span
          aria-hidden="true"
          className="apple-liquid-glass-portrait-plinth pointer-events-none absolute inset-0 rounded-[28px] z-[1]"
        />

        {/* Concentric rounded-[23px] crisp portrait inset */}
        <div className="relative z-[2] w-full h-full rounded-[23px] overflow-hidden ring-1 ring-[#1e3a5f]/10 dark:ring-white/15">
          <Image
            src={src}
            alt={alt}
            width={256}
            height={256}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.032] will-change-transform"
            priority
          />
          {/* Outer 7px chamfered optical displacement meniscus ring */}
          <span
            aria-hidden="true"
            className="apple-liquid-glass-portrait-bevel z-[2]"
          />
          {/* Inner curved meniscus highlight & subtle bottom depth shadow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[23px] z-[3] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.88),inset_1px_0_1px_rgba(255,255,255,0.62),inset_0_-2.5px_6px_rgba(15,35,65,0.22)] ring-1 ring-inset ring-white/45 dark:ring-white/18"
          />
          {/* Whisper-soft angled studio glass surface reflection */}
          <motion.span
            aria-hidden="true"
            className="apple-liquid-glass-portrait-sheen pointer-events-none absolute inset-0 rounded-[23px] z-[4]"
            style={{ background: surfaceSheenBg }}
          />
        </div>

        {/* Top horizontal specular crystal hairline on outer plinth */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-7 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent z-[4]"
        />
        {/* Orbiting dual-lobe specular bezel rim */}
        <motion.span
          aria-hidden="true"
          className="apple-liquid-glass-portrait-rim z-[5]"
          style={{ background: rimBg }}
        />
      </motion.div>
    </>
  );
}
