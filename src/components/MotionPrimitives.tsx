import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Award, X } from 'lucide-react';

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
  color = 'var(--terracotta)',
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
          whileInView={{ pathLength: 1, opacity: 0.9 }}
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
  color = 'var(--highlight-yellow)',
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
  durationMs = 900,
}: {
  value: number;
  className?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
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
  }, [inView, value, durationMs, prefersReduced]);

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
      className="marquee-wrap relative overflow-hidden border-y-2 border-[var(--ink)] bg-[var(--badge-yellow-bg)] py-2.5 shadow-[0_3px_0_var(--ink-shadow-soft)]"
      aria-label="Core skills ticker"
    >
      <div className="animate-tape-marquee flex w-max items-center gap-6 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-6 font-display text-sm font-semibold tracking-wide text-[var(--ink)] sm:text-[15px]"
          >
            <span>{item}</span>
            <span className="text-[var(--terracotta)]" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

const EXPLORER_KEY = 'notebook_explorer_unlocked';

/** Rotating circular ink rubber stamp — EASTER EGG A: click 3 times to unlock Notebook Explorer */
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

  const [taps, setTaps] = useState(0);
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return window.localStorage.getItem(EXPLORER_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showBadge, setShowBadge] = useState(false);

  function handleTap() {
    if (unlocked) {
      setShowBadge((prev) => !prev);
      return;
    }
    const next = taps + 1;
    setTaps(next);
    if (next >= 3) {
      setUnlocked(true);
      setShowBadge(true);
      try {
        window.localStorage.setItem(EXPLORER_KEY, '1');
      } catch {
        // ignore
      }
    }
  }

  return (
    <div className="relative flex flex-col items-center">
      <motion.button
        type="button"
        onClick={handleTap}
        style={{ rotate: smoothRotate }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        aria-label={
          unlocked
            ? 'Notebook Explorer badge unlocked — toggle display'
            : `2026 notebook stamp (${taps} of 3 taps)`
        }
        className="pointer-events-auto relative h-24 w-24 cursor-pointer select-none rounded-full border-2 border-dashed border-[var(--terracotta)]/75 bg-[var(--paper-card)]/90 p-1 shadow-[2px_2px_0_var(--ink-shadow-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
      >
        <svg viewBox="0 0 100 100" className="animate-slow-spin h-full w-full">
          <defs>
            <path
              id="stamp-circle-path"
              d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
            />
          </defs>
          <text
            fill="var(--terracotta)"
            fontSize="9.1"
            fontWeight="700"
            letterSpacing="1.5"
            fontFamily="JetBrains Mono, monospace"
          >
            <textPath href="#stamp-circle-path" startOffset="0%">
              {text}
            </textPath>
          </text>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-sm font-bold text-[var(--terracotta)]">{center}</span>
          <span className="font-mono text-[8px] font-semibold uppercase tracking-widest text-[var(--ink)]">
            {unlocked ? '★' : 'LIVE'}
          </span>
        </div>
      </motion.button>

      {/* Subtle tap progress dots before unlocking */}
      {!unlocked && taps > 0 && (
        <div className="mt-1.5 flex items-center gap-1" aria-hidden="true">
          {[1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`h-1.5 w-1.5 rounded-full border border-[var(--terracotta)] transition-colors ${
                taps >= dot ? 'bg-[var(--terracotta)]' : 'bg-transparent'
              }`}
            />
          ))}
        </div>
      )}

      {/* Collectible Notebook Explorer badge */}
      <AnimatePresence>
        {showBadge && (
          <motion.div
            initial={{ opacity: 0, scale: 0.78, y: -6, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.85, y: -4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="sticky-note absolute top-full right-0 z-30 mt-3 w-52 rounded-md p-3 text-left"
            role="status"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Award className="h-4 w-4 shrink-0 text-[var(--sticky-accent)]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--sticky-label)]">
                  Achievement
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowBadge(false)}
                aria-label="Dismiss badge"
                className="cursor-pointer rounded p-0.5 text-[var(--sticky-text)] opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 font-display text-sm font-bold text-[var(--sticky-text)]">
              Notebook Explorer
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[var(--sticky-sub)]">
              Found the secret stamp! Keep poking around — there&apos;s a bug &amp; a plane too.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** EASTER EGG C: Clickable secret paper plane that flies across the screen with a dotted trail */
export function SecretPaperPlaneButton({ className = '' }: { className?: string }) {
  const [flightId, setFlightId] = useState(0);
  const prefersReduced = useReducedMotion();

  function launchPlane() {
    setFlightId((prev) => prev + 1);
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={launchPlane}
        whileHover={{ y: -3, x: 3, rotate: -10 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Launch secret paper plane across screen"
        title="Psst — click to fly"
        className={`inline-flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-1.5 text-[var(--terracotta)] transition-colors hover:border-[var(--terracotta)] hover:bg-[var(--badge-yellow-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] ${className}`}
      >
        <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M3 14.5L25 5L18.5 23L13 16.5L3 14.5Z"
            fill="var(--sticky-bg)"
            stroke="var(--terracotta)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M25 5L13 16.5"
            stroke="var(--terracotta)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.button>

      <AnimatePresence>
        {flightId > 0 && (
          <motion.div
            key={flightId}
            className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.8 : 2.6, times: [0, 0.72, 1] }}
            onAnimationComplete={() => setFlightId(0)}
            aria-hidden="true"
          >
            {/* Hand-drawn dotted trail across the viewport */}
            <svg
              viewBox="0 0 1000 320"
              fill="none"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-[26vh] h-48 w-full sm:h-64"
            >
              <motion.path
                d="M -20 250 C 180 230, 260 60, 470 140 C 660 210, 770 80, 1030 60"
                stroke="var(--terracotta)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="10 12"
                initial={{ pathLength: prefersReduced ? 1 : 0, opacity: 0.75 }}
                animate={{ pathLength: 1, opacity: 0 }}
                transition={{ duration: prefersReduced ? 0.8 : 2.5, ease: 'easeInOut' }}
              />
            </svg>

            {/* Flying plane sprite */}
            <motion.div
              className="absolute top-[26vh]"
              initial={
                prefersReduced
                  ? { left: '50%', top: '32vh', opacity: 0 }
                  : { left: '-6%', top: 'calc(26vh + 170px)', rotate: -14, scale: 0.9 }
              }
              animate={
                prefersReduced
                  ? { left: '50%', top: '32vh', opacity: [0, 1, 0] }
                  : {
                      left: ['-6%', '25%', '48%', '74%', '108%'],
                      top: [
                        'calc(26vh + 170px)',
                        'calc(26vh + 34px)',
                        'calc(26vh + 86px)',
                        'calc(26vh + 52px)',
                        'calc(26vh + 18px)',
                      ],
                      rotate: [-16, -24, 16, -18, -8],
                      scale: [0.9, 1.15, 1.05, 1.12, 0.95],
                    }
              }
              transition={{ duration: prefersReduced ? 0.8 : 2.0, ease: [0.22, 1, 0.36, 1] }}
            >
              <svg viewBox="0 0 42 42" fill="none" className="h-10 w-10 drop-shadow-[2px_4px_0_rgba(0,0,0,0.28)] sm:h-12 sm:w-12">
                <path
                  d="M4 21L38 7L27 35L19 24L4 21Z"
                  fill="var(--sticky-bg)"
                  stroke="var(--terracotta)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M38 7L19 24V31L23.5 26.5"
                  stroke="var(--terracotta)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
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
      <span className="mb-2 font-mono text-[9px] uppercase tracking-widest text-[var(--ink-soft)]">
        top
      </span>
      <div className="relative h-full w-[2px] border-l-2 border-dashed border-[var(--ink-border-soft)]">
        <motion.div
          style={{ scaleY: smooth, transformOrigin: 'top center' }}
          className="absolute -left-[2px] top-0 h-full w-[2px] bg-[var(--terracotta)]"
        />
        <motion.div style={{ top: planeTop }} className="absolute -left-[12px] -translate-y-1/2">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6 rotate-[135deg] drop-shadow-[1px_1px_0_rgba(0,0,0,0.3)]"
          >
            <path
              d="M3 11.5L21 4L15 20L11 13.5L3 11.5Z"
              fill="var(--sticky-bg)"
              stroke="var(--terracotta)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
      <span className="mt-2 font-mono text-[9px] uppercase tracking-widest text-[var(--ink-soft)]">
        end
      </span>
    </div>
  );
}
