import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FolderGit2,
  GitMerge,
  Mail,
  Trophy,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  ConnectedFlowSketch,
  CurvedArrowDoodle,
  SketchUnderline,
  SquiggleUnderline,
  StarDoodle,
  TerminalDoodle,
  TinyBlinkStar,
} from './Doodles';
import { RubberStamp, SecretPaperPlaneButton, TapeMarquee } from './MotionPrimitives';

const CYCLING_ROLES = [
  'Open Source Contributor',
  'Web Application Builder',
  'Competitive Programmer',
  'AI & Data Engg. Student',
];

const MARQUEE_ITEMS = [
  'HTML & CSS',
  'JavaScript & TypeScript',
  'React & Tailwind CSS',
  'GNOME · RISC-V · Kubeflow · PipeCD',
  'C++ & Python',
  'DSA & Competitive Programming',
  'IIIT Kota · AI & Data Engg.',
];

function useTypewriter(words: string[]) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [sub, setSub] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const word = words[index];
    const pause =
      !deleting && sub === word.length ? 1600 : deleting && sub === 0 ? 300 : deleting ? 42 : 70;

    const timer = window.setTimeout(() => {
      if (!deleting && sub === word.length) {
        setDeleting(true);
      } else if (deleting && sub === 0) {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      } else {
        setSub((s) => s + (deleting ? -1 : 1));
      }
    }, pause);

    return () => window.clearTimeout(timer);
  }, [words, index, sub, deleting, prefersReduced]);

  return prefersReduced ? words[0] : words[index].slice(0, sub);
}

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  const { data } = usePortfolio();
  const { profile, openSource, cp } = data;
  const typedRole = useTypewriter(CYCLING_ROLES);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'stats'>('profile');

  const mergedCount = openSource.records.filter((r) => r.status === 'Merged').length;
  const totalCpSolved = cp.leetcode.solved + cp.codeforces.solved + cp.codechef.solved;

  async function copyText(text: string, type: 'email' | 'snippet') {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'email') {
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 1800);
      } else {
        setCopiedSnippet(true);
        window.setTimeout(() => setCopiedSnippet(false), 1800);
      }
    } catch {
      // clipboard unavailable
    }
  }

  const lcSummary =
    cp.leetcode.rating > 0
      ? `${cp.leetcode.rating} (${cp.leetcode.solved} solved)`
      : `${cp.leetcode.solved} solved (Unrated)`;
  const cfSummary =
    cp.codeforces.rating > 0
      ? `${cp.codeforces.rating} · ${cp.codeforces.rank}`
      : `${cp.codeforces.solved} solved (Unrated)`;
  const ccSummary =
    cp.codechef.rating > 0
      ? `${cp.codechef.rating} · ${cp.codechef.stars}★`
      : `${cp.codechef.solved} solved (Unrated)`;

  const profileSnippet = `// ${profile.name} — developer notebook
const me = {
  role: "${profile.role}",
  location: "${profile.location}",
  ossOrgs: ${openSource.orgs.length},
  mergedPRs: ${mergedCount},
  cpSolved: ${totalCpSolved}, // LC + CF + CC
};`;

  const statsSnippet = `// Current snapshot
leetcode   → ${lcSummary}
codeforces → ${cfSummary}
codechef   → ${ccSummary}
oss_orgs   → ${openSource.orgs.map((o) => o.handle).join(', ')}`;

  const currentSnippet = activeTab === 'profile' ? profileSnippet : statsSnippet;

  return (
    <>
      <section
        id="top"
        className="relative mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:pt-14 lg:pb-20"
      >
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left main column */}
          <div className="lg:col-span-7">
            {/* Highlight announcement banner */}
            <motion.div
              custom={0.04}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mb-6 flex flex-wrap items-center gap-3"
            >
              <div className="paper-banner inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 font-sans text-xs font-semibold sm:text-[13px]">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--sage-ink)] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--sage-ink)]" />
                </span>
                <span>{profile.bannerText}</span>
              </div>
              <TinyBlinkStar color="var(--amber-ink)" className="h-3.5 w-3.5" delay="0.3s" />
            </motion.div>

            {/* Main Hero Headline */}
            <motion.h1
              custom={0.1}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="relative font-display text-[2.15rem] font-bold leading-[1.15] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.45rem]"
            >
              <span className="block">{profile.heroTitleStart}</span>
              <span className="relative mt-1 inline-block text-[var(--terracotta)]">
                {profile.heroTitleHighlight}
                <SketchUnderline className="absolute -bottom-2.5 left-0 h-3.5 w-full" />
              </span>
              <TinyBlinkStar
                color="var(--terracotta)"
                className="ml-2 inline-block h-4 w-4 align-super"
                delay="0.9s"
              />
            </motion.h1>

            {/* Subtitle + fixed-line cycling terminal role */}
            <motion.div
              custom={0.16}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-7 flex flex-col items-start gap-2"
            >
              <p className="font-display text-lg font-semibold text-[var(--slate-ink)] sm:text-xl">
                {profile.role}
              </p>
              <div className="flex min-h-[1.75rem] items-center gap-2 font-mono text-xs font-medium text-[var(--ink-muted)] sm:text-sm">
                <span className="shrink-0 rounded border border-[var(--slate-ink)]/45 bg-[var(--badge-blue-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--slate-ink)]">
                  whoami
                </span>
                <span className="whitespace-nowrap">
                  {typedRole}
                  <span className="animate-caret ml-0.5 inline-block h-3.5 w-[2px] align-middle bg-[var(--terracotta)]" />
                </span>
              </div>
            </motion.div>

            <motion.p
              custom={0.22}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-body)] sm:text-[17px]"
            >
              {profile.bio}
            </motion.p>

            {/* Primary CTA buttons + copy-email chip */}
            <motion.div
              custom={0.28}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#work"
                className="paper-btn-primary inline-flex items-center justify-center rounded-lg px-5 py-2.5 font-display text-base font-bold sm:px-6 sm:py-3 sm:text-lg"
              >
                Explore My Work
              </a>

              <a
                href="#contact"
                className="paper-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-5 py-2.5 font-display text-base font-bold sm:px-6 sm:py-3 sm:text-lg"
              >
                <Mail className="h-4 w-4 text-[var(--terracotta)]" />
                <span>Get in Touch</span>
              </a>
            </motion.div>

            <motion.div
              custom={0.31}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-3.5 flex flex-wrap items-center gap-2.5"
            >
              <button
                type="button"
                onClick={() => copyText(profile.email, 'email')}
                className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink)] transition-colors hover:border-[var(--terracotta)] hover:bg-[var(--paper-warm)] sm:text-xs"
              >
                <span className="truncate">$ mail {profile.email}</span>
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[var(--sage-ink)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0 text-[var(--ink-soft)]" />
                )}
              </button>
              {copiedEmail && (
                <span className="font-mono text-[11px] font-semibold text-[var(--sage-ink)]">
                  Copied!
                </span>
              )}
            </motion.div>

            {/* Tabbed notebook code editor / live snapshot */}
            <motion.div
              custom={0.36}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div className="flex flex-wrap items-end gap-0">
                  {(
                    [
                      { id: 'profile', label: 'profile.ts', icon: Code2 },
                      { id: 'stats', label: 'Live Snapshot', icon: Trophy },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`relative -mb-[1.5px] inline-flex cursor-pointer items-center gap-1.5 rounded-t-lg border-x border-t px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-[13px] ${
                          active
                            ? 'paper-tab-active z-10'
                            : 'border-[var(--ink-border-soft)] bg-[var(--paper-track)] text-[var(--ink-muted)] hover:bg-[var(--paper-warm)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{t.label}</span>
                        {active && (
                          <motion.span
                            layoutId="hero-scratch-tab-line"
                            className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--terracotta)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Small terminal doodle + secret paper-plane launcher */}
                <div className="mb-1 flex items-center gap-2">
                  <TerminalDoodle className="h-8 w-11" />
                  <SecretPaperPlaneButton />
                </div>
              </div>

              <div className="paper-card overflow-hidden rounded-b-xl rounded-tr-xl">
                <div className="flex items-center justify-between border-b border-[var(--ink-border-faint)] bg-[var(--paper-warm)] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full border border-[var(--ink-border-soft)] bg-[#e89588]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[var(--ink-border-soft)] bg-[#f4cf72]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[var(--ink-border-soft)] bg-[#87d6a7]" />
                    <span className="ml-2 font-mono text-[11px] font-semibold text-[var(--terracotta)]">
                      {activeTab === 'profile' ? 'about-me.ts' : 'OSS + CP Snapshot'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(currentSnippet, 'snippet')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-2.5 py-1 font-sans text-[11px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--badge-yellow-bg)]"
                  >
                    {copiedSnippet ? (
                      <>
                        <Check className="h-3 w-3 text-[var(--sage-ink)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="min-h-[158px] px-4 py-4 font-mono text-xs leading-6 text-[var(--ink)] sm:text-[13px]">
                  <AnimatePresence mode="wait">
                    <motion.pre
                      key={activeTab}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-x-auto"
                    >
                      {activeTab === 'profile' && (
                        <code>
                          <span className="text-[var(--sage-ink)]">
                            // {profile.name} — developer notebook
                          </span>
                          {'\n'}
                          <span className="font-semibold text-[var(--terracotta)]">const</span> me ={' '}
                          {'{'}
                          {'\n'}
                          {'  '}role:{' '}
                          <span className="text-[var(--sage-ink)]">&quot;{profile.role}&quot;</span>,
                          {'\n'}
                          {'  '}location:{' '}
                          <span className="text-[var(--sage-ink)]">
                            &quot;{profile.location}&quot;
                          </span>
                          ,
                          {'\n'}
                          {'  '}ossOrgs:{' '}
                          <span className="font-semibold text-[var(--slate-ink)]">
                            {openSource.orgs.length}
                          </span>
                          ,
                          {'\n'}
                          {'  '}mergedPRs:{' '}
                          <span className="font-semibold text-[var(--slate-ink)]">
                            {mergedCount}
                          </span>
                          ,
                          {'\n'}
                          {'  '}cpSolved:{' '}
                          <span className="font-semibold text-[var(--slate-ink)]">
                            {totalCpSolved}
                          </span>
                          , <span className="text-[var(--ink-soft)]">// LC + CF + CC</span>
                          {'\n'}
                          {'}'};
                        </code>
                      )}
                      {activeTab === 'stats' && (
                        <code>
                          <span className="text-[var(--sage-ink)]">// Current snapshot</span>
                          {'\n'}
                          <span className="font-semibold text-[var(--amber-ink)]">leetcode</span>
                          {'   '}→ {lcSummary}
                          {'\n'}
                          <span className="font-semibold text-[var(--slate-ink)]">codeforces</span>
                          {' '}→ {cfSummary}
                          {'\n'}
                          <span className="font-semibold text-[var(--terracotta)]">codechef</span>
                          {'   '}→ {ccSummary}
                          {'\n'}
                          <span className="font-semibold text-[var(--sage-ink)]">oss_orgs</span>
                          {'   '}→ {openSource.orgs.map((o) => o.handle).join(', ')}
                        </code>
                      )}
                    </motion.pre>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right interactive desk column */}
          <motion.div
            custom={0.2}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="relative flex flex-col items-start lg:col-span-5 lg:pl-6 lg:pt-2"
          >
            {/* Top star + rotating circular 2026 stamp (Easter Egg A) */}
            <div className="flex w-full items-center justify-between pr-2">
              <div className="flex items-center gap-2">
                <StarDoodle className="h-10 w-10" />
                <TinyBlinkStar color="var(--slate-ink)" className="h-3 w-3" delay="1.2s" />
              </div>
              <RubberStamp center="2026" />
            </div>

            <p className="mt-4 font-sans text-xl leading-snug text-[var(--ink)] sm:text-[22px]">
              {profile.calloutPrefix}
              <span className="font-semibold text-[var(--terracotta)] line-through decoration-2 decoration-[var(--terracotta)]/85">
                {profile.calloutStrike}
              </span>
              {profile.calloutMiddle}
              <span className="relative inline-block font-semibold text-[var(--ink)]">
                {profile.calloutHighlight}
                <SquiggleUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
              </span>
            </p>

            {/* Self-drawing flow diagram */}
            <div className="my-7 flex w-full flex-col items-center">
              <ConnectedFlowSketch className="h-20 w-56" />
              <div className="mt-0.5 flex w-56 justify-between px-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                <span>Build</span>
                <span>Ship OSS</span>
                <span>Solve CP</span>
              </div>
            </div>

            {/* Interactive draggable sticky notes desk */}
            <div className="relative mx-auto flex w-full max-w-[340px] flex-col items-center pb-4 pt-3">
              {/* Main draggable yellow sticky — real recent achievements & OSS */}
              <motion.div
                drag
                dragConstraints={{ top: -80, bottom: 90, left: -120, right: 90 }}
                dragElastic={0.18}
                whileHover={{ rotate: 0, scale: 1.02 }}
                whileDrag={{ scale: 1.06, rotate: 3, zIndex: 40, cursor: 'grabbing' }}
                className="relative z-20 w-full max-w-[310px] cursor-grab select-none rotate-[-2deg]"
              >
                <div
                  className="tape-strip pointer-events-none absolute -top-3 left-1/2 z-10 h-6 w-16 -translate-x-1/2 rotate-[1deg]"
                  aria-hidden="true"
                />
                <div className="sticky-note rounded-sm px-5 py-5" title="Drag to move">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[var(--sticky-text)]">
                      {profile.stickyTitle}
                    </h2>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--sticky-label)]">
                      2026
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2 text-left text-xs text-[var(--sticky-text)]">
                    <li className="flex items-start gap-2">
                      <GitMerge className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sage-ink)]" />
                      <span>
                        <a
                          href="https://gitlab.gnome.org/GNOME/evolution-data-server/-/merge_requests/306"
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold underline decoration-[var(--sticky-border)] underline-offset-2 hover:text-[var(--sticky-accent)]"
                        >
                          GNOME !306
                        </a>{' '}
                        <span className="text-[var(--sticky-sub)]">· declined reminder fix</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <GitMerge className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sage-ink)]" />
                      <span>
                        <a
                          href="https://github.com/riscv/riscv-unified-db/pull/3054"
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold underline decoration-[var(--sticky-border)] underline-offset-2 hover:text-[var(--sticky-accent)]"
                        >
                          RISC-V #3054
                        </a>{' '}
                        <span className="text-[var(--sticky-sub)]">· breakpoint params fix</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sticky-accent)]" />
                      <span>
                        <a
                          href="#work"
                          className="font-semibold underline decoration-[var(--sticky-border)] underline-offset-2 hover:text-[var(--sticky-accent)]"
                        >
                          AegisGuard
                        </a>{' '}
                        <span className="text-[var(--sticky-sub)]">· Codec 2026 Winner</span>
                      </span>
                    </li>
                  </ul>

                  <div className="mt-3.5 flex items-center justify-center gap-3 border-t border-[var(--sticky-border)]/50 pt-2.5 font-mono text-[11px] font-medium text-[var(--sticky-text)]">
                    <a
                      href="#open-source"
                      className="inline-flex items-center gap-1 hover:text-[var(--sticky-accent)]"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      <span>
                        {openSource.orgs.length} {openSource.orgs.length === 1 ? 'Org' : 'Orgs'}
                      </span>
                    </a>
                    <span className="opacity-50">·</span>
                    <a
                      href="#cp"
                      className="inline-flex items-center gap-1 hover:text-[var(--sticky-accent)]"
                    >
                      <Trophy className="h-3.5 w-3.5" />
                      <span>{totalCpSolved} Solved</span>
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* Secondary draggable mint mini sticky pinned underneath */}
              <motion.div
                drag
                dragConstraints={{ top: -110, bottom: 70, left: -120, right: 100 }}
                dragElastic={0.18}
                whileHover={{ rotate: 0, scale: 1.03 }}
                whileDrag={{ scale: 1.06, rotate: -2, zIndex: 40, cursor: 'grabbing' }}
                className="relative z-10 -mt-3 ml-auto mr-2 w-56 cursor-grab select-none rotate-[3.5deg]"
              >
                <div
                  className="tape-strip pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-12 -translate-x-1/2 rotate-[-3deg]"
                  aria-hidden="true"
                />
                <div className="sticky-note-mint rounded-sm px-4 py-3 text-left" title="Drag to move">
                  <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--sticky-mint-label)]">
                    IIIT Kota · Live Build
                  </div>
                  <a
                    href="https://utk4rshcodes.github.io/darbar-game/"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 font-display text-sm font-semibold text-[var(--ink)] hover:text-[var(--terracotta)]"
                  >
                    <span>Darbar Game is live</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </motion.div>
            </div>

            <div className="mt-1 flex w-full items-center justify-between pl-4 pr-2">
              <CurvedArrowDoodle className="h-10 w-24" />
              <span className="font-mono text-[10px] text-[var(--ink-soft)]">
                try clicking the stamp ↑
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Masking-tape scrolling marquee across the full viewport seam */}
      <TapeMarquee items={MARQUEE_ITEMS} />
    </>
  );
}
