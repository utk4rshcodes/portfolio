import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BellOff,
  BookOpen,
  Building2,
  ChevronDown,
  CircleDot,
  GitMerge,
  GitPullRequest,
  PencilLine,
  Search,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { OpenSourceRecord, OpenSourceStatus } from '../data/types';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import {
  PushPinSvg,
  TinyBlinkStar,
  WalkingBugDoodle,
} from './Doodles';
import { CountUpNumber, HighlighterSweep, PencilCircle } from './MotionPrimitives';

type FilterStatus = 'All' | OpenSourceStatus;

const STATUS_FILTERS: FilterStatus[] = ['All', 'Merged', 'Open', 'Closed', 'Issue', 'Docs'];
const PIN_COLORS = ['var(--terracotta)', 'var(--slate-ink)', 'var(--sage-ink)'];
const PREVIEW_LIMIT = 4;

interface MergedPRDetail {
  matchUrl: string;
  headline: string;
  technologies?: string[];
  problem?: string;
  solution?: string;
  description?: string;
}

const MERGED_PR_DETAILS: MergedPRDetail[] = [
  {
    matchUrl: 'evolution-data-server/-/merge_requests/306',
    headline: 'Stopped reminders for declined meetings',
    technologies: ['C', 'GLib'],
    problem:
      'Users continued receiving calendar notifications even after declining meeting invitations.',
    solution:
      "Updated reminder scheduling logic to check the attendee's response before triggering notifications.",
  },
  {
    matchUrl: 'riscv-unified-db/pull/3054',
    headline: 'Corrected breakpoint parameters in the RISC-V database',
    description: 'Removed EBREAK-only breakpoint parameters from Sstvala and Shvstvala.',
  },
];

function getMergedDetail(record: OpenSourceRecord): MergedPRDetail | undefined {
  return MERGED_PR_DETAILS.find((d) => record.url.includes(d.matchUrl));
}

function getStatusStyle(status: OpenSourceStatus) {
  switch (status) {
    case 'Merged':
      return {
        bg: 'bg-[var(--badge-green-bg)]',
        border: 'border-[var(--sage-ink)]',
        text: 'text-[var(--sage-ink)]',
        icon: GitMerge,
      };
    case 'Open':
      return {
        bg: 'bg-[var(--badge-yellow-bg)]',
        border: 'border-[var(--amber-ink)]/70',
        text: 'text-[var(--amber-ink)]',
        icon: GitPullRequest,
      };
    case 'Docs':
      return {
        bg: 'bg-[var(--badge-blue-bg)]',
        border: 'border-[var(--slate-ink)]',
        text: 'text-[var(--slate-ink)]',
        icon: BookOpen,
      };
    case 'Closed':
      return {
        bg: 'bg-[var(--badge-gray-bg)]',
        border: 'border-[var(--ink-soft)]',
        text: 'text-[var(--ink-muted)]',
        icon: GitPullRequest,
      };
    case 'Issue':
      return {
        bg: 'bg-[var(--badge-red-bg)]',
        border: 'border-[var(--terracotta)]',
        text: 'text-[var(--terracotta)]',
        icon: CircleDot,
      };
  }
}

