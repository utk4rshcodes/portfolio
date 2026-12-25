import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CircleDot,
  GitMerge,
  GitPullRequest,
  PencilLine,
  Search,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { OpenSourceRecord, OpenSourceStatus } from '../data/types';
import { PushPinSvg } from './Doodles';
import { CountUpNumber, HighlighterSweep, PencilCircle } from './MotionPrimitives';

type FilterStatus = 'All' | OpenSourceStatus;

const STATUS_FILTERS: FilterStatus[] = ['All', 'Merged', 'Open', 'Closed', 'Issue', 'Docs'];
const PIN_COLORS = ['#a63a2b', '#2a4861', '#286449'];
const PREVIEW_LIMIT = 4;

function getStatusStyle(status: OpenSourceStatus) {
  switch (status) {
    case 'Merged':
      return {
        bg: 'bg-[#e2f2e6]',
        border: 'border-[#286449]',
        text: 'text-[#286449]',
        icon: GitMerge,
      };
    case 'Open':
      return {
        bg: 'bg-[#fbf0c4]',
        border: 'border-[#9a5409]',
        text: 'text-[#854707]',
        icon: GitPullRequest,
      };
    case 'Docs':
      return {
        bg: 'bg-[#e5edf3]',
        border: 'border-[#2a4861]',
        text: 'text-[#2a4861]',
        icon: BookOpen,
      };
    case 'Closed':
      return {
        bg: 'bg-[#ede9df]',
        border: 'border-[#5a544b]',
        text: 'text-[#5a544b]',
        icon: GitPullRequest,
      };
    case 'Issue':
      return {
        bg: 'bg-[#f8e6e2]',
        border: 'border-[#a63a2b]',
        text: 'text-[#a63a2b]',
        icon: CircleDot,
      };
  }
}

