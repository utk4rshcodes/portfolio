import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Code2,
  Copy,
  FolderGit2,
  Move,
  Terminal,
  Trophy,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  ConnectedFlowSketch,
  CurvedArrowDoodle,
  SketchUnderline,
  SquiggleUnderline,
  StarDoodle,
} from './Doodles';
import { RubberStamp, TapeMarquee } from './MotionPrimitives';

const CYCLING_ROLES = [
  'Full-Stack Developer',
  'Open Source Contributor',
  'Competitive Programmer',
  'Systems Tinkerer',
];

const MARQUEE_ITEMS = [
  'React & TypeScript',
  'Node.js & PostgreSQL',
  'Open Source Contributor',
  'LeetCode · Codeforces · CodeChef',
  'System Design & CLI Tools',
  'C++ · Python · Go',
  'Building in Public',
];

function useTypewriter(words: string[]) {
  const [index, setIndex] = useState(0);
  const [sub, setSub] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[index];
    const pause = !deleting && sub === word.length ? 1600 : deleting && sub === 0 ? 300 : deleting ? 42 : 70;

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
  }, [words, index, sub, deleting]);

  return words[index].slice(0, sub);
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
  const [activeTab, setActiveTab] = useState<'profile' | 'stats' | 'cli'>('profile');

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

  const profileSnippet = `// ${profile.name} — developer notebook
const me = {
  role: "${profile.role}",
  location: "${profile.location}",
  ossOrgs: ${openSource.orgs.length},
  mergedPRs: ${mergedCount},
  cpSolved: ${totalCpSolved}, // LC + CF + CC
};`;

  const statsSnippet = `// Live snapshot from portfolioData.json
leetcode   → ${cp.leetcode.rating} (${cp.leetcode.solved} solved)
codeforces → ${cp.codeforces.rating} · ${cp.codeforces.rank}
codechef   → ${cp.codechef.rating} · ${cp.codechef.stars}★ (${cp.codechef.division})
oss_orgs   → ${openSource.orgs.map((o) => o.handle).join(', ')}`;

  const cliSnippet = `$ gh pr list --author @me --state merged
  ✓ ${mergedCount} merged PRs across ${openSource.orgs.length} orgs

$ cp status --all
  ✓ LC ${cp.leetcode.rating} | CF ${cp.codeforces.rating} | CC ${cp.codechef.stars}★`;

  const currentSnippet =
    activeTab === 'profile' ? profileSnippet : activeTab === 'stats' ? statsSnippet : cliSnippet;

  return (
    <>
      <section
        id="top"
        className="relative mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16 lg:pb-20"
      >
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left main column */}
          <div className="lg:col-span-7">
            {/* Highlight announcement + live typewriter role */}
            <motion.div
              custom={0.04}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mb-7 flex flex-wrap items-center gap-3"
            >
              <div className="paper-banner inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 font-sans text-xs font-semibold text-[#262421] sm:text-[13px]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#286449] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#286449]" />
                </span>
                <span>{profile.bannerText}</span>
              </div>
            </motion.div>

            {/* Expressive Shantell Sans headline with self-drawing underline */}
            <motion.h1
              custom={0.1}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-[#262421] sm:text-5xl lg:text-[3.65rem]"
            >
              <span className="block">{profile.heroTitleStart}</span>
              <span className="relative mt-1.5 inline-block text-[#a63a2b]">
                {profile.heroTitleHighlight}
                <SketchUnderline className="absolute -bottom-2.5 left-0 h-3.5 w-full" />
              </span>
            </motion.h1>

            {/* Cycling typewriter role line */}
            <motion.div
              custom={0.16}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-6 flex items-center gap-2 font-mono text-sm font-medium text-[#2a4861]"
            >
              <span className="rounded border border-[#2a4861]/35 bg-[#e6eef4] px-2 py-0.5 text-xs">
                whoami
              </span>
              <span>
                {typedRole}
                <span className="animate-caret ml-0.5 inline-block h-4 w-[2px] align-middle bg-[#a63a2b]" />
              </span>
            </motion.div>

            <motion.p
              custom={0.22}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-4 max-w-xl text-base leading-relaxed text-[#4e4941] sm:text-[17px]"
            >
              {profile.bio}
            </motion.p>

            {/* Buttons row */}
            <motion.div
              custom={0.28}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#work"
                className="paper-btn-primary inline-flex items-center justify-center rounded-lg px-6 py-3 font-display text-lg font-bold"
              >
                Explore my work →
              </a>

              <button
                type="button"
                onClick={() => copyText(profile.email, 'email')}
                className="paper-btn-secondary inline-flex cursor-pointer items-center gap-2.5 rounded-lg px-4 py-3 font-mono text-xs text-[#262421] sm:text-[13px]"
              >
                <span>$ mail {profile.email}</span>
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-[#286449]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#5a544b]" />
                )}
              </button>
            </motion.div>

            {/* Tabbed notebook scratchpad with animated layoutId indicator */}
            <motion.div
              custom={0.34}
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="mt-11"
            >
              <div className="flex flex-wrap items-end gap-0">
                {(
                  [
                    { id: 'profile', label: 'profile.ts', icon: Code2 },
                    { id: 'stats', label: 'Live Snapshot', icon: Trophy },
                    { id: 'cli', label: 'shell.sh', icon: Terminal },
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
                          ? 'z-10 border-[#262421] bg-[#f4e396] text-[#262421]'
                          : 'border-[#262421]/30 bg-[#ebe4d4] text-[#5a544b] hover:bg-[#f1ebdc] hover:text-[#262421]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{t.label}</span>
                      {active && (
                        <motion.span
                          layoutId="hero-scratch-tab-line"
                          className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#a63a2b]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="paper-card overflow-hidden rounded-b-xl rounded-tr-xl bg-[#fffdf8]">
                <div className="flex items-center justify-between border-b border-[#262421]/15 bg-[#f1ebdc] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#262421]/50 bg-[#e89588]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[#262421]/50 bg-[#f4e396]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[#262421]/50 bg-[#9ecaa9]" />
                    <span className="ml-2 font-mono text-[11px] font-semibold text-[#a63a2b]">
                      {activeTab === 'profile'
                        ? 'src/data/portfolioData.json'
                        : activeTab === 'stats'
                        ? 'OSS + CP Snapshot'
                        : 'terminal — zsh'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(currentSnippet, 'snippet')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#262421]/35 bg-[#fffdf8] px-2.5 py-1 font-sans text-[11px] font-semibold text-[#262421] transition-colors hover:bg-[#f4e396]"
                  >
                    {copiedSnippet ? (
                      <>
                        <Check className="h-3 w-3 text-[#286449]" />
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

                <div className="min-h-[158px] px-4 py-4 font-mono text-xs leading-6 text-[#262421] sm:text-[13px]">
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
                          <span className="text-[#286449]">// {profile.name} — developer notebook</span>
                          {'\n'}
                          <span className="text-[#a63a2b] font-semibold">const</span> me = {'{'}
                          {'\n'}
                          {'  '}role: <span className="text-[#286449]">&quot;{profile.role}&quot;</span>,
                          {'\n'}
                          {'  '}location: <span className="text-[#286449]">&quot;{profile.location}&quot;</span>,
                          {'\n'}
                          {'  '}ossOrgs: <span className="font-semibold text-[#2a4861]">{openSource.orgs.length}</span>,
                          {'\n'}
                          {'  '}mergedPRs: <span className="font-semibold text-[#2a4861]">{mergedCount}</span>,
                          {'\n'}
                          {'  '}cpSolved: <span className="font-semibold text-[#2a4861]">{totalCpSolved}</span>,{' '}
                          <span className="text-[#857e71]">// LC + CF + CC</span>
                          {'\n'}
                          {'}'};
                        </code>
                      )}
                      {activeTab === 'stats' && (
                        <code>
                          <span className="text-[#286449]">// Live from portfolioData.json</span>
                          {'\n'}
                          <span className="font-semibold text-[#9a5409]">leetcode</span>
                          {'   '}→ {cp.leetcode.rating} ({cp.leetcode.solved} solved · {cp.leetcode.badge})
                          {'\n'}
                          <span className="font-semibold text-[#2a4861]">codeforces</span>
                          {' '}→ {cp.codeforces.rating} · {cp.codeforces.rank}
                          {'\n'}
                          <span className="font-semibold text-[#a63a2b]">codechef</span>
                          {'   '}→ {cp.codechef.rating} · {cp.codechef.stars}★ ({cp.codechef.division})
                          {'\n'}
                          <span className="font-semibold text-[#286449]">oss_orgs</span>
                          {'   '}→ {openSource.orgs.map((o) => o.handle).join(', ')}
                        </code>
                      )}
                      {activeTab === 'cli' && (
                        <code>
                          <span className="text-[#a63a2b]">$</span> gh pr list --author @me --state merged
                          {'\n'}
                          {'  '}<span className="text-[#286449]">✓</span> {mergedCount} merged PRs across {openSource.orgs.length} orgs
                          {'\n\n'}
                          <span className="text-[#a63a2b]">$</span> cp status --all
                          {'\n'}
                          {'  '}<span className="text-[#286449]">✓</span> LC {cp.leetcode.rating} | CF {cp.codeforces.rating} | CC {cp.codechef.stars}★
                          <span className="animate-caret ml-1 inline-block h-3.5 w-[7px] align-middle bg-[#262421]/70" />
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
            {/* Top star + rotating circular stamp */}
            <div className="flex w-full items-center justify-between pr-2">
              <StarDoodle className="h-10 w-10" />
              <RubberStamp center="2026" />
            </div>

            <p className="mt-4 font-sans text-xl leading-snug text-[#262421] sm:text-[22px]">
              {profile.calloutPrefix}
              <span className="font-semibold text-[#a63a2b] line-through decoration-2 decoration-[#a63a2b]/85">
                {profile.calloutStrike}
              </span>
              {profile.calloutMiddle}
              <span className="relative inline-block font-semibold text-[#262421]">
                {profile.calloutHighlight}
                <SquiggleUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
              </span>
            </p>

            {/* Self-drawing flow diagram */}
            <div className="my-7 flex w-full flex-col items-center">
              <ConnectedFlowSketch className="h-20 w-56" />
              <div className="mt-0.5 flex w-56 justify-between px-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#5a544b]">
                <span>Build</span>
                <span>Ship OSS</span>
                <span>Solve CP</span>
              </div>
            </div>

            {/* Interactive draggable sticky notes desk! */}
            <div className="relative mx-auto flex w-full max-w-[340px] flex-col items-center pb-4 pt-3">
              {/* Main draggable yellow sticky */}
              <motion.div
                drag
                dragConstraints={{ top: -80, bottom: 90, left: -120, right: 90 }}
                dragElastic={0.18}
                whileHover={{ rotate: 0, scale: 1.02 }}
                whileDrag={{ scale: 1.06, rotate: 3, zIndex: 40, cursor: 'grabbing' }}
                className="relative z-20 w-full max-w-[300px] cursor-grab select-none rotate-[-2deg]"
              >
                <div
                  className="tape-strip pointer-events-none absolute -top-3 left-1/2 z-10 h-6 w-16 -translate-x-1/2 rotate-[1deg]"
                  aria-hidden="true"
                />
                <div className="sticky-note rounded-sm px-6 py-6 text-center">
                  <div className="mb-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#7e6a26]">
                    <Move className="h-3 w-3" />
                    <span>drag me</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#262421]">
                    {profile.stickyTitle}
                  </h2>
                  <p className="mt-1 font-display text-base font-bold text-[#a63a2b]">
                    {profile.stickySubtitle}
                  </p>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-[#2a4861]">
                    {profile.stickyBody}
                  </p>

                  <div className="mt-4 flex items-center justify-center gap-3 border-t border-[#9a8338]/40 pt-3 font-mono text-[11px] font-medium text-[#262421]">
                    <a
                      href="#open-source"
                      className="inline-flex items-center gap-1 hover:text-[#a63a2b]"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      <span>{openSource.orgs.length} Orgs</span>
                    </a>
                    <span className="text-[#857e71]">·</span>
                    <a
                      href="#cp"
                      className="inline-flex items-center gap-1 hover:text-[#a63a2b]"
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
                className="relative z-10 -mt-3 ml-auto mr-2 w-52 cursor-grab select-none rotate-[3.5deg]"
              >
                <div
                  className="tape-strip pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-12 -translate-x-1/2 rotate-[-3deg]"
                  aria-hidden="true"
                />
                <div className="sticky-note-mint rounded-sm px-4 py-3 text-left">
                  <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#286449]">
                    Next Milestone
                  </div>
                  <p className="mt-0.5 font-display text-sm font-semibold text-[#262421]">
                    Ship 5 more PRs &amp; hit {cp.codeforces.rating + 100}+ on CF!
                  </p>
                </div>
              </motion.div>
            </div>

            <div className="mt-1 self-start pl-4">
              <CurvedArrowDoodle className="h-10 w-24" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Masking-tape scrolling marquee across the full viewport seam */}
      <TapeMarquee items={MARQUEE_ITEMS} />
    </>
  );
}