function RecordRow({
  record,
  interactiveDetail = false,
  onSelectDetail,
}: {
  record: OpenSourceRecord;
  interactiveDetail?: boolean;
  onSelectDetail?: (record: OpenSourceRecord) => void;
}) {
  const style = getStatusStyle(record.status);
  const Icon = style.icon;
  const detail = interactiveDetail && record.status === 'Merged' ? getMergedDetail(record) : undefined;
  const canOpenDetail = Boolean(interactiveDetail && record.status === 'Merged' && onSelectDetail);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.22 }}
      onClick={canOpenDetail ? () => onSelectDetail?.(record) : undefined}
      onKeyDown={
        canOpenDetail
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectDetail?.(record);
              }
            }
          : undefined
      }
      role={canOpenDetail ? 'button' : undefined}
      tabIndex={canOpenDetail ? 0 : undefined}
      className={`flex flex-col gap-3 p-4 transition-colors hover:bg-[var(--paper-hover-row)] sm:flex-row sm:items-start sm:justify-between sm:p-5 ${
        canOpenDetail
          ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--sage-ink)]'
          : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${style.bg} ${style.border} ${style.text}`}
          >
            <Icon className="h-3 w-3" />
            {record.status}
          </span>
          <span className="font-mono text-xs font-medium text-[var(--slate-ink)]">
            {record.repo} {record.number}
          </span>
          <span className="text-xs text-[var(--ink-soft)]">· {record.org}</span>
          {canOpenDetail && detail && (
            <span className="rounded border border-[var(--sage-ink)]/45 bg-[var(--badge-green-bg)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--sage-ink)]">
              Click for details
            </span>
          )}
        </div>

        <h4 className="mt-2 font-sans text-base font-semibold text-[var(--ink)]">
          {canOpenDetail ? (
            <span className="transition-colors hover:text-[var(--terracotta)]">
              {detail?.headline || record.title}
            </span>
          ) : (
            <a
              href={record.url}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[var(--terracotta)] hover:underline"
            >
              {record.title}
            </a>
          )}
        </h4>

        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          {detail?.description || detail?.problem || record.summary}
        </p>

        {record.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {record.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-body)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <span className="font-mono text-xs text-[var(--ink-muted)]">{record.date}</span>
        <div className="flex items-center gap-3">
          {canOpenDetail && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectDetail?.(record);
              }}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-[var(--sage-ink)] hover:underline"
            >
              <span>Details</span>
            </button>
          )}
          <a
            href={record.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--terracotta)] hover:underline"
          >
            <span>View</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export function OpenSource() {
  const { data, isEditMode, openStudio } = usePortfolio();
  const { openSource } = data;
  const [filter, setFilter] = useState<FilterStatus>('All');
  const [selectedOrg, setSelectedOrg] = useState<string>('All');
  const [showAllOpen, setShowAllOpen] = useState(false);
  const [gnomeStatsOpen, setGnomeStatsOpen] = useState(false);
  const [selectedMergedRecord, setSelectedMergedRecord] = useState<OpenSourceRecord | null>(null);
  const [bugCaught, setBugCaught] = useState(false);

  // Separate state inside the full-page archive view
  const [archiveFilter, setArchiveFilter] = useState<FilterStatus>('All');
  const [archiveOrg, setArchiveOrg] = useState<string>('All');
  const [archiveQuery, setArchiveQuery] = useState('');

  const archiveModalRef = useRef<HTMLDivElement>(null);
  const prDetailModalRef = useRef<HTMLDivElement>(null);

  useModalFocusTrap(showAllOpen && !selectedMergedRecord, archiveModalRef, () => {
    setSelectedMergedRecord(null);
    setShowAllOpen(false);
  });
  useModalFocusTrap(Boolean(selectedMergedRecord), prDetailModalRef, () => {
    setSelectedMergedRecord(null);
  });

  const mergedCount = openSource.records.filter((r) => r.status === 'Merged').length;
  const openCount = openSource.records.filter((r) => r.status === 'Open').length;
  const otherCount = openSource.records.filter(
    (r) => r.status === 'Issue' || r.status === 'Docs' || r.status === 'Closed'
  ).length;

  const visibleStatusFilters = STATUS_FILTERS.filter(
    (status) => status === 'All' || openSource.records.some((r) => r.status === status)
  );

  const filteredRecords = openSource.records.filter((record) => {
    const matchesStatus = filter === 'All' || record.status === filter;
    const matchesOrg = selectedOrg === 'All' || record.org === selectedOrg;
    return matchesStatus && matchesOrg;
  });

  const previewRecords = filteredRecords.slice(0, PREVIEW_LIMIT);
  const hiddenCount = Math.max(0, filteredRecords.length - previewRecords.length);

  const orgOptions = useMemo(() => {
    const names = new Set<string>();
    for (const org of openSource.orgs) names.add(org.name);
    for (const rec of openSource.records) names.add(rec.org);
    return ['All', ...Array.from(names)];
  }, [openSource.orgs, openSource.records]);

  const archiveRecords = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    return openSource.records.filter((record) => {
      const matchesStatus = archiveFilter === 'All' || record.status === archiveFilter;
      const matchesOrg = archiveOrg === 'All' || record.org === archiveOrg;
      const matchesQuery =
        !q ||
        record.title.toLowerCase().includes(q) ||
        record.repo.toLowerCase().includes(q) ||
        record.org.toLowerCase().includes(q) ||
        record.number.toLowerCase().includes(q) ||
        record.tags.some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesOrg && matchesQuery;
    });
  }, [openSource.records, archiveFilter, archiveOrg, archiveQuery]);

  function openArchive(initialStatus?: FilterStatus) {
    setArchiveFilter(initialStatus ?? filter);
    setArchiveOrg(selectedOrg);
    setArchiveQuery('');
    setSelectedMergedRecord(null);
    setShowAllOpen(true);
  }

  const selectedDetail = selectedMergedRecord
    ? getMergedDetail(selectedMergedRecord)
    : undefined;

  return (
    <section
      id="open-source"
      className="mx-auto max-w-6xl border-t-2 border-dashed border-[var(--ink-border-faint)] px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Header + Easter Egg B (Catch the Bug) */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
              02 · Open Source Logbook
            </span>

            {/* Tiny walking bug doodle — EASTER EGG B */}
            <div className="relative">
              <motion.button
                type="button"
                onClick={() => setBugCaught((prev) => !prev)}
                whileHover={{ scale: 1.18, rotate: [0, -10, 10, 0] }}
                whileTap={{ scale: 0.9 }}
                animate={{ x: [0, 3, 0, -2, 0] }}
                transition={{ x: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' } }}
                aria-expanded={bugCaught}
                aria-label="Catch the tiny bug doodle"
                title="Catch the bug!"
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-1 transition-colors hover:border-[var(--terracotta)] hover:bg-[var(--badge-red-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
              >
                <WalkingBugDoodle className="h-6 w-6" />
              </motion.button>

              <AnimatePresence>
                {bugCaught && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92, rotate: -2 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    role="status"
                    className="paper-card absolute left-0 top-full z-30 mt-2.5 w-[min(19rem,calc(100vw-2.5rem))] rounded-xl p-4 sm:w-80"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded border border-[var(--terracotta)]/60 bg-[var(--badge-red-bg)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--terracotta)]">
                        <BellOff className="h-3 w-3" />
                        <span className="line-through decoration-2">Meeting Reminder</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBugCaught(false)}
                        aria-label="Dismiss calendar notification"
                        className="cursor-pointer rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2.5 font-display text-sm font-bold leading-snug text-[var(--ink)]">
                      &ldquo;Declined the meeting. Still got a reminder. Fixed it.&rdquo;
                    </p>
                    <a
                      href="https://gitlab.gnome.org/GNOME/evolution-data-server/-/merge_requests/306"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--sage-ink)] hover:underline"
                    >
                      <span>GNOME/evolution-data-server !306</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <h2 className="mt-3 flex flex-wrap items-center gap-2 font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
            <span>
              Organisations &amp;{' '}
              <HighlighterSweep color="var(--highlight-green)">contributions</HighlighterSweep>
            </span>
            <TinyBlinkStar color="var(--sage-ink)" className="h-4 w-4" delay="0.6s" />
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {openSource.summaryNote}
          </p>
        </div>

        {isEditMode && (
          <button
            type="button"
            onClick={openStudio}
            className="paper-btn-secondary inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <PencilLine className="h-3.5 w-3.5 text-[var(--terracotta)]" />
            <span>Add Org / PR</span>
          </button>
        )}
      </div>

      {/* Summary index cards — clicking Merged PRs opens the archive filtered to Merged */}
      <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {[
          {
            label: openSource.orgs.length === 1 ? 'Organisation' : 'Organisations',
            value: openSource.orgs.length,
            accent: 'text-[var(--slate-ink)]',
          },
          {
            label: mergedCount === 1 ? 'Merged PR / MR' : 'Merged PRs / MRs',
            value: mergedCount,
            accent: 'text-[var(--sage-ink)]',
            circle: true,
            onClick: () => openArchive('Merged'),
          },
          {
            label: openCount === 1 ? 'Open PR / MR' : 'Open PRs / MRs',
            value: openCount,
            accent: 'text-[var(--amber-ink)]',
            onClick: () => openArchive('Open'),
          },
          {
            label: otherCount === 1 ? 'Issue / Closed' : 'Issues & Closed',
            value: otherCount,
            accent: 'text-[var(--terracotta)]',
          },
        ].map((item) => {
          const content = (
            <>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                {item.label}
              </div>
              <div className={`mt-1 font-display text-3xl font-bold ${item.accent}`}>
                {item.circle ? (
                  <PencilCircle color="var(--sage-ink)" delay={0.3}>
                    <CountUpNumber value={item.value} />
                  </PencilCircle>
                ) : (
                  <CountUpNumber value={item.value} />
                )}
              </div>
            </>
          );

          if (item.onClick) {
            return (
              <motion.button
                key={item.label}
                type="button"
                whileHover={{ y: -2 }}
                onClick={item.onClick}
                className="paper-card-warm cursor-pointer rounded-xl p-4 text-left transition-colors hover:border-[var(--sage-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
                title={`View ${item.label} in archive`}
              >
                {content}
              </motion.button>
            );
          }

          return (
            <motion.div
              key={item.label}
              whileHover={{ y: -2 }}
              className="paper-card-warm rounded-xl p-4"
            >
              {content}
            </motion.div>
          );
        })}
      </div>

      {/* Pinned Organisations shelf (GNOME stats tucked inside the GNOME org card!) */}
      <div className="mt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--ink)]">
            <Building2 className="h-5 w-5 text-[var(--terracotta)]" />
            <span>Organisations</span>
          </h3>
          {selectedOrg !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedOrg('All')}
              className="cursor-pointer font-mono text-xs font-semibold text-[var(--terracotta)] underline"
            >
              Clear org filter ({selectedOrg})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {openSource.orgs.map((org, idx) => {
            const isSelected = selectedOrg === org.name;
            const isGnome = org.name.toLowerCase() === 'gnome' && Boolean(openSource.gnome);
            const isGnomeExpanded = isGnome && gnomeStatsOpen;
            const pinColor = PIN_COLORS[idx % PIN_COLORS.length];

            return (
              <motion.div
                key={org.id}
                initial={{ opacity: 0, y: 20, rotate: idx % 2 === 0 ? -1.4 : 1.4 }}
                whileInView={{ opacity: 1, y: 0, rotate: idx % 2 === 0 ? -0.6 : 0.6 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={{ y: -6, rotate: 0, scale: 1.015 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22, delay: idx * 0.04 }}
                className="paper-peel relative pt-2"
              >
                <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2">
                  <PushPinSvg color={pinColor} className="h-7 w-7" />
                </div>

                <div
                  onClick={isGnome ? () => setGnomeStatsOpen((prev) => !prev) : undefined}
                  className={`paper-card flex h-full flex-col rounded-xl p-5 pt-6 transition-colors ${
                    isGnome ? 'cursor-pointer' : ''
                  } ${
                    isSelected || isGnomeExpanded ? 'ring-2 ring-[var(--terracotta)]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-display text-lg font-bold text-[var(--ink)]">
                        {org.name}
                      </h4>
                      <p className="truncate font-mono text-xs text-[var(--ink-muted)]">
                        {org.handle}
                      </p>
                    </div>
                    <span className="paper-tab-active shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide">
                      {org.role}
                    </span>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink-body)]">
                    {org.focus}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-[var(--ink-border-faint)] pt-3 font-mono text-[11px] text-[var(--ink-muted)]">
                    <span>
                      {org.reposCount} {org.reposCount === 1 ? 'repo' : 'repos'} · {org.period}
                    </span>
                    {isGnome && (
                      <button
                        type="button"
                        aria-expanded={isGnomeExpanded}
                        onClick={(e) => {
                          e.stopPropagation();
                          setGnomeStatsOpen((prev) => !prev);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--slate-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--slate-ink)]"
                      >
                        <span>{isGnomeExpanded ? 'Hide stats' : 'GitLab stats'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            isGnomeExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOrg(isSelected ? 'All' : org.name);
                      }}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-[var(--slate-ink)] hover:underline"
                    >
                      {isSelected ? 'Showing logs ✓' : 'Filter logs →'}
                    </button>
                    <a
                      href={org.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--terracotta)] hover:underline"
                    >
                      <span>{org.source === 'gitlab' ? 'GitLab' : 'GitHub'}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Expandable GNOME GitLab Stats Panel — revealed only when clicking the GNOME org card */}
        <AnimatePresence initial={false}>
          {gnomeStatsOpen && openSource.gnome && (
            <motion.div
              initial={{ height: 0, opacity: 0, y: -6 }}
              animate={{ height: 'auto', opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="paper-card mt-6 overflow-hidden rounded-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[var(--ink-border-soft)] bg-[var(--badge-blue-bg)] px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded border border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--slate-ink)]">
                      GitLab
                    </span>
                    <h4 className="font-display text-lg font-bold text-[var(--ink)] sm:text-xl">
                      GNOME Organisation Stats
                    </h4>
                    <span className="font-mono text-xs text-[var(--slate-ink)]">
                      @{openSource.gnome.handle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={openSource.gnome.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="paper-btn-secondary inline-flex items-center gap-1 rounded-md px-3 py-1 font-mono text-[11px] font-semibold"
                    >
                      <span>gitlab.gnome.org</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setGnomeStatsOpen(false)}
                      aria-label="Close GNOME stats"
                      className="paper-btn-secondary inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        {openSource.gnome.totalContributions === 1
                          ? 'Contribution'
                          : 'Contributions'}
                      </div>
                      <div className="mt-0.5 font-display text-2xl font-bold text-[var(--slate-ink)]">
                        <PencilCircle color="var(--slate-ink)" delay={0.15}>
                          <CountUpNumber value={openSource.gnome.totalContributions} />
                        </PencilCircle>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        {openSource.gnome.activeDays === 1 ? 'Active Day' : 'Active Days'}
                      </div>
                      <div className="mt-0.5 font-display text-2xl font-bold text-[var(--sage-ink)]">
                        <CountUpNumber value={openSource.gnome.activeDays} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        {openSource.gnome.mergeRequestsCount === 1 ? 'Recent MR' : 'Recent MRs'}
                      </div>
                      <div className="mt-0.5 font-display text-2xl font-bold text-[var(--terracotta)]">
                        <CountUpNumber value={openSource.gnome.mergeRequestsCount} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--ink-border-faint)] bg-[var(--paper-warm)] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        {openSource.gnome.projects.length === 1 ? 'Project' : 'Projects'}
                      </div>
                      <div className="mt-0.5 font-display text-2xl font-bold text-[var(--ink)]">
                        <CountUpNumber value={openSource.gnome.projects.length} />
                      </div>
                    </div>
                  </div>

                  {openSource.gnome.projects.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        Upstream repos:
                      </span>
                      {openSource.gnome.projects.map((proj) => (
                        <a
                          key={proj}
                          href={`https://gitlab.gnome.org/GNOME/${proj}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border border-[var(--slate-ink)]/35 bg-[var(--badge-blue-bg)] px-2.5 py-0.5 font-mono text-xs text-[var(--slate-ink)] transition-colors hover:bg-[var(--badge-yellow-bg)] hover:text-[var(--ink)]"
                        >
                          GNOME/{proj}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Compact PR preview ledger + Show All button */}
      <div className="mt-12">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Recent PRs, MRs &amp; Issues
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[var(--ink-soft)]">
              Showing {previewRecords.length} of {filteredRecords.length}{' '}
              {filteredRecords.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>

          <div
            className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-track)] p-1 shadow-[2px_2px_0_var(--ink-shadow)]"
            role="tablist"
            aria-label="Filter open source records"
          >
            {visibleStatusFilters.map((status) => {
              const active = filter === status;
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(status)}
                  className={`relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-[#262421]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="oss-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="paper-tab-active absolute inset-0 rounded-md"
                    />
                  )}
                  <span className="relative z-10">{status}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="paper-card overflow-hidden rounded-xl">
          {previewRecords.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[var(--ink-muted)]">
              No records match this filter yet.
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
                {previewRecords.map((record) => (
                  <RecordRow key={record.id} record={record} />
                ))}
              </div>
            </AnimatePresence>
          )}

          {/* Footer Show All bar */}
          {openSource.records.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-5 py-3.5">
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                {hiddenCount > 0
                  ? `+${hiddenCount} more ${hiddenCount === 1 ? 'record' : 'records'} tucked in the archive`
                  : `All ${openSource.records.length} ${
                      openSource.records.length === 1 ? 'record' : 'records'
                    } available in searchable archive view`}
              </span>
              <button
                type="button"
                onClick={() => openArchive()}
                className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-display text-sm font-bold"
              >
                <span>Show all PRs &amp; records ({openSource.records.length})</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full-page Open Source Archive modal with clickable Merged PR details */}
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
            aria-label="All Open Source PRs and Records"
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
              {/* Sticky Archive Header */}
              <div className="border-b-2 border-[var(--ink-border-soft)] bg-[var(--paper-header)] backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="paper-banner rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                        Open Source Archive
                      </span>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {archiveRecords.length} of {openSource.records.length} shown
                      </span>
                    </div>
                    <h2 className="mt-1 truncate font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                      All PRs, MRs &amp; Contributions
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMergedRecord(null);
                      setShowAllOpen(false);
                    }}
                    aria-label="Close and return to main page"
                    title="Return to main page (Esc)"
                    className="paper-btn-primary inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
                  >
                    <X className="h-5 w-5 stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* Scrollable Archive Body */}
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
                          placeholder="Search repo, title, org, #PR, or tag..."
                          className="w-full rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-bg)] py-2 pl-9 pr-3 text-sm text-[var(--ink)] placeholder-[var(--ink-soft)] focus:border-[var(--terracotta)] focus:outline-none"
                        />
                      </div>

                      <div
                        className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-track)] p-1"
                        role="tablist"
                        aria-label="Filter archive by status"
                      >
                        {visibleStatusFilters.map((status) => {
                          const active = archiveFilter === status;
                          return (
                            <button
                              key={status}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setArchiveFilter(status)}
                              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                                active
                                  ? 'paper-tab-active'
                                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--ink-border-faint)] pt-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          Org:
                        </span>
                        {orgOptions.map((orgName) => {
                          const active = archiveOrg === orgName;
                          return (
                            <button
                              key={orgName}
                              type="button"
                              onClick={() => setArchiveOrg(orgName)}
                              className={`cursor-pointer rounded border px-2.5 py-0.5 font-mono text-xs transition-colors ${
                                active
                                  ? 'paper-tab-active font-semibold'
                                  : 'border-[var(--ink-border-faint)] bg-[var(--paper-warm)] text-[var(--ink-body)] hover:border-[var(--ink-border-soft)]'
                              }`}
                            >
                              {orgName}
                            </button>
                          );
                        })}
                      </div>

                      <span className="font-hand text-[11px] text-[var(--sage-ink)]">
                        tip: click any Merged PR for full details
                      </span>
                    </div>
                  </div>

                  <div className="paper-card overflow-hidden rounded-xl">
                    {archiveRecords.length === 0 ? (
                      <div className="px-6 py-12 text-center text-sm text-[var(--ink-muted)]">
                        No records match your search or filters.
                      </div>
                    ) : (
                      <div className="divide-y divide-dashed divide-[var(--ink-border-faint)]">
                        {archiveRecords.map((record) => (
                          <RecordRow
                            key={record.id}
                            record={record}
                            interactiveDetail
                            onSelectDetail={(rec) => setSelectedMergedRecord(rec)}
                          />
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

      {/* Merged PR Detail Modal (opened when clicking a Merged PR inside the Archive) */}
      <AnimatePresence>
        {selectedMergedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedMergedRecord(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[var(--paper-backdrop)] p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="merged-pr-detail-title"
          >
            <motion.div
              ref={prDetailModalRef}
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="paper-card bg-graph-paper relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl p-5 focus:outline-none sm:p-7"
            >
              <button
                type="button"
                onClick={() => setSelectedMergedRecord(null)}
                aria-label="Close PR details"
                className="paper-btn-secondary absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-10">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="merged-stamp inline-flex items-center gap-1 rounded px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest rotate-[-2deg]">
                    <GitMerge className="h-3 w-3" />
                    <span>{selectedMergedRecord.status}</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--slate-ink)]">
                    {selectedMergedRecord.repo} {selectedMergedRecord.number}
                  </span>
                </div>

                <h3
                  id="merged-pr-detail-title"
                  className="mt-3 font-display text-xl font-bold leading-snug text-[var(--ink)] sm:text-2xl"
                >
                  {selectedDetail?.headline || selectedMergedRecord.title}
                </h3>

                <p className="mt-1 font-mono text-xs text-[var(--ink-soft)]">
                  {selectedMergedRecord.org} · Merged record dated {selectedMergedRecord.date}
                </p>
              </div>

              {selectedDetail?.technologies && selectedDetail.technologies.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {selectedDetail.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 space-y-3 text-sm leading-relaxed">
                {selectedDetail?.problem && (
                  <div className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--terracotta)]">
                      Problem
                    </div>
                    <p className="mt-1 text-[var(--ink-body)]">{selectedDetail.problem}</p>
                  </div>
                )}

                {selectedDetail?.solution && (
                  <div className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--sage-ink)]">
                      Solution
                    </div>
                    <p className="mt-1 text-[var(--ink-body)]">{selectedDetail.solution}</p>
                  </div>
                )}

                {selectedDetail?.description && (
                  <div className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--slate-ink)]">
                      Description
                    </div>
                    <p className="mt-1 text-[var(--ink-body)]">{selectedDetail.description}</p>
                  </div>
                )}

                {!selectedDetail && (
                  <div className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--slate-ink)]">
                      Summary
                    </div>
                    <p className="mt-1 text-[var(--ink-body)]">{selectedMergedRecord.summary}</p>
                  </div>
                )}

                <div className="rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-3.5 py-2.5 font-mono text-[11px] text-[var(--ink-muted)]">
                  Original title: <span className="text-[var(--ink)]">{selectedMergedRecord.title}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[var(--ink-border-soft)] pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedMergedRecord(null)}
                  className="paper-btn-secondary cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold"
                >
                  Back to Archive
                </button>
                <a
                  href={selectedMergedRecord.url}
                  target="_blank"
                  rel="noreferrer"
                  className="paper-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-display text-sm font-bold"
                >
                  <span>
                    Open on {selectedMergedRecord.source === 'gitlab' ? 'GitLab' : 'GitHub'}
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
