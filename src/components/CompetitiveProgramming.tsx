import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Award, PencilLine, Search, Star, Trophy, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { CPLogEntry, CPPlatformId } from '../data/types';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import { PencilMathDoodle, SquiggleUnderline } from './Doodles';
import { CountUpNumber } from './MotionPrimitives';

type CPFilter = 'all' | CPPlatformId;
type CPKindFilter = 'All' | CPLogEntry['kind'];

const PREVIEW_LIMIT = 4;
const KIND_FILTERS: CPKindFilter[] = ['All', 'Contest', 'Problem', 'Milestone'];

const PLATFORM_META: Record<
  CPPlatformId,
  { label: string; badgeClass: string; textClass: string }
> = {
  leetcode: {
    label: 'LeetCode',
    badgeClass: 'bg-[var(--badge-yellow-bg)] border-[var(--amber-ink)]/70 text-[var(--amber-ink)]',
    textClass: 'text-[var(--amber-ink)]',
  },
  codeforces: {
    label: 'Codeforces',
    badgeClass: 'bg-[var(--badge-blue-bg)] border-[var(--slate-ink)] text-[var(--slate-ink)]',
    textClass: 'text-[var(--slate-ink)]',
  },
  codechef: {
    label: 'CodeChef',
    badgeClass: 'bg-[var(--badge-red-bg)] border-[var(--terracotta)] text-[var(--terracotta)]',
    textClass: 'text-[var(--terracotta)]',
  },
};

