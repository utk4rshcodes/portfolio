import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Award, PencilLine, Search, Star, Trophy, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { CPLogEntry, CPPlatformId } from '../data/types';
import { SquiggleUnderline } from './Doodles';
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
    badgeClass: 'bg-[#fbf0c4] border-[#9a5409] text-[#854707]',
    textClass: 'text-[#854707]',
  },
  codeforces: {
    label: 'Codeforces',
    badgeClass: 'bg-[#e5edf3] border-[#2a4861] text-[#2a4861]',
    textClass: 'text-[#2a4861]',
  },
  codechef: {
    label: 'CodeChef',
    badgeClass: 'bg-[#f8e6e2] border-[#a63a2b] text-[#a63a2b]',
    textClass: 'text-[#a63a2b]',
  },
};

/** Self-drawing SVG sparkline for contest rating progression */
function RatingSparkline({
  points,
  color,
  fillColor,
  isReal = false,
}: {
  points: number[];
  color: string;
  fillColor: string;
  isReal?: boolean;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (points.length < 2) {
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

  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)},${h - 2} L${coords[0].x.toFixed(1)},${h - 2} Z`;

  return (
    <div className="relative mt-4 rounded-lg border border-dashed border-[#262421]/25 bg-[#fffdf8] px-2 pt-2 pb-1">
      <div className="mb-0.5 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-wider text-[#857e71]">
        <span>{isReal ? 'Rating history' : 'Rating trend (sketch)'}</span>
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
          transition={{ duration: 0.6, delay: 0.45 }}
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
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        />
        {coords.map((c, i) => (
          <g key={i}>
            <circle
              cx={c.x}
              cy={c.y}
              r={hoverIdx === i ? 4.5 : 2.6}
              fill={hoverIdx === i ? color : '#fffdf8'}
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
        <span className="font-medium text-[#4e4941]">{label}</span>
        <span className="text-[#262421]">
          <strong>{solved}</strong>
          <span className="text-[#857e71]">/{total}</span>
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-sm border border-[#262421]/65 bg-[#fffdf8]">
        <motion.div
          initial={{ width: '0%' }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
          className="h-full border-r border-[#262421]/40"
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
      className="flex flex-col gap-2.5 p-4 transition-colors hover:bg-[#f4efe2]/65 sm:flex-row sm:items-start sm:justify-between sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <span className="rounded border border-[#262421]/25 bg-[#f1ebdc] px-2 py-0.5 font-mono text-[10px] text-[#4e4941]">
            {entry.kind}
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#262421]">
            {entry.difficulty}
          </span>
          <span className="font-mono text-[11px] text-[#857e71]">· {entry.topic}</span>
        </div>

        <h4 className="mt-2 font-sans text-base font-semibold text-[#262421]">
          <a
            href={entry.url}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#a63a2b] hover:underline"
          >
            {entry.title}
          </a>
        </h4>
        <p className="mt-1 text-sm text-[#5a544b]">{entry.note}</p>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <span className="font-mono text-xs text-[#5a544b]">{entry.date}</span>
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

export function CompetitiveProgramming() {
  const { data, isEditMode, openStudio } = usePortfolio();
  const { cp } = data;
  const [filter, setFilter] = useState<CPFilter>('all');
  const [showAllOpen, setShowAllOpen] = useState(false);

  // Full-page Contest & Upsolve Archive filters
  const [archivePlatform, setArchivePlatform] = useState<CPFilter>('all');
  const [archiveKind, setArchiveKind] = useState<CPKindFilter>('All');
  const [archiveQuery, setArchiveQuery] = useState('');

  useEffect(() => {
    if (!showAllOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAllOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showAllOpen]);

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

  const lcHasReal = Boolean(cp.leetcode.ratingHistory && cp.leetcode.ratingHistory.length >= 2);
  const lcTrend = lcHasReal
    ? cp.leetcode.ratingHistory!
    : cp.leetcode.rating > 0
    ? [
        Math.max(1200, cp.leetcode.rating - 210),
        Math.max(1200, cp.leetcode.rating - 140),
        Math.max(1200, cp.leetcode.rating - 165),
        Math.max(1200, cp.leetcode.rating - 80),
        Math.max(1200, cp.leetcode.rating - 35),
        cp.leetcode.maxRating,
        cp.leetcode.rating,
      ]
    : [];

  const cfHasReal = Boolean(cp.codeforces.ratingHistory && cp.codeforces.ratingHistory.length >= 2);
  const cfTrend = cfHasReal
    ? cp.codeforces.ratingHistory!
    : cp.codeforces.rating > 0
    ? [
        Math.max(800, cp.codeforces.rating - 260),
        Math.max(800, cp.codeforces.rating - 190),
        Math.max(800, cp.codeforces.rating - 110),
        Math.max(800, cp.codeforces.rating - 140),
        Math.max(800, cp.codeforces.rating - 40),
        cp.codeforces.maxRating,
        cp.codeforces.rating,
      ]
    : [];

  const ccHasReal = Boolean(cp.codechef.ratingHistory && cp.codechef.ratingHistory.length >= 2);
  const ccTrend = ccHasReal
    ? cp.codechef.ratingHistory!
    : cp.codechef.rating > 0
    ? [
        Math.max(1100, cp.codechef.rating - 230),
        Math.max(1100, cp.codechef.rating - 150),
        Math.max(1100, cp.codechef.rating - 120),
        Math.max(1100, cp.codechef.rating - 60),
        Math.max(1100, cp.codechef.rating - 25),
        cp.codechef.maxRating,
        cp.codechef.rating,
      ]
    : [];

  return (
    <section
      id="cp"
      className="mx-auto max-w-6xl border-t-2 border-dashed border-[#262421]/18 px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#262421]">
            03 · Competitive Programming Desk
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-[#262421] sm:text-4xl">
            LeetCode, Codeforces &amp; CodeChef —{' '}
            <span className="relative inline-block text-[#a63a2b]">
              <CountUpNumber value={totalSolved} /> solved
              <SquiggleUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
            </span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5a544b] sm:text-base">
            {cp.summaryNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {syncedDate && (
            <span className="rounded-md border border-[#286449]/50 bg-[#e2f2e6] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#286449]">
              Auto-synced · {syncedDate}
            </span>
          )}
          {isEditMode && (
            <button
              type="button"
              onClick={openStudio}
              className="paper-btn-secondary inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              <PencilLine className="h-3.5 w-3.5 text-[#a63a2b]" />
              <span>Update CP Stats</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Platform Index Cards with self-drawing sparklines */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LeetCode */}
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: -0.6 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={{ y: -4, rotate: -0.4 }}
          transition={{ duration: 0.4 }}
          className="paper-card flex flex-col overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between border-b-[1.5px] border-[#262421] bg-[#fbf0c4] px-5 py-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[#262421]">LeetCode</h3>
              <p className="font-mono text-[11px] text-[#785312]">@{cp.leetcode.handle}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded border border-[#854707] bg-[#fffdf8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#854707]">
              <Award className="h-3 w-3" />
              {cp.leetcode.badge}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Rating
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#854707]">
                  <CountUpNumber value={cp.leetcode.rating} />
                </div>
                <div className="font-mono text-[10px] text-[#857e71]">
                  Peak {cp.leetcode.maxRating}
                </div>
              </div>
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Solved
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#262421]">
                  <CountUpNumber value={cp.leetcode.solved} />
                </div>
                <div className="font-mono text-[10px] text-[#857e71]">{cp.leetcode.globalRank}</div>
              </div>
            </div>

            <RatingSparkline
              points={lcTrend}
              color="#9a5409"
              fillColor="rgba(244, 227, 150, 0.42)"
              isReal={lcHasReal}
            />

            <div className="mt-4 space-y-2.5">
              <DifficultyBar
                label="Easy"
                solved={cp.leetcode.easy}
                total={cp.leetcode.easyTotal}
                fillColor="#8dd39f"
                delay={0.05}
              />
              <DifficultyBar
                label="Medium"
                solved={cp.leetcode.medium}
                total={cp.leetcode.mediumTotal}
                fillColor="#f4e396"
                delay={0.14}
              />
              <DifficultyBar
                label="Hard"
                solved={cp.leetcode.hard}
                total={cp.leetcode.hardTotal}
                fillColor="#e6a295"
                delay={0.22}
              />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#262421]/20 pt-3 font-mono text-xs text-[#5a544b]">
              <span>{cp.leetcode.contests} contests</span>
              <a
                href={cp.leetcode.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#854707] hover:underline"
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
          whileHover={{ y: -4, rotate: 0.35 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="paper-card flex flex-col overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between border-b-[1.5px] border-[#262421] bg-[#e5edf3] px-5 py-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[#262421]">Codeforces</h3>
              <p className="font-mono text-[11px] text-[#2a4861]">@{cp.codeforces.handle}</p>
            </div>
            <span className="rounded border border-[#2a4861] bg-[#fffdf8] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#2a4861]">
              {cp.codeforces.rank}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Rating
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#2a4861]">
                  <CountUpNumber value={cp.codeforces.rating} />
                </div>
                <div className="font-mono text-[10px] text-[#857e71]">
                  Max {cp.codeforces.maxRating}
                </div>
              </div>
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Solved
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#262421]">
                  <CountUpNumber value={cp.codeforces.solved} />
                </div>
                <div className="font-mono text-[10px] text-[#857e71]">
                  {cp.codeforces.contests} contests
                </div>
              </div>
            </div>

            <RatingSparkline
              points={cfTrend}
              color="#2a4861"
              fillColor="rgba(42, 72, 97, 0.14)"
              isReal={cfHasReal}
            />

            <div className="mt-4 flex-1 space-y-2.5 rounded-lg border border-dashed border-[#262421]/30 bg-[#f8f4ea] p-3.5 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5a544b]">Current Rank</span>
                <span className="font-semibold text-[#2a4861]">{cp.codeforces.rank}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5a544b]">Peak Rank</span>
                <span className="font-semibold text-[#262421]">{cp.codeforces.maxRank}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5a544b]">Best Contest</span>
                <span className="font-semibold text-[#286449]">{cp.codeforces.bestRank}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#262421]/20 pt-3 font-mono text-xs text-[#5a544b]">
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-[#2a4861]" />
                {cp.codeforces.contests} rounds
              </span>
              <a
                href={cp.codeforces.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#2a4861] hover:underline"
              >
                <span>Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* CodeChef */}
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: -0.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={{ y: -4, rotate: -0.35 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          className="paper-card flex flex-col overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between border-b-[1.5px] border-[#262421] bg-[#f8e6e2] px-5 py-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[#262421]">CodeChef</h3>
              <p className="font-mono text-[11px] text-[#a63a2b]">@{cp.codechef.handle}</p>
            </div>
            <span className="inline-flex items-center gap-0.5 rounded border border-[#a63a2b] bg-[#fffdf8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#a63a2b]">
              {cp.codechef.stars > 0 ? (
                Array.from({ length: Math.min(7, cp.codechef.stars) }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, rotate: -30 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18, delay: 0.2 + i * 0.08 }}
                  >
                    <Star className="h-2.5 w-2.5 fill-[#a63a2b] text-[#a63a2b]" />
                  </motion.span>
                ))
              ) : (
                <span>Unrated</span>
              )}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Rating
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#a63a2b]">
                  <CountUpNumber value={cp.codechef.rating} />
                </div>
                <div className="font-mono text-[10px] text-[#857e71]">
                  Peak {cp.codechef.maxRating}
                </div>
              </div>
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Solved
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#262421]">
                  <CountUpNumber value={cp.codechef.solved} />
                </div>
                <div className="font-mono text-[10px] text-[#857e71]">
                  {cp.codechef.division}
                </div>
              </div>
            </div>

            <RatingSparkline
              points={ccTrend}
              color="#a63a2b"
              fillColor="rgba(166, 58, 43, 0.13)"
              isReal={ccHasReal}
            />

            <div className="mt-4 flex-1 space-y-2.5 rounded-lg border border-dashed border-[#262421]/30 bg-[#f8f4ea] p-3.5 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5a544b]">Stars</span>
                <span className="font-semibold text-[#a63a2b]">
                  {cp.codechef.stars > 0 ? `${cp.codechef.stars}★ Coder` : 'Unrated'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5a544b]">Division</span>
                <span className="font-semibold text-[#262421]">{cp.codechef.division}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5a544b]">Global Rank</span>
                <span className="font-semibold text-[#286449]">{cp.codechef.globalRank}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#262421]/20 pt-3 font-mono text-xs text-[#5a544b]">
              <span>{cp.codechef.contests} contests</span>
              <a
                href={cp.codechef.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#a63a2b] hover:underline"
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
            <h3 className="font-display text-2xl font-bold text-[#262421]">
              Contest &amp; Upsolve Log
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[#857e71]">
              Showing {previewLogs.length} of {filteredLogs.length} entries
            </p>
          </div>

          {visiblePlatformTabs.length > 2 && (
            <div
              className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[#262421] bg-[#ebe4d4] p-1 shadow-[2px_2px_0_#262421]"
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
                      active ? 'text-[#262421]' : 'text-[#5a544b] hover:text-[#262421]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cp-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md border border-[#262421] bg-[#f4e396]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="paper-card overflow-hidden rounded-xl bg-[#fffdf8]">
          {previewLogs.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#5a544b]">
              No entries yet for this platform.
              {isEditMode && (
                <>
                  {' '}Add one in{' '}
                  <button
                    type="button"
                    onClick={openStudio}
                    className="cursor-pointer font-semibold text-[#a63a2b] underline"
                  >
                    Edit Notes
                  </button>
                  .
                </>
              )}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="divide-y divide-dashed divide-[#262421]/20">
                {previewLogs.map((entry) => (
                  <CPLogRow key={entry.id} entry={entry} />
                ))}
              </div>
            </AnimatePresence>
          )}

          {cp.logs.length > PREVIEW_LIMIT && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-[#262421]/25 bg-[#f4efe2] px-5 py-3.5">
              <span className="font-mono text-xs text-[#5a544b]">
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

      {/* Dedicated full-page Contest & Upsolve Archive — hinged notebook page-turn */}
      <AnimatePresence>
        {showAllOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#262421]/35 backdrop-blur-[2px] [perspective:1800px]"
            role="dialog"
            aria-modal="true"
            aria-label="All Contests and Upsolve Logs"
          >
            <motion.div
              initial={{ opacity: 0, rotateY: -18, x: -28 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: 14, x: 32 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="bg-graph-paper notebook-page-turn flex h-full w-full flex-col overflow-hidden"
            >
            <div className="border-b-2 border-[#262421] bg-[#f8f4ea]/95 backdrop-blur-md shadow-[0_3px_0_rgba(38,36,33,0.08)]">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="paper-banner rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#262421]">
                      CP Archive
                    </span>
                    <span className="font-mono text-xs text-[#5a544b]">
                      {archiveLogs.length} of {cp.logs.length} shown
                    </span>
                  </div>
                  <h2 className="mt-1 truncate font-display text-2xl font-bold text-[#262421] sm:text-3xl">
                    All Contests, Problems &amp; Upsolves
                  </h2>
                </div>

                {/* Top-right cross button returning to main landing page */}
                <button
                  type="button"
                  onClick={() => setShowAllOpen(false)}
                  aria-label="Close and return to main page"
                  title="Return to main page (Esc)"
                  className="paper-btn-primary inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl"
                >
                  <X className="h-5 w-5 stroke-[2.5]" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
                <div className="paper-card mb-6 space-y-4 rounded-xl bg-[#fffdf8] p-4 sm:p-5">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1 md:max-w-md">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#857e71]" />
                      <input
                        type="text"
                        value={archiveQuery}
                        onChange={(e) => setArchiveQuery(e.target.value)}
                        placeholder="Search contest, problem, topic, or note..."
                        className="w-full rounded-lg border-[1.5px] border-[#262421]/45 bg-[#f8f4ea] py-2 pl-9 pr-3 text-sm text-[#262421] placeholder-[#857e71] focus:border-[#a63a2b] focus:outline-none"
                      />
                    </div>

                    {visiblePlatformTabs.length > 2 && (
                      <div
                        className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[#262421] bg-[#ebe4d4] p-1"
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
                                  ? 'border border-[#262421] bg-[#f4e396] text-[#262421]'
                                  : 'text-[#5a544b] hover:text-[#262421]'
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
                    <div className="flex flex-wrap items-center gap-1.5 border-t border-dashed border-[#262421]/20 pt-3">
                      <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a544b]">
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
                                ? 'border-[#262421] bg-[#f4e396] font-semibold text-[#262421]'
                                : 'border-[#262421]/25 bg-[#f1ebdc] text-[#4e4941] hover:border-[#262421]'
                            }`}
                          >
                            {kind}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="paper-card overflow-hidden rounded-xl bg-[#fffdf8]">
                  {archiveLogs.length === 0 ? (
                    <div className="px-6 py-12 text-center text-sm text-[#5a544b]">
                      No contests or logs match your search or filters.
                    </div>
                  ) : (
                    <div className="divide-y divide-dashed divide-[#262421]/20">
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
