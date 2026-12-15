'use client';

import { useEffect, useId, useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'framer-motion';
import { cn } from '@/lib/utils';

const CAPSULE_RIM_LENS_PNG =
  'data:image/png;base64,' +
  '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';

const DEFAULT_MAGNIFICATION = 1.15;

interface LiquidGlassTouchLensProps {
  active: boolean;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  pressed?: boolean;
  width?: number;
  height?: number;
  magnification?: number;
  backdropClassName?: string;
  cardWidth: number;
  cardHeight: number;
  children: React.ReactNode;
}

export default function LiquidGlassTouchLens({
  active,
  pointerX,
  pointerY,
  pressed = false,
  width = 108,
  height = 62,
  magnification = DEFAULT_MAGNIFICATION,
  backdropClassName = 'bg-background',
  cardWidth,
  cardHeight,
  children,
}: LiquidGlassTouchLensProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const rawId = useId();
  const filterId = `apple-touch-pill-lens-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const wasActiveRef = useRef(false);

  const lensX = useSpring(pointerX, { stiffness: 280, damping: 25, mass: 0.52 });
  const lensY = useSpring(pointerY, { stiffness: 280, damping: 25, mass: 0.52 });

  const rawVx = useVelocity(lensX);
  const rawVy = useVelocity(lensY);
  const smoothVx = useSpring(rawVx, { stiffness: 150, damping: 22, mass: 0.6 });
  const smoothVy = useSpring(rawVy, { stiffness: 150, damping: 22, mass: 0.6 });

  const bloomScale = useSpring(0.45, { stiffness: 340, damping: 23, mass: 0.62 });
  const bloomOpacity = useSpring(0, { stiffness: 360, damping: 30 });
  const pressScale = useSpring(1, { stiffness: 420, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (active && !wasActiveRef.current) {
      wasActiveRef.current = true;
      lensX.jump(pointerX.get());
      lensY.jump(pointerY.get());
      smoothVx.jump(0);
      smoothVy.jump(0);
      if (prefersReducedMotion) {
        bloomScale.jump(1);
        bloomOpacity.jump(1);
      } else {
        bloomScale.jump(0.48);
        bloomScale.set(1);
        bloomOpacity.set(1);
      }
    } else if (!active && wasActiveRef.current) {
      wasActiveRef.current = false;
      if (prefersReducedMotion) {
        bloomOpacity.jump(0);
      } else {
        bloomScale.set(0.52);
        bloomOpacity.set(0);
      }
    }
  }, [
    active,
    pointerX,
    pointerY,
    lensX,
    lensY,
    smoothVx,
    smoothVy,
    bloomScale,
    bloomOpacity,
    prefersReducedMotion,
  ]);

  useEffect(() => {
    pressScale.set(!prefersReducedMotion && pressed ? 1.11 : 1);
  }, [pressed, pressScale, prefersReducedMotion]);

  const stretchX = useTransform([smoothVx, smoothVy], ([vx, vy]) => {
    const ax = Math.min(0.11, Math.abs(Number(vx)) / 2200);
    const ay = Math.min(0.11, Math.abs(Number(vy)) / 2200);
    return (1 + ax) / (1 + ay * 0.52);
  });

  const stretchY = useTransform([smoothVx, smoothVy], ([vx, vy]) => {
    const ax = Math.min(0.11, Math.abs(Number(vx)) / 2200);
    const ay = Math.min(0.11, Math.abs(Number(vy)) / 2200);
    return (1 + ay) / (1 + ax * 0.52);
  });

  const finalScaleX = useTransform(
    [bloomScale, pressScale, stretchX],
    ([b, p, sx]) => Number(b) * Number(p) * (prefersReducedMotion ? 1 : Number(sx))
  );

  const finalScaleY = useTransform(
    [bloomScale, pressScale, stretchY],
    ([b, p, sy]) => Number(b) * Number(p) * (prefersReducedMotion ? 1 : Number(sy))
  );

  const tiltRotate = useTransform([smoothVx, smoothVy], ([vx, vy]) =>
    prefersReducedMotion
      ? 0
      : Math.max(-4, Math.min(4, (Number(vx) * Number(vy)) / 95000))
  );

  const centeredX = useTransform(lensX, (x) => x - width / 2);
  const centeredY = useTransform(lensY, (y) => y - height / 2);
  const innerOffsetX = useTransform(lensX, (x) => width / 2 - x * magnification);
  const innerOffsetY = useTransform(lensY, (y) => height / 2 - y * magnification);

  const shadowX = useTransform(
    [centeredX, smoothVx],
    ([cx, vx]) => Number(cx) + Math.max(-4, Math.min(4, -Number(vx) / 340))
  );
  const shadowY = useTransform(
    [centeredY, smoothVy],
    ([cy, vy]) => Number(cy) + 4 + Math.max(-3, Math.min(3, -Number(vy) / 380))
  );

  const rimAngle = useTransform([smoothVx, smoothVy], ([vx, vy]) =>
    135 + Math.max(-38, Math.min(38, (Number(vx) - Number(vy)) / 32))
  );
  const rimBg = useMotionTemplate`conic-gradient(from ${rimAngle}deg at 50% 50%, rgba(255, 255, 255, 0.96) 0deg, rgba(255, 255, 255, 0.22) 64deg, rgba(15, 23, 42, 0.08) 120deg, rgba(255, 255, 255, 0.88) 182deg, rgba(255, 255, 255, 0.20) 248deg, rgba(15, 23, 42, 0.08) 304deg, rgba(255, 255, 255, 0.96) 360deg)`;

  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id={filterId}
            filterUnits="objectBoundingBox"
            primitiveUnits="objectBoundingBox"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={CAPSULE_RIM_LENS_PNG}
              x="0"
              y="0"
              width="1"
              height="1"
              preserveAspectRatio="none"
              result="lensMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="0.19"
              xChannelSelector="R"
              yChannelSelector="G"
              result="dispR"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="0.23"
              xChannelSelector="R"
              yChannelSelector="G"
              result="dispG"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="0.27"
              xChannelSelector="R"
              yChannelSelector="G"
              result="dispB"
            />
            <feColorMatrix
              in="dispR"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="onlyR"
            />
            <feColorMatrix
              in="dispG"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="onlyG"
            />
            <feColorMatrix
              in="dispB"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="onlyB"
            />
            <feBlend in="onlyR" in2="onlyG" mode="screen" result="rg" />
            <feBlend in="rg" in2="onlyB" mode="screen" result="rgb" />
            <feColorMatrix in="rgb" type="saturate" values="1.22" />
          </filter>
        </defs>
      </svg>

      {/* Velocity-lagging floating elevation shadow */}
      <motion.div
        aria-hidden="true"
        className="apple-touch-glass-lens-shadow pointer-events-none absolute top-0 left-0 z-[19]"
        style={{
          width,
          height,
          x: shadowX,
          y: shadowY,
          opacity: bloomOpacity,
          scaleX: finalScaleX,
          scaleY: finalScaleY,
          rotate: tiltRotate,
        }}
      />

      {/* Color-adaptive optical refraction capsule lens */}
      <motion.div
        aria-hidden="true"
        className="apple-touch-glass-lens pointer-events-none absolute top-0 left-0 overflow-hidden z-20"
        style={{
          width,
          height,
          x: centeredX,
          y: centeredY,
          opacity: bloomOpacity,
          scaleX: finalScaleX,
          scaleY: finalScaleY,
          rotate: tiltRotate,
        }}
      >
        <div
          className={cn('absolute inset-0 overflow-hidden', backdropClassName)}
          style={{ filter: `url(#${filterId})` }}
        >
          <motion.div
            className="origin-top-left"
            style={{
              width: Math.max(1, cardWidth),
              height: Math.max(1, cardHeight),
              x: innerOffsetX,
              y: innerOffsetY,
              scale: magnification,
            }}
          >
            {children}
          </motion.div>
        </div>

        {/* Colorless curved meniscus edge sheen */}
        <span
          aria-hidden="true"
          className="apple-touch-glass-lens-meniscus pointer-events-none absolute inset-0 rounded-full"
        />
        {/* Dynamic colorless specular rim */}
        <motion.span
          aria-hidden="true"
          className="apple-touch-glass-lens-rim"
          style={{ background: rimBg }}
        />
      </motion.div>
    </>
  );
}