/** Self-drawing SVG sparkline rendered STRICTLY from real rating history (>= 2 points) */
function RatingSparkline({
  points,
  color,
  fillColor,
}: {
  points?: number[];
  color: string;
  fillColor: string;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (!points || points.length < 2) {
    return null;
  }

  const w = 240;
  const h = 58;
  const padX = 8;
  const padY = 10;
  const min = Math.min(...points) - 25;
  const max = Math.max(...points) + 25;

  const coords = points.map((val, i) => {
    const x = padX + (i / (points.length - 1)) * (w - padX * 2);
    const y = h - padY - ((val - min) / (max - min || 1)) * (h - padY * 2);
    return { x, y, val };
  });

  const lineD = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${h - 2} L${coords[0].x.toFixed(1)},${h - 2} Z`;

  return (
    <div className="relative mt-4 rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-2 pt-2 pb-1">
      <div className="mb-0.5 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-wider text-[var(--ink-soft)]">
        <span>Rating history</span>
        <span style={{ color }} className="font-semibold">
          {hoverIdx !== null ? `${points[hoverIdx]}` : `Peak ${Math.max(...points)}`}
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full overflow-visible">
        <motion.path
          d={areaD}
          fill={fillColor}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, delay: 0.35 }}
        />
        <motion.path
          d={lineD}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        {coords.map((c, i) => (
          <g key={i}>
            <circle
              cx={c.x}
              cy={c.y}
              r={hoverIdx === i ? 4.5 : 2.6}
              fill={hoverIdx === i ? color : 'var(--paper-card)'}
              stroke={color}
              strokeWidth="1.8"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function DifficultyBar({
  label,
  solved,
  total,
  fillColor,
  delay = 0,
}: {
  label: string;
  solved: number;
  total: number;
  fillColor: string;
  delay?: number;
}) {
  const pct = total > 0 ? Math.min(100, Math.round((solved / total) * 100)) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
        <span className="font-medium text-[var(--ink-body)]">{label}</span>
        <span className="text-[var(--ink)]">
          <strong>{solved}</strong>
          <span className="text-[var(--ink-soft)]">/{total}</span>
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-sm border border-[var(--ink-border-soft)] bg-[var(--paper-bg)]">
        <motion.div
          initial={{ width: '0%' }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
          className="h-full border-r border-[var(--ink-border-soft)]"
          style={{ backgroundColor: fillColor }}
        />
      </div>
    </div>
  );
}

function CPLogRow({ entry }: { entry: CPLogEntry }) {
  const meta = PLATFORM_META[entry.platform];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-2.5 p-4 transition-colors hover:bg-[var(--paper-hover-row)] sm:flex-row sm:items-start sm:justify-between sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <span className="rounded border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-body)]">
            {entry.kind}
          </span>
          <span className="font-mono text-[11px] font-semibold text-[var(--ink)]">
            {entry.difficulty}
          </span>
          <span className="font-mono text-[11px] text-[var(--ink-soft)]">· {entry.topic}</span>
        </div>

        <h4 className="mt-2 font-sans text-base font-semibold text-[var(--ink)]">
          <a
            href={entry.url}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--terracotta)] hover:underline"
          >
            {entry.title}
          </a>
        </h4>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{entry.note}</p>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <span className="font-mono text-xs text-[var(--ink-muted)]">{entry.date}</span>
        <a
          href={entry.url}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex items-center gap-1 font-mono text-xs font-semibold hover:underline ${meta.textClass}`}
        >
          <span>Open</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.div>
  );
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function CompetitiveProgramming() {
  const { data, isEditMode, openStudio } = usePortfolio();
  const { cp } = data;
  const [filter, setFilter] = useState<CPFilter>('all');
  const [showAllOpen, setShowAllOpen] = useState(false);

  // Full-page Contest & Upsolve Archive filters
  const [archivePlatform, setArchivePlatform] = useState<CPFilter>('all');
  const [archiveKind, setArchiveKind] = useState<CPKindFilter>('All');
  const [archiveQuery, setArchiveQuery] = useState('');

  const archiveModalRef = useRef<HTMLDivElement>(null);
  useModalFocusTrap(showAllOpen, archiveModalRef, () => setShowAllOpen(false));

  const totalSolved = cp.leetcode.solved + cp.codeforces.solved + cp.codechef.solved;
  const filteredLogs =
    filter === 'all' ? cp.logs : cp.logs.filter((entry) => entry.platform === filter);
  const previewLogs = filteredLogs.slice(0, PREVIEW_LIMIT);
  const hiddenCount = Math.max(0, filteredLogs.length - previewLogs.length);

  const visiblePlatformTabs = (
    [
      { id: 'all', label: 'All' },
      { id: 'leetcode', label: 'LeetCode' },
      { id: 'codeforces', label: 'Codeforces' },
      { id: 'codechef', label: 'CodeChef' },
    ] as const
  ).filter((tab) => tab.id === 'all' || cp.logs.some((entry) => entry.platform === tab.id));

  const visibleKindFilters = KIND_FILTERS.filter(
    (kind) => kind === 'All' || cp.logs.some((entry) => entry.kind === kind)
  );

  const archiveLogs = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    return cp.logs.filter((entry) => {
      const matchesPlatform = archivePlatform === 'all' || entry.platform === archivePlatform;
      const matchesKind = archiveKind === 'All' || entry.kind === archiveKind;
      const matchesQuery =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.topic.toLowerCase().includes(q) ||
        entry.difficulty.toLowerCase().includes(q) ||
        entry.note.toLowerCase().includes(q) ||
        entry.platform.toLowerCase().includes(q);
      return matchesPlatform && matchesKind && matchesQuery;
    });
  }, [cp.logs, archivePlatform, archiveKind, archiveQuery]);

  function openArchive() {
    setArchivePlatform(filter);
    setArchiveKind('All');
    setArchiveQuery('');
    setShowAllOpen(true);
  }

  const syncedDate = data.lastSyncedAt
    ? new Date(data.lastSyncedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  const lcHasRealHistory = Boolean(
    cp.leetcode.ratingHistory && cp.leetcode.ratingHistory.length >= 2
  );
  const cfHasRealHistory = Boolean(
    cp.codeforces.ratingHistory && cp.codeforces.ratingHistory.length >= 2
  );
  const ccHasRealHistory = Boolean(
    cp.codechef.ratingHistory && cp.codechef.ratingHistory.length >= 2
  );

  return (
    <section
      id="cp"
      className="mx-auto max-w-6xl border-t-2 border-dashed border-[var(--ink-border-faint)] px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Header + Pencil & Math doodle */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
              03 · Competitive Programming Desk
            </span>
            <PencilMathDoodle className="h-9" />
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
            LeetCode, Codeforces &amp; CodeChef —{' '}
            <span className="relative inline-block text-[var(--terracotta)]">
              <CountUpNumber value={totalSolved} /> solved
              <SquiggleUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
            </span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {cp.summaryNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {syncedDate && (
            <span className="rounded-md border border-[var(--sage-ink)]/55 bg-[var(--badge-green-bg)] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--sage-ink)]">
              Auto-synced · {syncedDate}
            </span>
          )}
          {isEditMode && (
            <button
              type="button"
              onClick={openStudio}
              className="paper-btn-secondary inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              <PencilLine className="h-3.5 w-3.5 text-[var(--terracotta)]" />
              <span>Update CP Stats</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Platform Index Cards */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LeetCode */}
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: -0.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={{ y: -4, rotate: -0.35 }}
          transition={{ duration: 0.4 }}
          className="paper-card flex flex-col overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[var(--ink-border-soft)] bg-[var(--badge-yellow-bg)] px-5 py-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">LeetCode</h3>
              <p className="truncate font-mono text-[11px] text-[var(--amber-ink)]">
                @{cp.leetcode.handle}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--amber-ink)]/70 bg-[var(--paper-card)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--amber-ink)]">
              <Award className="h-3 w-3" />
              {cp.leetcode.badge}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Rating
                </div>
                <div className="mt-0.5 font-display text-xl font-bold text-[var(--amber-ink)] sm:text-2xl">
                  {cp.leetcode.rating > 0 ? (
                    <CountUpNumber value={cp.leetcode.rating} />
                  ) : (
                    'Unrated'
                  )}
                </div>
                <div className="font-mono text-[10px] text-[var(--ink-soft)]">
                  {cp.leetcode.maxRating > 0
                    ? `Peak ${cp.leetcode.maxRating}`
                    : 'No rated contests yet'}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Solved
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[var(--ink)]">
                  <CountUpNumber value={cp.leetcode.solved} />
                </div>
                <div className="truncate font-mono text-[10px] text-[var(--ink-soft)]">
                  {cp.leetcode.globalRank}
                </div>
              </div>
            </div>

            {lcHasRealHistory && (
              <RatingSparkline
                points={cp.leetcode.ratingHistory}
                color="var(--amber-ink)"
                fillColor="rgba(244, 207, 114, 0.25)"
              />
            )}

            <div className="mt-4 flex-1 space-y-2.5">
              <DifficultyBar
                label="Easy"
                solved={cp.leetcode.easy}
                total={cp.leetcode.easyTotal}
                fillColor="#87d6a7"
                delay={0.05}
              />
              <DifficultyBar
                label="Medium"
                solved={cp.leetcode.medium}
                total={cp.leetcode.mediumTotal}
                fillColor="#f4cf72"
                delay={0.14}
              />
              <DifficultyBar
                label="Hard"
                solved={cp.leetcode.hard}
                total={cp.leetcode.hardTotal}
                fillColor="#ff927e"
                delay={0.22}
              />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[var(--ink-border-faint)] pt-3 font-mono text-xs text-[var(--ink-muted)]">
              <span>{pluralize(cp.leetcode.contests, 'contest')}</span>
              <a
                href={cp.leetcode.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--amber-ink)] hover:underline"
              >
                <span>Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Codeforces */}
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: 0.4 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={{ y: -4, rotate: 0.3 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="paper-card flex flex-col overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[var(--ink-border-soft)] bg-[var(--badge-blue-bg)] px-5 py-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">Codeforces</h3>
              <p className="truncate font-mono text-[11px] text-[var(--slate-ink)]">
                @{cp.codeforces.handle}
              </p>
            </div>
            <span className="shrink-0 rounded border border-[var(--slate-ink)] bg-[var(--paper-card)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--slate-ink)]">
              {cp.codeforces.rating > 0 ? cp.codeforces.rank : 'Unrated'}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Rating
                </div>
                <div className="mt-0.5 font-display text-xl font-bold text-[var(--slate-ink)] sm:text-2xl">
                  {cp.codeforces.rating > 0 ? (
                    <CountUpNumber value={cp.codeforces.rating} />
                  ) : (
                    'Unrated'
                  )}
                </div>
                <div className="font-mono text-[10px] text-[var(--ink-soft)]">
                  {cp.codeforces.maxRating > 0
                    ? `Max ${cp.codeforces.maxRating}`
                    : 'No rated rounds yet'}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Solved
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[var(--ink)]">
                  <CountUpNumber value={cp.codeforces.solved} />
                </div>
                <div className="font-mono text-[10px] text-[var(--ink-soft)]">
                  {pluralize(cp.codeforces.contests, 'contest')}
                </div>
              </div>
            </div>

            {cfHasRealHistory ? (
              <RatingSparkline
                points={cp.codeforces.ratingHistory}
                color="var(--slate-ink)"
                fillColor="rgba(141, 194, 235, 0.2)"
              />
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-[var(--ink-soft)]">
                Rating trend graph appears automatically once at least 2 rated contests are
                recorded.
              </div>
            )}

            <div className="mt-4 flex-1 space-y-2.5 rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-bg)] p-3.5 font-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Current Rank</span>
                <span className="font-semibold text-[var(--slate-ink)]">
                  {cp.codeforces.rating > 0 ? cp.codeforces.rank : 'Unrated'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Peak Rank</span>
                <span className="font-semibold text-[var(--ink)]">
                  {cp.codeforces.maxRating > 0 ? cp.codeforces.maxRank : 'Unrated'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Best Contest</span>
                <span className="font-semibold text-[var(--sage-ink)]">
                  {cp.codeforces.bestRank}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[var(--ink-border-faint)] pt-3 font-mono text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-[var(--slate-ink)]" />
                {pluralize(cp.codeforces.contests, 'round')}
              </span>
              <a
                href={cp.codeforces.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--slate-ink)] hover:underline"
              >
                <span>Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* CodeChef */}
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: -0.4 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={{ y: -4, rotate: -0.3 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          className="paper-card flex flex-col overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[var(--ink-border-soft)] bg-[var(--badge-red-bg)] px-5 py-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">CodeChef</h3>
              <p className="truncate font-mono text-[11px] text-[var(--terracotta)]">
                @{cp.codechef.handle}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-[var(--terracotta)] bg-[var(--paper-card)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--terracotta)]">
              {cp.codechef.stars > 0 ? (
                Array.from({ length: Math.min(7, cp.codechef.stars) }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, rotate: -30 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      type: 'spring',
                      stiffness: 450,
                      damping: 18,
                      delay: 0.2 + i * 0.08,
                    }}
                  >
                    <Star className="h-2.5 w-2.5 fill-[var(--terracotta)] text-[var(--terracotta)]" />
                  </motion.span>
                ))
              ) : (
                <span>Unrated</span>
              )}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Rating
                </div>
                <div className="mt-0.5 font-display text-xl font-bold text-[var(--terracotta)] sm:text-2xl">
                  {cp.codechef.rating > 0 ? (
                    <CountUpNumber value={cp.codechef.rating} />
                  ) : (
                    'Unrated'
                  )}
                </div>
                <div className="font-mono text-[10px] text-[var(--ink-soft)]">
                  {cp.codechef.maxRating > 0
                    ? `Peak ${cp.codechef.maxRating}`
                    : 'No rated contests yet'}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Solved
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[var(--ink)]">
                  <CountUpNumber value={cp.codechef.solved} />
                </div>
                <div className="font-mono text-[10px] text-[var(--ink-soft)]">
                  {cp.codechef.division}
                </div>
              </div>
            </div>

            {ccHasRealHistory && (
              <RatingSparkline
                points={cp.codechef.ratingHistory}
                color="var(--terracotta)"
                fillColor="rgba(255, 146, 126, 0.2)"
              />
            )}

            <div className="mt-4 flex-1 space-y-2.5 rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-bg)] p-3.5 font-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Stars</span>
                <span className="font-semibold text-[var(--terracotta)]">
                  {cp.codechef.stars > 0 ? `${cp.codechef.stars}★ Coder` : 'Unrated'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Division</span>
                <span className="font-semibold text-[var(--ink)]">{cp.codechef.division}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-muted)]">Global Rank</span>
                <span className="font-semibold text-[var(--sage-ink)]">
                  {cp.codechef.globalRank}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[var(--ink-border-faint)] pt-3 font-mono text-xs text-[var(--ink-muted)]">
              <span>{pluralize(cp.codechef.contests, 'contest')}</span>
              <a
                href={cp.codechef.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--terracotta)] hover:underline"
              >
                <span>Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Contest & Problem Notebook Log */}
      <div className="mt-12">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Contest &amp; Upsolve Log
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[var(--ink-soft)]">
              Showing {previewLogs.length} of {pluralize(filteredLogs.length, 'entry', 'entries')}
            </p>
          </div>

          {visiblePlatformTabs.length > 2 && (
            <div
              className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-track)] p-1 shadow-[2px_2px_0_var(--ink-shadow)]"
              role="tablist"
              aria-label="Filter CP log by platform"
            >
              {visiblePlatformTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active ? 'text-[#262421]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cp-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="paper-tab-active absolute inset-0 rounded-md"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="paper-card overflow-hidden rounded-xl">
          {previewLogs.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[var(--ink-muted)]">
              No entries yet for this platform.
              {isEditMode && (
                <>
                  {' '}Add one in{' '}
                  <button
                    type="button"
                    onClick={openStudio}
                    className="cursor-pointer font-semibold text-[var(--terracotta)] underline"
                  >
                    Edit Notes
                  </button>
                  .
                </>
              )}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="divide-y divide-dashed divide-[var(--ink-border-faint)]">
                {previewLogs.map((entry) => (
                  <CPLogRow key={entry.id} entry={entry} />
                ))}
              </div>
            </AnimatePresence>
          )}

          {cp.logs.length > PREVIEW_LIMIT && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-5 py-3.5">
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                +{hiddenCount} more {hiddenCount === 1 ? 'entry' : 'entries'} in the archive
              </span>
              <button
                type="button"
                onClick={openArchive}
                className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-display text-sm font-bold"
              >
                <span>Show all contests &amp; logs ({cp.logs.length})</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full-page Contest & Upsolve Archive modal with focus trap */}
      <AnimatePresence>
        {showAllOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[var(--paper-backdrop)] backdrop-blur-[2px] [perspective:1800px]"
            role="dialog"
            aria-modal="true"
            aria-label="All Contests and Upsolve Logs"
          >
            <motion.div
              ref={archiveModalRef}
              tabIndex={-1}
              initial={{ opacity: 0, rotateY: -16, x: -24 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: 12, x: 26 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="bg-graph-paper notebook-page-turn flex h-full w-full flex-col overflow-hidden focus:outline-none"
            >
              <div className="border-b-2 border-[var(--ink-border-soft)] bg-[var(--paper-header)] backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="paper-banner rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                        CP Archive
                      </span>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {archiveLogs.length} of {cp.logs.length} shown
                      </span>
                    </div>
                    <h2 className="mt-1 truncate font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                      All Contests, Problems &amp; Upsolves
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAllOpen(false)}
                    aria-label="Close and return to main page"
                    title="Return to main page (Esc)"
                    className="paper-btn-primary inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
                  >
                    <X className="h-5 w-5 stroke-[2.5]" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
                  <div className="paper-card mb-6 space-y-4 rounded-xl p-4 sm:p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="relative flex-1 md:max-w-md">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />
                        <input
                          type="text"
                          value={archiveQuery}
                          onChange={(e) => setArchiveQuery(e.target.value)}
                          placeholder="Search contest, problem, topic, or note..."
                          className="w-full rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-bg)] py-2 pl-9 pr-3 text-sm text-[var(--ink)] placeholder-[var(--ink-soft)] focus:border-[var(--terracotta)] focus:outline-none"
                        />
                      </div>

                      {visiblePlatformTabs.length > 2 && (
                        <div
                          className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-track)] p-1"
                          role="tablist"
                          aria-label="Filter archive by platform"
                        >
                          {visiblePlatformTabs.map((tab) => {
                            const active = archivePlatform === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setArchivePlatform(tab.id)}
                                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                                  active
                                    ? 'paper-tab-active'
                                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {visibleKindFilters.length > 2 && (
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-dashed border-[var(--ink-border-faint)] pt-3">
                        <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          Kind:
                        </span>
                        {visibleKindFilters.map((kind) => {
                          const active = archiveKind === kind;
                          return (
                            <button
                              key={kind}
                              type="button"
                              onClick={() => setArchiveKind(kind)}
                              className={`cursor-pointer rounded border px-2.5 py-0.5 font-mono text-xs transition-colors ${
                                active
                                  ? 'paper-tab-active font-semibold'
                                  : 'border-[var(--ink-border-faint)] bg-[var(--paper-warm)] text-[var(--ink-body)] hover:border-[var(--ink-border-soft)]'
                              }`}
                            >
                              {kind}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="paper-card overflow-hidden rounded-xl">
                    {archiveLogs.length === 0 ? (
                      <div className="px-6 py-12 text-center text-sm text-[var(--ink-muted)]">
                        No contests or logs match your search or filters.
                      </div>
                    ) : (
                      <div className="divide-y divide-dashed divide-[var(--ink-border-faint)]">
                        {archiveLogs.map((entry) => (
                          <CPLogRow key={entry.id} entry={entry} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
