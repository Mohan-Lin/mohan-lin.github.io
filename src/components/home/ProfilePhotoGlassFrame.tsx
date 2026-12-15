'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';

interface ProfilePhotoGlassFrameProps {
  src: string;
  alt: string;
}

export default function ProfilePhotoGlassFrame({
  src,
  alt,
}: ProfilePhotoGlassFrameProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      whileHover={prefersReducedMotion ? undefined : { y: -2.5, scale: 1.012 }}
      transition={{ type: 'spring', stiffness: 185, damping: 26, mass: 0.88 }}
      className="apple-liquid-glass-portrait-frame group relative w-64 h-64 mx-auto mb-6 rounded-[22px] overflow-hidden"
    >
      <Image
        src={src}
        alt={alt}
        width={256}
        height={256}
        className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] will-change-transform"
        priority
      />
      {/* Slim Liquid Glass specular edge directly along the portrait boundary */}
      <span
        aria-hidden="true"
        className="apple-liquid-glass-portrait-edge z-[2]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[22px] z-[3] shadow-[inset_0_1px_0.75px_rgba(255,255,255,0.65),inset_0_-1px_2px_rgba(15,35,65,0.16)]"
      />
    </motion.div>
  );
}
