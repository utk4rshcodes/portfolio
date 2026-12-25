import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import type {
  CPLogEntry,
  CPPlatformId,
  OpenSourceStatus,
  PortfolioData,
} from '../data/types';

type StudioTab = 'cp' | 'oss' | 'profile' | 'publish';

const inputClass =
  'w-full rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-3 py-2 text-xs text-[var(--ink)] placeholder-[var(--ink-soft)] focus:border-[var(--terracotta)] focus:outline-none';
const labelClass =
  'mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]';

export function EditStudioModal() {
  const {
    data,
    hasDraft,
    studioOpen,
    closeStudio,
    updateData,
    replaceData,
    resetDraft,
    getSerializedJson,
  } = usePortfolio();

  const [tab, setTab] = useState<StudioTab>('cp');
  const [copiedJson, setCopiedJson] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  useModalFocusTrap(studioOpen, drawerRef, closeStudio);

  // Add Org form state
  const [orgName, setOrgName] = useState('');
  const [orgHandle, setOrgHandle] = useState('');
  const [orgRole, setOrgRole] = useState('Contributor');
  const [orgPeriod, setOrgPeriod] = useState('2026 — Present');
  const [orgUrl, setOrgUrl] = useState('');
  const [orgFocus, setOrgFocus] = useState('');

  // Add OSS Record form state
  const [recOrg, setRecOrg] = useState('');
  const [recRepo, setRecRepo] = useState('');
  const [recNumber, setRecNumber] = useState('');
  const [recTitle, setRecTitle] = useState('');
  const [recStatus, setRecStatus] = useState<OpenSourceStatus>('Merged');
  const [recDate, setRecDate] = useState(new Date().toISOString().slice(0, 10));
  const [recUrl, setRecUrl] = useState('');
  const [recSummary, setRecSummary] = useState('');
  const [recTags, setRecTags] = useState('');

  // Add CP Log form state
  const [logPlatform, setLogPlatform] = useState<CPPlatformId>('codeforces');
  const [logTitle, setLogTitle] = useState('');
  const [logKind, setLogKind] = useState<CPLogEntry['kind']>('Contest');
  const [logDiff, setLogDiff] = useState('');
  const [logTopic, setLogTopic] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().slice(0, 10));
  const [logNote, setLogNote] = useState('');
  const [logUrl, setLogUrl] = useState('');

  function handleAddOrg(e: FormEvent) {
    e.preventDefault();
    if (!orgName.trim()) return;
    updateData((prev) => ({
      ...prev,
      openSource: {
        ...prev.openSource,
        orgs: [
          {
            id: `org-${Date.now()}`,
            name: orgName.trim(),
            handle: orgHandle.trim() || `@${orgName.trim().toLowerCase().replace(/\s+/g, '-')}`,
            role: orgRole.trim() || 'Contributor',
            period: orgPeriod.trim() || '2026',
            reposCount: 1,
            url: orgUrl.trim() || 'https://github.com',
            focus: orgFocus.trim() || 'Open source contributions.',
          },
          ...prev.openSource.orgs,
        ],
      },
    }));
    setOrgName('');
    setOrgHandle('');
    setOrgUrl('');
    setOrgFocus('');
  }

  function handleAddRecord(e: FormEvent) {
    e.preventDefault();
    if (!recTitle.trim() || !recRepo.trim()) return;
    updateData((prev) => ({
      ...prev,
      openSource: {
        ...prev.openSource,
        records: [
          {
            id: `oss-${Date.now()}`,
            org: recOrg.trim() || prev.openSource.orgs[0]?.name || 'Independent',
            repo: recRepo.trim(),
            number: recNumber.trim() || '#1',
            title: recTitle.trim(),
            status: recStatus,
            date: recDate,
            summary: recSummary.trim() || 'Contribution entry.',
            url: recUrl.trim() || 'https://github.com',
            tags: recTags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean),
          },
          ...prev.openSource.records,
        ],
      },
    }));
    setRecTitle('');
    setRecRepo('');
    setRecNumber('');
    setRecUrl('');
    setRecSummary('');
    setRecTags('');
  }

  function handleAddCPLog(e: FormEvent) {
    e.preventDefault();
    if (!logTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      cp: {
        ...prev.cp,
        logs: [
          {
            id: `cp-${Date.now()}`,
            platform: logPlatform,
            title: logTitle.trim(),
            kind: logKind,
            difficulty: logDiff.trim() || '—',
            topic: logTopic.trim() || 'General',
            date: logDate,
            note: logNote.trim() || 'Logged entry.',
            url: logUrl.trim() || '#',
          },
          ...prev.cp.logs,
        ],
      },
    }));
    setLogTitle('');
    setLogDiff('');
    setLogTopic('');
    setLogNote('');
    setLogUrl('');
  }

  async function handleCopyJson() {
    try {
      await navigator.clipboard.writeText(getSerializedJson());
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      // ignore
    }
  }

  function handleDownloadJson() {
    const blob = new Blob([getSerializedJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolioData.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportSuccess(false);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioData;
        if (!parsed.profile || !parsed.projects || !parsed.openSource || !parsed.cp) {
          setImportError('Invalid file — expected portfolioData.json format.');
          return;
        }
        replaceData(parsed);
        setImportSuccess(true);
        window.setTimeout(() => setImportSuccess(false), 2500);
      } catch {
        setImportError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <AnimatePresence>
      {studioOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeStudio}
          className="fixed inset-0 z-50 flex justify-end bg-[var(--paper-backdrop)] backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Notebook Studio"
        >
          <motion.aside
            ref={drawerRef}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-graph-paper flex h-full w-full max-w-2xl flex-col border-l-2 border-[var(--ink-border-soft)] shadow-2xl focus:outline-none"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b-2 border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-5 py-4 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                    Edit Notebook Studio
                  </h2>
                  {hasDraft && (
                    <span className="rounded border border-[var(--terracotta)] bg-[var(--badge-red-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--terracotta)]">
                      Local Draft
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Changes preview live in <strong>your browser only</strong>. Export{' '}
                  <code className="font-mono text-[var(--terracotta)]">portfolioData.json</code> and commit
                  to GitHub to update the public site.
                </p>
              </div>
              <button
                type="button"
                onClick={closeStudio}
                aria-label="Close studio"
                className="paper-btn-secondary inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[var(--ink-border-soft)] bg-[var(--paper-track)] px-4 pt-2 sm:px-6">
              {(
                [
                  { id: 'cp', label: 'CP Stats & Logs' },
                  { id: 'oss', label: 'Open Source' },
                  { id: 'profile', label: 'Profile' },
                  { id: 'publish', label: 'Publish / JSON' },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`cursor-pointer rounded-t-lg border-x border-t px-3 py-2 text-xs font-semibold transition-colors sm:px-4 ${
                      active
                        ? 'paper-tab-active -mb-[1px]'
                        : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {/* CP Tab */}
              {tab === 'cp' && (
                <div className="space-y-6">
                  {/* LeetCode */}
                  <div className="paper-card rounded-xl p-4">
                    <h3 className="font-display text-lg font-bold text-[var(--amber-ink)]">LeetCode</h3>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Handle</label>
                        <input
                          className={inputClass}
                          value={data.cp.leetcode.handle}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                leetcode: {
                                  ...p.cp.leetcode,
                                  handle: e.target.value,
                                  profileUrl: `https://leetcode.com/u/${e.target.value}/`,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Rating</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.leetcode.rating}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                leetcode: { ...p.cp.leetcode, rating: Number(e.target.value) || 0 },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Max Rating</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.leetcode.maxRating}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                leetcode: {
                                  ...p.cp.leetcode,
                                  maxRating: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Easy Solved</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.leetcode.easy}
                          onChange={(e) => {
                            const easy = Number(e.target.value) || 0;
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                leetcode: {
                                  ...p.cp.leetcode,
                                  easy,
                                  solved: easy + p.cp.leetcode.medium + p.cp.leetcode.hard,
                                },
                              },
                            }));
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Medium Solved</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.leetcode.medium}
                          onChange={(e) => {
                            const medium = Number(e.target.value) || 0;
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                leetcode: {
                                  ...p.cp.leetcode,
                                  medium,
                                  solved: p.cp.leetcode.easy + medium + p.cp.leetcode.hard,
                                },
                              },
                            }));
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Hard Solved</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.leetcode.hard}
                          onChange={(e) => {
                            const hard = Number(e.target.value) || 0;
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                leetcode: {
                                  ...p.cp.leetcode,
                                  hard,
                                  solved: p.cp.leetcode.easy + p.cp.leetcode.medium + hard,
                                },
                              },
                            }));
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Codeforces */}
                  <div className="paper-card rounded-xl p-4">
                    <h3 className="font-display text-lg font-bold text-[var(--slate-ink)]">Codeforces</h3>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Handle</label>
                        <input
                          className={inputClass}
                          value={data.cp.codeforces.handle}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codeforces: {
                                  ...p.cp.codeforces,
                                  handle: e.target.value,
                                  profileUrl: `https://codeforces.com/profile/${e.target.value}`,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Rating</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codeforces.rating}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codeforces: {
                                  ...p.cp.codeforces,
                                  rating: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Rank Title</label>
                        <input
                          className={inputClass}
                          value={data.cp.codeforces.rank}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codeforces: { ...p.cp.codeforces, rank: e.target.value },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Max Rating</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codeforces.maxRating}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codeforces: {
                                  ...p.cp.codeforces,
                                  maxRating: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Solved</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codeforces.solved}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codeforces: {
                                  ...p.cp.codeforces,
                                  solved: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Contests</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codeforces.contests}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codeforces: {
                                  ...p.cp.codeforces,
                                  contests: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* CodeChef */}
                  <div className="paper-card rounded-xl p-4">
                    <h3 className="font-display text-lg font-bold text-[var(--terracotta)]">CodeChef</h3>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Handle</label>
                        <input
                          className={inputClass}
                          value={data.cp.codechef.handle}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codechef: {
                                  ...p.cp.codechef,
                                  handle: e.target.value,
                                  profileUrl: `https://www.codechef.com/users/${e.target.value}`,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Rating</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codechef.rating}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codechef: {
                                  ...p.cp.codechef,
                                  rating: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Stars (1–7)</label>
                        <input
                          type="number"
                          min={1}
                          max={7}
                          className={inputClass}
                          value={data.cp.codechef.stars}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codechef: {
                                  ...p.cp.codechef,
                                  stars: Math.min(7, Math.max(1, Number(e.target.value) || 1)),
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Division</label>
                        <input
                          className={inputClass}
                          value={data.cp.codechef.division}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codechef: { ...p.cp.codechef, division: e.target.value },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Solved</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codechef.solved}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codechef: {
                                  ...p.cp.codechef,
                                  solved: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Contests</label>
                        <input
                          type="number"
                          className={inputClass}
                          value={data.cp.codechef.contests}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              cp: {
                                ...p.cp,
                                codechef: {
                                  ...p.cp.codechef,
                                  contests: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Add CP Log */}
                  <form onSubmit={handleAddCPLog} className="paper-card rounded-xl p-4 space-y-3">
                    <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                      Add Contest / Problem Log
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Platform</label>
                        <select
                          className={inputClass}
                          value={logPlatform}
                          onChange={(e) => setLogPlatform(e.target.value as CPPlatformId)}
                        >
                          <option value="codeforces">Codeforces</option>
                          <option value="leetcode">LeetCode</option>
                          <option value="codechef">CodeChef</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Kind</label>
                        <select
                          className={inputClass}
                          value={logKind}
                          onChange={(e) => setLogKind(e.target.value as CPLogEntry['kind'])}
                        >
                          <option value="Contest">Contest</option>
                          <option value="Problem">Problem</option>
                          <option value="Milestone">Milestone</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Date</label>
                        <input
                          type="date"
                          className={inputClass}
                          value={logDate}
                          onChange={(e) => setLogDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Title *</label>
                        <input
                          required
                          placeholder="CF Round #1001 (Div. 2)"
                          className={inputClass}
                          value={logTitle}
                          onChange={(e) => setLogTitle(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Difficulty / Rating</label>
                        <input
                          placeholder="1600 / Hard"
                          className={inputClass}
                          value={logDiff}
                          onChange={(e) => setLogDiff(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Topics</label>
                        <input
                          placeholder="DP · Trees"
                          className={inputClass}
                          value={logTopic}
                          onChange={(e) => setLogTopic(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Link URL</label>
                        <input
                          placeholder="https://..."
                          className={inputClass}
                          value={logUrl}
                          onChange={(e) => setLogUrl(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Takeaway / Note</label>
                      <textarea
                        rows={2}
                        placeholder="Key observation or upsolve note..."
                        className={inputClass}
                        value={logNote}
                        onChange={(e) => setLogNote(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-1.5 font-display text-sm font-bold"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Log Entry</span>
                    </button>

                    <div className="divide-y divide-dashed divide-[var(--ink-border-faint)] border-t border-[var(--ink-border-faint)] pt-2">
                      {data.cp.logs.map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between py-2 text-xs">
                          <span className="truncate pr-3 text-[var(--ink)]">
                            <strong className="uppercase">{entry.platform}</strong> · {entry.title}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                cp: {
                                  ...p.cp,
                                  logs: p.cp.logs.filter((l) => l.id !== entry.id),
                                },
                              }))
                            }
                            className="cursor-pointer text-[var(--terracotta)] hover:opacity-70"
                            aria-label={`Delete ${entry.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </form>
                </div>
              )}

              {/* Open Source Tab */}
              {tab === 'oss' && (
                <div className="space-y-6">
                  <form onSubmit={handleAddOrg} className="paper-card rounded-xl p-4 space-y-3">
                    <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                      Add Organisation
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Org Name *</label>
                        <input
                          required
                          placeholder="Org Name"
                          className={inputClass}
                          value={orgName}
                          onChange={(e) => setOrgName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Handle</label>
                        <input
                          placeholder="@org-handle"
                          className={inputClass}
                          value={orgHandle}
                          onChange={(e) => setOrgHandle(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Role</label>
                        <input
                          placeholder="Contributor / Maintainer"
                          className={inputClass}
                          value={orgRole}
                          onChange={(e) => setOrgRole(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Period</label>
                        <input
                          placeholder="2026 — Present"
                          className={inputClass}
                          value={orgPeriod}
                          onChange={(e) => setOrgPeriod(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>GitHub Org URL</label>
                      <input
                        placeholder="https://github.com/..."
                        className={inputClass}
                        value={orgUrl}
                        onChange={(e) => setOrgUrl(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Focus / Summary</label>
                      <input
                        placeholder="What you contribute to here..."
                        className={inputClass}
                        value={orgFocus}
                        onChange={(e) => setOrgFocus(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-1.5 font-display text-sm font-bold"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Organisation</span>
                    </button>

                    <div className="divide-y divide-dashed divide-[var(--ink-border-faint)] border-t border-[var(--ink-border-faint)] pt-2">
                      {data.openSource.orgs.map((org) => (
                        <div key={org.id} className="flex items-center justify-between py-2 text-xs">
                          <span>
                            <strong>{org.name}</strong> ({org.role})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                openSource: {
                                  ...p.openSource,
                                  orgs: p.openSource.orgs.filter((o) => o.id !== org.id),
                                },
                              }))
                            }
                            className="cursor-pointer text-[var(--terracotta)] hover:opacity-70"
                            aria-label={`Delete ${org.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </form>

                  <form onSubmit={handleAddRecord} className="paper-card rounded-xl p-4 space-y-3">
                    <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                      Add PR / Issue / Record
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Status</label>
                        <select
                          className={inputClass}
                          value={recStatus}
                          onChange={(e) => setRecStatus(e.target.value as OpenSourceStatus)}
                        >
                          <option value="Merged">Merged</option>
                          <option value="Open">Open</option>
                          <option value="Closed">Closed</option>
                          <option value="Issue">Issue</option>
                          <option value="Docs">Docs</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>PR / Issue #</label>
                        <input
                          placeholder="#142"
                          className={inputClass}
                          value={recNumber}
                          onChange={(e) => setRecNumber(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Date</label>
                        <input
                          type="date"
                          className={inputClass}
                          value={recDate}
                          onChange={(e) => setRecDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Organisation</label>
                        <input
                          placeholder="Org Name"
                          className={inputClass}
                          value={recOrg}
                          onChange={(e) => setRecOrg(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Repository *</label>
                        <input
                          required
                          placeholder="org/repo"
                          className={inputClass}
                          value={recRepo}
                          onChange={(e) => setRecRepo(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Title *</label>
                      <input
                        required
                        placeholder="Fix edge case in parser"
                        className={inputClass}
                        value={recTitle}
                        onChange={(e) => setRecTitle(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>PR / Issue URL</label>
                        <input
                          placeholder="https://github.com/..."
                          className={inputClass}
                          value={recUrl}
                          onChange={(e) => setRecUrl(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Tags (comma separated)</label>
                        <input
                          placeholder="React, Bug Fix"
                          className={inputClass}
                          value={recTags}
                          onChange={(e) => setRecTags(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Summary</label>
                      <textarea
                        rows={2}
                        placeholder="What changed and why it mattered..."
                        className={inputClass}
                        value={recSummary}
                        onChange={(e) => setRecSummary(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-1.5 font-display text-sm font-bold"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Record</span>
                    </button>

                    <div className="divide-y divide-dashed divide-[var(--ink-border-faint)] border-t border-[var(--ink-border-faint)] pt-2">
                      {data.openSource.records.map((rec) => (
                        <div key={rec.id} className="flex items-center justify-between py-2 text-xs">
                          <span className="truncate pr-3">
                            <strong>{rec.repo}</strong> {rec.number} — {rec.title}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                openSource: {
                                  ...p.openSource,
                                  records: p.openSource.records.filter((r) => r.id !== rec.id),
                                },
                              }))
                            }
                            className="cursor-pointer text-[var(--terracotta)] hover:opacity-70"
                            aria-label={`Delete ${rec.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </form>
                </div>
              )}

              {/* Profile Tab */}
              {tab === 'profile' && (
                <div className="paper-card space-y-4 rounded-xl p-5">
                  <h3 className="font-display text-lg font-bold text-[var(--ink)]">Basic Details</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Your Name</label>
                      <input
                        className={inputClass}
                        value={data.profile.name}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: { ...p.profile, name: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Role</label>
                      <input
                        className={inputClass}
                        value={data.profile.role}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: { ...p.profile, role: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Email</label>
                      <input
                        className={inputClass}
                        value={data.profile.email}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: { ...p.profile, email: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Location</label>
                      <input
                        className={inputClass}
                        value={data.profile.location}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: { ...p.profile, location: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Top Yellow Banner</label>
                    <input
                      className={inputClass}
                      value={data.profile.bannerText}
                      onChange={(e) =>
                        updateData((p) => ({
                          ...p,
                          profile: { ...p.profile, bannerText: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Hero Bio</label>
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={data.profile.bio}
                      onChange={(e) =>
                        updateData((p) => ({
                          ...p,
                          profile: { ...p.profile, bio: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={labelClass}>GitHub URL</label>
                      <input
                        className={inputClass}
                        value={data.profile.socials.github}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: {
                              ...p.profile,
                              socials: { ...p.profile.socials, github: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>LinkedIn URL</label>
                      <input
                        className={inputClass}
                        value={data.profile.socials.linkedin}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: {
                              ...p.profile,
                              socials: { ...p.profile.socials, linkedin: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>X URL</label>
                      <input
                        className={inputClass}
                        value={data.profile.socials.x}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            profile: {
                              ...p.profile,
                              socials: { ...p.profile.socials, x: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Publish Tab */}
              {tab === 'publish' && (
                <div className="space-y-5">
                  <div className="sticky-note rounded-lg p-5">
                    <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                      How to publish updates after deploying
                    </h3>
                    <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm text-[var(--ink)]">
                      <li>Update your stats, orgs, PRs, or bio using the tabs here (previewed live).</li>
                      <li>
                        Click <strong>Download portfolioData.json</strong> or{' '}
                        <strong>Copy JSON</strong> below.
                      </li>
                      <li>
                        Replace <code className="rounded bg-[var(--paper-card)]/80 px-1 font-mono text-xs">src/data/portfolioData.json</code>{' '}
                        in your GitHub repo (even right in the browser!) and commit. Vercel / Netlify
                        auto-rebuilds in ~30 seconds.
                      </li>
                    </ol>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-display text-base font-bold"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download portfolioData.json</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="paper-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
                    >
                      {copiedJson ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--sage-ink)]" />
                          <span className="text-[var(--sage-ink)]">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy JSON</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="paper-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Import JSON</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={handleImportFile}
                    />

                    {hasDraft && (
                      <button
                        type="button"
                        onClick={resetDraft}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--terracotta)]/50 bg-[var(--badge-red-bg)] px-3 py-2 text-xs font-semibold text-[var(--terracotta)] hover:bg-[var(--terracotta-btn-hover)]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Draft</span>
                      </button>
                    )}
                  </div>

                  {importError && (
                    <p className="rounded-lg border border-[var(--terracotta)] bg-[var(--badge-red-bg)] px-3 py-2 text-xs text-[var(--terracotta)]">
                      {importError}
                    </p>
                  )}
                  {importSuccess && (
                    <p className="rounded-lg border border-[var(--sage-ink)] bg-[var(--badge-green-bg)] px-3 py-2 text-xs text-[var(--sage-ink)]">
                      Imported JSON successfully — preview updated!
                    </p>
                  )}

                  <div className="paper-card overflow-hidden rounded-xl bg-[var(--paper-warm)]">
                    <div className="border-b border-[var(--ink-border-faint)] px-4 py-2 font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
                      src/data/portfolioData.json (preview)
                    </div>
                    <pre className="max-h-64 overflow-auto p-4 font-mono text-[11px] leading-relaxed text-[var(--ink)]">
                      {getSerializedJson()}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