function RecordRow({ record }: { record: OpenSourceRecord }) {
  const style = getStatusStyle(record.status);
  const Icon = style.icon;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-3 p-4 transition-colors hover:bg-[#f4efe2]/75 sm:flex-row sm:items-start sm:justify-between sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${style.bg} ${style.border} ${style.text}`}
          >
            <Icon className="h-3 w-3" />
            {record.status}
          </span>
          <span className="font-mono text-xs font-medium text-[#2a4861]">
            {record.repo} {record.number}
          </span>
          <span className="text-xs text-[#857e71]">· {record.org}</span>
        </div>

        <h4 className="mt-2 font-sans text-base font-semibold text-[#262421]">
          <a
            href={record.url}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[#a63a2b] hover:underline"
          >
            {record.title}
          </a>
        </h4>

        <p className="mt-1 text-sm text-[#5a544b]">{record.summary}</p>

        {record.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {record.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-[#262421]/25 bg-[#f1ebdc] px-2 py-0.5 font-mono text-[10px] text-[#4e4941]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <span className="font-mono text-xs text-[#5a544b]">{record.date}</span>
        <a
          href={record.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#a63a2b] hover:underline"
        >
          <span>View</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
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

  // Separate state inside the full-page archive view
  const [archiveFilter, setArchiveFilter] = useState<FilterStatus>('All');
  const [archiveOrg, setArchiveOrg] = useState<string>('All');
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

  function openArchive() {
    setArchiveFilter(filter);
    setArchiveOrg(selectedOrg);
    setArchiveQuery('');
    setShowAllOpen(true);
  }

  return (
    <section
      id="open-source"
      className="mx-auto max-w-6xl border-t-2 border-dashed border-[#262421]/18 px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#262421]">
            02 · Open Source Logbook
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-[#262421] sm:text-4xl">
            Organisations &amp;{' '}
            <HighlighterSweep color="rgba(215, 234, 220, 0.95)">contributions</HighlighterSweep>
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5a544b] sm:text-base">
            {openSource.summaryNote}
          </p>
        </div>

        {isEditMode && (
          <button
            type="button"
            onClick={openStudio}
            className="paper-btn-secondary inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <PencilLine className="h-3.5 w-3.5 text-[#a63a2b]" />
            <span>Add Org / PR</span>
          </button>
        )}
      </div>

      {/* Summary index cards with animated count-up */}
      <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {[
          { label: 'Organisations', value: openSource.orgs.length, accent: 'text-[#2a4861]' },
          { label: 'Merged PRs', value: mergedCount, accent: 'text-[#286449]' },
          { label: 'Open PRs', value: openCount, accent: 'text-[#854707]' },
          { label: 'Issues & Docs', value: otherCount, accent: 'text-[#a63a2b]' },
        ].map((item) => (
          <motion.div
            key={item.label}
            whileHover={{ y: -2 }}
            className="paper-card-warm rounded-xl p-4"
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
              {item.label}
            </div>
            <div className={`mt-1 font-display text-3xl font-bold ${item.accent}`}>
              {item.label === 'Merged PRs' ? (
                <PencilCircle color="#286449" delay={0.3}>
                  <CountUpNumber value={item.value} />
                </PencilCircle>
              ) : (
                <CountUpNumber value={item.value} />
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* GNOME (GitLab) Dedicated Spotlight Card */}
      {openSource.gnome && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4 }}
          className="paper-card mt-8 overflow-hidden rounded-xl bg-[#fffdf8]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[#262421] bg-[#e5edf3] px-5 py-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded border border-[#262421] bg-[#fffdf8] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#2a4861]">
                GitLab
              </span>
              <h3 className="font-display text-xl font-bold text-[#262421]">
                GNOME Organisation
              </h3>
              <span className="font-mono text-xs text-[#2a4861]">
                @{openSource.gnome.handle}
              </span>
            </div>

            <a
              href={openSource.gnome.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="paper-btn-secondary inline-flex items-center gap-1 rounded-md px-3 py-1 font-mono text-[11px] font-semibold"
            >
              <span>gitlab.gnome.org</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Contributions
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#2a4861]">
                  <PencilCircle color="#2a4861" delay={0.38}>
                    <CountUpNumber value={openSource.gnome.totalContributions} />
                  </PencilCircle>
                </div>
              </div>
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Active Days
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#286449]">
                  <CountUpNumber value={openSource.gnome.activeDays} />
                </div>
              </div>
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Recent MRs
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#a63a2b]">
                  <CountUpNumber value={openSource.gnome.mergeRequestsCount} />
                </div>
              </div>
              <div className="rounded-lg border border-[#262421]/25 bg-[#f1ebdc] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  Projects
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-[#262421]">
                  <CountUpNumber value={openSource.gnome.projects.length} />
                </div>
              </div>
            </div>

            {openSource.gnome.projects.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a544b]">
                  Upstream repos:
                </span>
                {openSource.gnome.projects.map((proj) => (
                  <a
                    key={proj}
                    href={`https://gitlab.gnome.org/GNOME/${proj}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-[#2a4861]/35 bg-[#e5edf3]/70 px-2.5 py-0.5 font-mono text-xs text-[#2a4861] transition-colors hover:bg-[#f4e396] hover:text-[#262421]"
                  >
                    GNOME/{proj}
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Pinned Organisations shelf */}
      <div className="mt-12">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold text-[#262421]">
            <Building2 className="h-5 w-5 text-[#a63a2b]" />
            <span>Organisations</span>
          </h3>
          {selectedOrg !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedOrg('All')}
              className="cursor-pointer font-mono text-xs font-semibold text-[#a63a2b] underline"
            >
              Clear org filter ({selectedOrg})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {openSource.orgs.map((org, idx) => {
            const isSelected = selectedOrg === org.name;
            const pinColor = PIN_COLORS[idx % PIN_COLORS.length];
            return (
              <motion.div
                key={org.id}
                initial={{ opacity: 0, y: 20, rotate: idx % 2 === 0 ? -1.4 : 1.4 }}
                whileInView={{ opacity: 1, y: 0, rotate: idx % 2 === 0 ? -0.7 : 0.7 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={{ y: -6, rotate: 0, scale: 1.015 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22, delay: idx * 0.04 }}
                className="paper-peel relative pt-2"
              >
                <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2">
                  <PushPinSvg color={pinColor} className="h-7 w-7" />
                </div>

                <div
                  className={`paper-card flex h-full flex-col rounded-xl p-5 pt-6 transition-colors ${
                    isSelected ? 'bg-[#f4e396]/55 ring-2 ring-[#a63a2b]/50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-lg font-bold text-[#262421]">{org.name}</h4>
                      <p className="font-mono text-xs text-[#5a544b]">{org.handle}</p>
                    </div>
                    <span className="shrink-0 rounded border border-[#262421] bg-[#f4e396] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-[#262421]">
                      {org.role}
                    </span>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4e4941]">{org.focus}</p>

                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#262421]/20 pt-3 font-mono text-[11px] text-[#5a544b]">
                    <span>
                      {org.reposCount} {org.reposCount === 1 ? 'repo' : 'repos'} · {org.period}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrg(isSelected ? 'All' : org.name)}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-[#2a4861] hover:underline"
                    >
                      {isSelected ? 'Showing logs ✓' : 'Filter logs →'}
                    </button>
                    <a
                      href={org.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#a63a2b] hover:underline"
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
      </div>

      {/* Compact PR preview ledger + Show All button */}
      <div className="mt-12">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#262421]">
              Recent PRs, MRs &amp; Issues
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[#857e71]">
              Showing {previewRecords.length} of {filteredRecords.length} entries
            </p>
          </div>

          <div
            className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[#262421] bg-[#ebe4d4] p-1 shadow-[2px_2px_0_#262421]"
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
                    active ? 'text-[#262421]' : 'text-[#5a544b] hover:text-[#262421]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="oss-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md border border-[#262421] bg-[#f4e396]"
                    />
                  )}
                  <span className="relative z-10">{status}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="paper-card overflow-hidden rounded-xl bg-[#fffdf8]">
          {previewRecords.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#5a544b]">
              No records match this filter yet.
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
                {previewRecords.map((record) => (
                  <RecordRow key={record.id} record={record} />
                ))}
              </div>
            </AnimatePresence>
          )}

          {/* Footer Show All bar */}
          {openSource.records.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-[#262421]/25 bg-[#f4efe2] px-5 py-3.5">
              <span className="font-mono text-xs text-[#5a544b]">
                {hiddenCount > 0
                  ? `+${hiddenCount} more ${hiddenCount === 1 ? 'record' : 'records'} tucked in the archive`
                  : `All ${openSource.records.length} records available in searchable archive view`}
              </span>
              <button
                type="button"
                onClick={openArchive}
                className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-display text-sm font-bold"
              >
                <span>Show all PRs &amp; records ({openSource.records.length})</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated full-page Open Source Archive section — hinged notebook page-turn */}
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
            aria-label="All Open Source PRs and Records"
          >
            <motion.div
              initial={{ opacity: 0, rotateY: -18, x: -28 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: 14, x: 32 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="bg-graph-paper notebook-page-turn flex h-full w-full flex-col overflow-hidden"
            >
            {/* Sticky Archive Header with Cross Button on top right */}
            <div className="border-b-2 border-[#262421] bg-[#f8f4ea]/95 backdrop-blur-md shadow-[0_3px_0_rgba(38,36,33,0.08)]">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="paper-banner rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#262421]">
                      Open Source Archive
                    </span>
                    <span className="font-mono text-xs text-[#5a544b]">
                      {archiveRecords.length} of {openSource.records.length} shown
                    </span>
                  </div>
                  <h2 className="mt-1 truncate font-display text-2xl font-bold text-[#262421] sm:text-3xl">
                    All PRs, MRs &amp; Contributions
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

            {/* Scrollable Archive Body */}
            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
                {/* Search + Filter controls */}
                <div className="paper-card mb-6 space-y-4 rounded-xl bg-[#fffdf8] p-4 sm:p-5">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1 md:max-w-md">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#857e71]" />
                      <input
                        type="text"
                        value={archiveQuery}
                        onChange={(e) => setArchiveQuery(e.target.value)}
                        placeholder="Search repo, title, org, #PR, or tag..."
                        className="w-full rounded-lg border-[1.5px] border-[#262421]/45 bg-[#f8f4ea] py-2 pl-9 pr-3 text-sm text-[#262421] placeholder-[#857e71] focus:border-[#a63a2b] focus:outline-none"
                      />
                    </div>

                    <div
                      className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[#262421] bg-[#ebe4d4] p-1"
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
                                ? 'border border-[#262421] bg-[#f4e396] text-[#262421]'
                                : 'text-[#5a544b] hover:text-[#262421]'
                            }`}
                          >
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Org filter chips */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-dashed border-[#262421]/20 pt-3">
                    <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a544b]">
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
                              ? 'border-[#262421] bg-[#f4e396] font-semibold text-[#262421]'
                              : 'border-[#262421]/25 bg-[#f1ebdc] text-[#4e4941] hover:border-[#262421]'
                          }`}
                        >
                          {orgName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Full Ruled Records List */}
                <div className="paper-card overflow-hidden rounded-xl bg-[#fffdf8]">
                  {archiveRecords.length === 0 ? (
                    <div className="px-6 py-12 text-center text-sm text-[#5a544b]">
                      No records match your search or filters.
                    </div>
                  ) : (
                    <div className="divide-y divide-dashed divide-[#262421]/20">
                      {archiveRecords.map((record) => (
                        <RecordRow key={record.id} record={record} />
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
