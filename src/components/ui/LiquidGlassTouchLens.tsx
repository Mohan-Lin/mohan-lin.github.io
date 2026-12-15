'use client';

import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'framer-motion';

const CAPSULE_LENS_PNG_DATA_URI =
  'data:image/png;base64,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';

interface LiquidGlassTouchLensProps {
  active: boolean;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  pressed?: boolean;
  width?: number;
  height?: number;
}

export default function LiquidGlassTouchLens({
  active,
  pointerX,
  pointerY,
  pressed = false,
  width = 76,
  height = 46,
}: LiquidGlassTouchLensProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const lensX = useSpring(pointerX, { stiffness: 360, damping: 28, mass: 0.45 });
  const lensY = useSpring(pointerY, { stiffness: 360, damping: 28, mass: 0.45 });

  const velX = useVelocity(lensX);
  const velY = useVelocity(lensY);

  const centeredX = useTransform(lensX, (x) => x - width / 2);
  const centeredY = useTransform(lensY, (y) => y - height / 2);

  const stretchX = useTransform([velX, velY], ([vx, vy]) => {
    const sx = 1 + Math.min(0.07, Math.abs(Number(vx)) / 3200);
    const sy = 1 - Math.min(0.04, Math.abs(Number(vy)) / 4200);
    return Math.max(0.95, Math.min(1.07, sx * sy));
  });

  const stretchY = useTransform([velX, velY], ([vx, vy]) => {
    const sy = 1 + Math.min(0.07, Math.abs(Number(vy)) / 3200);
    const sx = 1 - Math.min(0.04, Math.abs(Number(vx)) / 4200);
    return Math.max(0.95, Math.min(1.07, sy * sx));
  });

  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="apple-touch-pill-lens"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={CAPSULE_LENS_PNG_DATA_URI}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="lensMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="11"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <motion.div
        aria-hidden="true"
        className="apple-touch-glass-lens pointer-events-none absolute top-0 left-0 overflow-hidden z-20"
        initial={false}
        animate={{
          opacity: active ? 1 : 0,
          scale: active ? (pressed ? 1.07 : 1) : 0.68,
        }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.22,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          width,
          height,
          x: centeredX,
          y: centeredY,
          scaleX: prefersReducedMotion ? 1 : stretchX,
          scaleY: prefersReducedMotion ? 1 : stretchY,
        }}
      >
        {/* Top curved specular reflection dome matching WWDC pill highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-[2px] h-[36%] rounded-full bg-gradient-to-b from-white/85 via-white/30 to-transparent dark:from-white/35 dark:via-white/10"
        />
        {/* Crisp meniscus rim */}
        <span aria-hidden="true" className="apple-touch-glass-lens-rim" />
      </motion.div>
    </>
  );
}
