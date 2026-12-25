import { motion } from 'framer-motion';

export function PaperPlaneMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 17.5L31 7L22.5 29L16.5 20.5L5 17.5Z"
        fill="var(--sticky-bg)"
        stroke="var(--terracotta)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M31 7L16.5 20.5L16.5 27.5L20.5 22.8"
        stroke="var(--terracotta)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Hand-drawn animated Sun / Moon toggle icon */
export function HandDrawnThemeIcon({ isDark }: { isDark: boolean }) {
  return (
    <motion.svg
      key={isDark ? 'moon' : 'sun'}
      viewBox="0 0 28 28"
      fill="none"
      className="h-5 w-5"
      initial={{ rotate: isDark ? -40 : 40, scale: 0.75, opacity: 0.4 }}
      animate={{ rotate: 0, scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      aria-hidden="true"
    >
      {isDark ? (
        <>
          <path
            d="M19.8 17.6A7.6 7.6 0 0 1 10.6 7.2a7.8 7.8 0 1 0 9.2 10.4Z"
            fill="#F4CF72"
            stroke="#F4EBDD"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="7.5" r="1.2" fill="#F4CF72" />
          <path d="M23 11.2v2M22 12.2h2" stroke="#FF927E" strokeWidth="1.3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle
            cx="14"
            cy="14"
            r="5.2"
            fill="#F4CF72"
            stroke="#262421"
            strokeWidth="1.7"
          />
          <path
            d="M14 3.5v2.4M14 22.1v2.4M3.5 14h2.4M22.1 14h2.4M6.6 6.6l1.7 1.7M19.7 19.7l1.7 1.7M21.4 6.6l-1.7 1.7M8.3 19.7l-1.7 1.7"
            stroke="#a63a2b"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )}
    </motion.svg>
  );
}

/** Self-drawing 6-point hand-sketched terracotta star */
export function StarDoodle({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M20 4L23.8 12.8L33.5 11.8L27.5 19.6L33.2 27.5L23.6 26.8L19.8 35.5L16 26.7L6.5 27.4L12.3 19.6L6.6 11.6L16.2 12.7L20 4Z"
        stroke="var(--terracotta)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.25 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.95, delay: 0.2, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Tiny blinking 4-point sparkle star */
export function TinyBlinkStar({
  color = 'var(--terracotta)',
  className = 'h-4 w-4',
  delay = '0s',
}: {
  color?: string;
  className?: string;
  delay?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={`animate-twinkle pointer-events-none ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <path
        d="M10 1.5L11.8 8.2L18.5 10L11.8 11.8L10 18.5L8.2 11.8L1.5 10L8.2 8.2L10 1.5Z"
        fill={color}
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
        stroke="var(--terracotta)"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M12 10.5C82 8 182 8 265 10"
        stroke="var(--terracotta)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.72"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.65, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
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
        stroke="var(--terracotta)"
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
        stroke="var(--terracotta)"
        strokeWidth="1.9"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.7, delay: 0.3 }}
      />
      <motion.path
        d="M19 18L9 26L19 34"
        stroke="var(--terracotta)"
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

/** Small hand-drawn terminal doodle near the hero code editor */
export function TerminalDoodle({ className = 'h-9 w-12' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 48 36"
      fill="none"
      whileHover={{ rotate: -6, scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="4"
        width="42"
        height="28"
        rx="4"
        fill="var(--paper-card)"
        stroke="var(--ink)"
        strokeWidth="1.9"
      />
      <path d="M3 11.5h42" stroke="var(--ink)" strokeWidth="1.5" />
      <circle cx="8" cy="7.8" r="1.4" fill="var(--terracotta)" />
      <circle cx="13" cy="7.8" r="1.4" fill="var(--sticky-bg)" />
      <circle cx="18" cy="7.8" r="1.4" fill="var(--sage-ink)" />
      <path
        d="M10 18l5 3.5-5 3.5"
        stroke="var(--terracotta)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 25h9"
        stroke="var(--slate-ink)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

/** Tiny hand-drawn bug doodle (doubles as Open Source Easter Egg B) */
export function WalkingBugDoodle({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      {/* Antennae */}
      <path
        d="M14.5 10C13 6.5 10.5 5.5 9 5.5M21.5 10C23 6.5 25.5 5.5 27 5.5"
        stroke="var(--ink)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Legs */}
      <path
        d="M11 16L5.5 14M10.5 20.5H5M11.5 25L6.5 27.5M25 16L30.5 14M25.5 20.5H31M24.5 25L29.5 27.5"
        stroke="var(--ink)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Head */}
      <path
        d="M13 13C13 10.2 15.2 9 18 9C20.8 9 23 10.2 23 13"
        fill="var(--ink)"
        stroke="var(--ink)"
        strokeWidth="1.4"
      />
      {/* Shell */}
      <ellipse
        cx="18"
        cy="21"
        rx="7.5"
        ry="9"
        fill="var(--terracotta)"
        stroke="var(--ink)"
        strokeWidth="1.8"
      />
      <path d="M18 12.5v17" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="14.5" cy="18.5" r="1.2" fill="var(--ink)" />
      <circle cx="21.5" cy="23.5" r="1.2" fill="var(--ink)" />
    </svg>
  );
}

/** Small hand-drawn trophy doodle beside AegisGuard */
export function TrophyDoodle({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 36 36"
      fill="none"
      whileHover={{ rotate: [-5, 5, 0], scale: 1.12 }}
      transition={{ duration: 0.45 }}
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 8h14v9a7 7 0 0 1-14 0V8Z"
        fill="var(--sticky-bg)"
        stroke="var(--ink)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M11 11H7.5a3.5 3.5 0 0 0 3.5 5M25 11h3.5a3.5 3.5 0 0 1-3.5 5"
        stroke="var(--ink)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M18 24v5M12.5 29h11"
        stroke="var(--terracotta)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M15.5 14l1.5 1.8 3.5-3.3" stroke="#262421" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  );
}

/** Folded paper chit doodle beside Darbar Game */
export function FoldedChitDoodle({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 36 36"
      fill="none"
      whileHover={{ rotate: 10, scale: 1.12 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 9h14l6 6v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2Z"
        fill="var(--badge-blue-bg)"
        stroke="var(--ink)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M22 9v6h6"
        fill="var(--paper-card)"
        stroke="var(--ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M11 19h12M11 23.5h8"
        stroke="var(--terracotta)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

/** Small hand-drawn pencil and math doodle near Competitive Programming */
export function PencilMathDoodle({ className = 'h-12 w-36' }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 42 42" fill="none" className="h-9 w-9 shrink-0">
        <path
          d="M10 32l3-9L28 8l6 6-15 15-9 3Z"
          fill="var(--sticky-bg)"
          stroke="var(--ink)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M24 12l6 6" stroke="var(--ink)" strokeWidth="1.6" />
        <path d="M10 32l4.5-1.5-3-3L10 32Z" fill="var(--terracotta)" />
      </svg>
      <div className="font-hand text-xs leading-tight text-[var(--ink-soft)]">
        <div className="font-semibold text-[var(--slate-ink)]">O(n log n)</div>
        <div>Σ solve++</div>
      </div>
    </motion.div>
  );
}

/** Classic bent wire paper clip SVG for Featured Contributions cards */
export function PaperClipSvg({ className = 'h-9 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 44" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 31V11a5 5 0 0 1 10 0v22a7 7 0 0 1-14 0V14"
        stroke="var(--clip-wire)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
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
        stroke="var(--slate-ink)"
        strokeWidth="1.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.35 }}
      />
      <motion.path
        d="M24 30h12M30 24v12"
        stroke="var(--slate-ink)"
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
        stroke="var(--slate-ink)"
        strokeWidth="1.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.55 }}
      />
      <motion.path
        d="M83 28l5 5 10-10"
        stroke="var(--sage-ink)"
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
        stroke="var(--slate-ink)"
        strokeWidth="1.9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.75 }}
      />
      <motion.path
        d="M144 33l4-6 3 4 5-7"
        stroke="var(--terracotta)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay: 1.15 }}
      />

      <motion.path
        d="M46 25C56 17 65 17 72 22"
        stroke="var(--slate-ink)"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.9 }}
      />
      <path
        d="M68 18l5 4-6 2"
        stroke="var(--slate-ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        d="M108 22C116 17 126 17 134 25"
        stroke="var(--slate-ink)"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 1.1 }}
      />
      <path
        d="M129 19l5 6-7-1"
        stroke="var(--slate-ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        d="M138 48C108 62 70 62 42 48"
        stroke="var(--slate-ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="4 3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.3 }}
      />
      <path
        d="M47 46l-6 2 3 6"
        stroke="var(--slate-ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Cute hand-drawn thumbtack / pushpin for pinned org cards */
export function PushPinSvg({
  color = 'var(--terracotta)',
  className = 'h-6 w-6',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <ellipse cx="15.5" cy="17.5" rx="6.5" ry="4" fill="rgba(0,0,0,0.2)" />
      <circle cx="13.5" cy="11.5" r="7" fill={color} stroke="var(--ink)" strokeWidth="1.6" />
      <circle cx="11.5" cy="9.5" r="2" fill="rgba(255,255,255,0.45)" />
      <path d="M13.5 18.5L13.5 23.5" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Classic metal binder clip SVG for featured project card */
export function BinderClipSvg({ className = 'h-9 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 14C11 6 14 2 18 2C21 2 22 6 22 14"
        stroke="var(--clip-wire)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M30 14C33 6 30 2 26 2C23 2 22 6 22 14"
        stroke="var(--clip-wire)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="7"
        y="14"
        width="30"
        height="17"
        rx="2.5"
        fill="var(--clip-body)"
        stroke="var(--ink)"
        strokeWidth="1.2"
      />
      <rect x="9" y="16" width="26" height="4" rx="1" fill="rgba(255,255,255,0.16)" />
    </svg>
  );
}

/** Faint coffee ring stain watermark for subtle desk warmth */
export function CoffeeRingWatermark({ className = 'h-56 w-56' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className={className}
      style={{ opacity: 'var(--coffee-opacity)' }}
      aria-hidden="true"
    >
      <circle
        cx="100"
        cy="100"
        r="72"
        stroke="var(--coffee-stroke)"
        strokeWidth="7"
        strokeOpacity="0.065"
      />
      <circle
        cx="103"
        cy="98"
        r="75"
        stroke="var(--coffee-stroke)"
        strokeWidth="2.5"
        strokeOpacity="0.045"
        strokeDasharray="18 8 42 12"
      />
      <circle
        cx="96"
        cy="102"
        r="69"
        stroke="var(--coffee-stroke)"
        strokeWidth="3"
        strokeOpacity="0.04"
      />
    </svg>
  );
}
