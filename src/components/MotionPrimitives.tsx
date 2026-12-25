import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

/** Smooth paper-sheet entrance mimicking placing an index card onto a desk */
export function PaperReveal({
  children,
  delay = 0,
  tilt = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  tilt?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: tilt }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Subtle self-drawing hand-sketched pencil ellipse around key stats/badges */
export function PencilCircle({
  children,
  color = '#a63a2b',
  delay = 0.28,
  className = '',
}: {
  children: ReactNode;
  color?: string;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`relative inline-flex items-center justify-center px-2.5 py-0.5 ${className}`}>
      <svg
        viewBox="0 0 100 44"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-x-1 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+8px)] overflow-visible"
        aria-hidden="true"
      >
        <motion.path
          d="M52 3C22 1 4 10 4 23C4 35 24 41 53 40C82 39 97 31 96 20C95 9 76 3 44 6"
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 0.85 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
}

/** Animated highlighter marker swipe behind inline text */
export function HighlighterSweep({
  children,
  color = 'rgba(244, 227, 150, 0.85)',
  delay = 0.25,
  className = '',
}: {
  children: ReactNode;
  color?: string;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`relative inline-block whitespace-nowrap ${className}`}>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ backgroundColor: color, transformOrigin: 'left center' }}
        className="pointer-events-none absolute -inset-x-1.5 bottom-0.5 top-[22%] -z-10 rounded-[4px] -rotate-[0.8deg]"
        aria-hidden="true"
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
}

/** Animated count-up number triggered once scrolled into view */
export function CountUpNumber({
  value,
  className = '',
  durationMs = 950,
}: {
  value: number;
  className?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, value, durationMs]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/** Continuous masking-tape marquee ribbon separating sections */
export function TapeMarquee({ items }: { items: string[] }) {
  const repeated = [...items, ...items];
  return (
    <div
      className="marquee-wrap relative overflow-hidden border-y-2 border-[#262421] bg-[#f4e396] py-2.5 shadow-[0_3px_0_rgba(38,36,33,0.12)]"
      aria-label="Core skills ticker"
    >
      <div className="animate-tape-marquee flex w-max items-center gap-6 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-6 font-display text-sm font-semibold tracking-wide text-[#262421] sm:text-[15px]"
          >
            <span>{item}</span>
            <span className="text-[#a63a2b]" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Rotating circular ink rubber stamp that also subtly reacts to scroll */
export function RubberStamp({
  text = 'IIIT KOTA • OSS • CP • 2026 • ',
  center = '2026',
}: {
  text?: string;
  center?: string;
}) {
  const { scrollY } = useScroll();
  const scrollRotate = useTransform(scrollY, [0, 1400], [0, 110]);
  const smoothRotate = useSpring(scrollRotate, { stiffness: 90, damping: 24 });

  return (
    <motion.div
      style={{ rotate: smoothRotate }}
      whileHover={{ scale: 1.08 }}
      className="pointer-events-auto relative h-24 w-24 select-none rounded-full border-2 border-dashed border-[#a63a2b]/70 bg-[#fffdf8]/75 p-1 shadow-[2px_2px_0_rgba(166,58,43,0.2)] backdrop-blur-[1px]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="animate-slow-spin h-full w-full">
        <defs>
          <path
            id="stamp-circle-path"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="#a63a2b"
          fontSize="9.3"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="JetBrains Mono, monospace"
        >
          <textPath href="#stamp-circle-path" startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-sm font-bold text-[#a63a2b]">{center}</span>
        <span className="font-mono text-[8px] font-semibold uppercase tracking-widest text-[#262421]">
          LIVE
        </span>
      </div>
    </motion.div>
  );
}

/** Fixed right-edge vertical flight path with a tiny paper plane tracking scroll */
export function FlightProgressTrack() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const planeTop = useTransform(smooth, [0, 1], ['0%', '100%']);

  return (
    <div
      className="pointer-events-none fixed right-5 top-1/2 z-30 hidden h-52 -translate-y-1/2 flex-col items-center xl:flex"
      aria-hidden="true"
    >
      <span className="mb-2 font-mono text-[9px] uppercase tracking-widest text-[#857e71]">
        top
      </span>
      <div className="relative h-full w-[2px] border-l-2 border-dashed border-[#262421]/20">
        <motion.div
          style={{ scaleY: smooth, transformOrigin: 'top center' }}
          className="absolute -left-[2px] top-0 h-full w-[2px] bg-[#a63a2b]"
        />
        <motion.div
          style={{ top: planeTop }}
          className="absolute -left-[12px] -translate-y-1/2"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6 rotate-[135deg] drop-shadow-[1px_1px_0_rgba(38,36,33,0.3)]"
          >
            <path
              d="M3 11.5L21 4L15 20L11 13.5L3 11.5Z"
              fill="#f4e396"
              stroke="#a63a2b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
      <span className="mt-2 font-mono text-[9px] uppercase tracking-widest text-[#857e71]">
        end
      </span>
    </div>
  );
}
