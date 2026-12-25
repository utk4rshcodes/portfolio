import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { ProjectItem } from '../data/types';

export function ProjectVisual({ variant }: { variant: ProjectItem['visual'] }) {
  if (variant === 'hackathon') {
    return (
      <div className="flex h-full min-h-[12.5rem] w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-warm)] p-3.5 font-mono text-[11px] text-[var(--ink)] sm:p-4">
        {/* Mini browser bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--ink-border-soft)] pb-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--ink-border-soft)] bg-[#e89588]" />
            <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--ink-border-soft)] bg-[#f4cf72]" />
            <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--ink-border-soft)] bg-[#87d6a7]" />
            <span className="ml-1.5 truncate text-[10px] font-semibold text-[var(--ink-muted)]">
              hackodec-bug2.onrender.com
            </span>
          </div>
          <span className="shrink-0 rounded border border-[var(--amber-ink)]/60 bg-[var(--badge-yellow-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--amber-ink)]">
            ★ Winner
          </span>
        </div>

        {/* Mini AegisGuard prompt-injection firewall diagram */}
        <div className="my-2.5 flex flex-1 flex-col justify-center gap-2.5 rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-3 transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[var(--ink)]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--sage-ink)]" />
              <span>AegisGuard Firewall</span>
            </div>
            <span className="rounded bg-[var(--badge-blue-bg)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--slate-ink)]">
              Scanner
            </span>
          </div>

          <div className="flex items-center justify-between gap-1 text-[9px] sm:gap-1.5 sm:text-[10px]">
            <div className="min-w-0 flex-1 rounded border border-[var(--ink-border-soft)] bg-[var(--badge-red-bg)] px-1.5 py-2 text-center font-semibold text-[var(--terracotta)]">
              <div className="truncate">External</div>
              <div className="truncate opacity-80">Input</div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--terracotta)]" />
            <motion.div
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="min-w-0 flex-[1.25] rounded border-[1.5px] border-[var(--sage-ink)] bg-[var(--badge-green-bg)] px-1.5 py-2 text-center font-bold text-[var(--sage-ink)]"
            >
              <div className="truncate">Security</div>
              <div className="truncate opacity-85">Checks</div>
            </motion.div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--sage-ink)]" />
            <div className="min-w-0 flex-1 rounded border border-[var(--ink-border-soft)] bg-[var(--badge-blue-bg)] px-1.5 py-2 text-center font-semibold text-[var(--slate-ink)]">
              <div className="truncate">AI</div>
              <div className="truncate opacity-80">Agent</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 text-[9px] text-[var(--ink-muted)]">
            <span className="rounded border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] px-1.5 py-0.5">
              Scanner
            </span>
            <span className="rounded border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] px-1.5 py-0.5">
              Protected Agent
            </span>
            <span className="rounded border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] px-1.5 py-0.5">
              Benchmark Lab
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--ink-muted)]">
          <span className="truncate">Codec 2026 · team build</span>
          <span className="shrink-0 font-semibold text-[var(--sage-ink)]">live</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[12.5rem] w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-warm)] p-3.5 font-mono text-[11px] text-[var(--ink)] sm:p-4">
      <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--ink-border-soft)] pb-2">
        <span className="truncate font-semibold text-[var(--terracotta)]">DARBAR // CARD GAME</span>
        <span className="shrink-0 rounded border border-[var(--sage-ink)]/60 bg-[var(--badge-green-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--sage-ink)]">
          Live
        </span>
      </div>

      {/* 4 classic Raja-Mantri-Chor-Sipahi parchment chits */}
      <div className="my-2.5 flex flex-1 items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-2.5 py-4 sm:gap-2 sm:px-3">
        {[
          { label: 'Raja', pts: '1000', bg: 'var(--badge-yellow-bg)', rotate: -5 },
          { label: 'Mantri', pts: '800', bg: 'var(--badge-blue-bg)', rotate: 3 },
          { label: 'Sipahi', pts: '500', bg: 'var(--badge-green-bg)', rotate: -2 },
          { label: 'Chor', pts: '0', bg: 'var(--badge-red-bg)', rotate: 5 },
        ].map((chit, i) => (
          <motion.div
            key={chit.label}
            animate={{ y: [0, i % 2 === 0 ? -4 : 3, 0] }}
            transition={{ duration: 2.8 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
            style={{ backgroundColor: chit.bg, rotate: `${chit.rotate}deg` }}
            className="flex h-[4.75rem] min-w-0 flex-1 flex-col items-center justify-center rounded-md border-[1.5px] border-[var(--ink-border-soft)] px-0.5 shadow-[2px_2px_0_var(--ink-shadow)] transition-transform group-hover:scale-105"
          >
            <span className="font-display text-[11px] font-bold text-[var(--ink)] sm:text-xs">
              {chit.label}
            </span>
            <span className="mt-0.5 font-mono text-[9px] text-[var(--ink-muted)]">{chit.pts}</span>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--ink-muted)]">
        <span className="truncate">Pass &amp; Play · Solo Bots · Private Rooms</span>
        <span className="shrink-0 font-semibold text-[var(--slate-ink)]">JS</span>
      </div>
    </div>
  );
}
