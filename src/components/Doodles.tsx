import { motion } from 'framer-motion';

export function PaperPlaneMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 17.5L31 7L22.5 29L16.5 20.5L5 17.5Z"
        fill="#f4e396"
        stroke="#a63a2b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M31 7L16.5 20.5L16.5 27.5L20.5 22.8"
        stroke="#a63a2b"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Self-drawing 6-point hand-sketched terracotta star */
export function StarDoodle({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M20 4L23.8 12.8L33.5 11.8L27.5 19.6L33.2 27.5L23.6 26.8L19.8 35.5L16 26.7L6.5 27.4L12.3 19.6L6.6 11.6L16.2 12.7L20 4Z"
        stroke="#a63a2b"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.2 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.0, delay: 0.25, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Self-drawing double terracotta underline */
export function SketchUnderline({ className = 'w-full h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 14"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M3 6C64 2.5 148 2 277 5.5"
        stroke="#a63a2b"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M12 10.5C82 8 182 8 265 10"
        stroke="#a63a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.72"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.65, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/** Self-drawing squiggly underline */
export function SquiggleUnderline({ className = 'w-full h-2.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 90 10"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M2 6C8 1.5 14 9 20 5C26 1 32 9 38 5C44 1 50 9 56 5C62 1 68 9 74 5C80 1.5 85 7.5 88 5"
        stroke="#a63a2b"
        strokeWidth="2.1"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.75, delay: 0.25, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** Self-drawing curved terracotta arrow */
export function CurvedArrowDoodle({ className = 'h-10 w-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 42" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M88 6C74 2 62 10 56 20C49 32 34 32 10 26"
        stroke="#a63a2b"
        strokeWidth="1.9"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.7, delay: 0.3 }}
      />
      <motion.path
        d="M19 18L9 26L19 34"
        stroke="#a63a2b"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.3, delay: 0.85 }}
      />
    </svg>
  );
}

/** Animated hand-drawn node sketch representing Build -> OSS -> CP loop */
export function ConnectedFlowSketch({ className = 'h-20 w-56' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 68" fill="none" className={className} aria-hidden="true">
      <motion.circle
        cx="30"
        cy="30"
        r="14"
        stroke="#2a4861"
        strokeWidth="1.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.35 }}
      />
      <motion.path
        d="M24 30h12M30 24v12"
        stroke="#2a4861"
        strokeWidth="1.7"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.8 }}
      />

      <motion.circle
        cx="90"
        cy="28"
        r="16"
        stroke="#2a4861"
        strokeWidth="1.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.55 }}
      />
      <motion.path
        d="M83 28l5 5 10-10"
        stroke="#286449"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 1.0 }}
      />

      <motion.circle
        cx="150"
        cy="30"
        r="14"
        stroke="#2a4861"
        strokeWidth="1.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.75 }}
      />
      <motion.path
        d="M144 33l4-6 3 4 5-7"
        stroke="#a63a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay: 1.15 }}
      />

      <motion.path
        d="M46 25C56 17 65 17 72 22"
        stroke="#2a4861"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.9 }}
      />
      <path
        d="M68 18l5 4-6 2"
        stroke="#2a4861"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        d="M108 22C116 17 126 17 134 25"
        stroke="#2a4861"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 1.1 }}
      />
      <path
        d="M129 19l5 6-7-1"
        stroke="#2a4861"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        d="M138 48C108 62 70 62 42 48"
        stroke="#2a4861"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="4 3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.3 }}
      />
      <path
        d="M47 46l-6 2 3 6"
        stroke="#2a4861"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Cute hand-drawn thumbtack / pushpin for pinned org cards */
export function PushPinSvg({ color = '#a63a2b', className = 'h-6 w-6' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <ellipse cx="15.5" cy="17.5" rx="6.5" ry="4" fill="rgba(38,36,33,0.16)" />
      <circle cx="13.5" cy="11.5" r="7" fill={color} stroke="#262421" strokeWidth="1.6" />
      <circle cx="11.5" cy="9.5" r="2" fill="rgba(255,255,255,0.5)" />
      <path d="M13.5 18.5L13.5 23.5" stroke="#262421" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Classic metal binder clip SVG for featured project card */
export function BinderClipSvg({ className = 'h-9 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 14C11 6 14 2 18 2C21 2 22 6 22 14"
        stroke="#5a544b"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M30 14C33 6 30 2 26 2C23 2 22 6 22 14"
        stroke="#5a544b"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="7"
        y="14"
        width="30"
        height="17"
        rx="2.5"
        fill="#262421"
        stroke="#262421"
        strokeWidth="1.5"
      />
      <rect x="9" y="16" width="26" height="4" rx="1" fill="#4f4a43" opacity="0.65" />
    </svg>
  );
}

/** Faint coffee ring stain watermark for subtle desk warmth */
export function CoffeeRingWatermark({ className = 'h-56 w-56' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
      <circle
        cx="100"
        cy="100"
        r="72"
        stroke="#8d6b4c"
        strokeWidth="7"
        strokeOpacity="0.065"
      />
      <circle
        cx="103"
        cy="98"
        r="75"
        stroke="#8d6b4c"
        strokeWidth="2.5"
        strokeOpacity="0.045"
        strokeDasharray="18 8 42 12"
      />
      <circle
        cx="96"
        cy="102"
        r="69"
        stroke="#8d6b4c"
        strokeWidth="3"
        strokeOpacity="0.04"
      />
    </svg>
  );
}
