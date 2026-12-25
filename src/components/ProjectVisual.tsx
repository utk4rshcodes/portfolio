import { motion } from 'framer-motion';
import type { ProjectItem } from '../data/types';

export function ProjectVisual({ variant }: { variant: ProjectItem['visual'] }) {
  if (variant === 'hackathon') {
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#262421] bg-[#f4efe2] p-4 font-mono text-[11px] text-[#262421]">
        {/* Mini browser bar */}
        <div className="flex items-center justify-between border-b border-dashed border-[#262421]/25 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-[#262421]/50 bg-[#e89588]" />
            <span className="h-2 w-2 rounded-full border border-[#262421]/50 bg-[#f4e396]" />
            <span className="h-2 w-2 rounded-full border border-[#262421]/50 bg-[#9ecaa9]" />
            <span className="ml-2 text-[10px] font-semibold text-[#5a544b]">hackodec-bug2.onrender.com</span>
          </div>
          <span className="rounded border border-[#9a5409] bg-[#f4e396] px-1.5 py-0.5 text-[10px] font-bold text-[#854707]">
            ★ Winner
          </span>
        </div>

        {/* Wireframe hero card */}
        <div className="my-3 grid flex-1 grid-cols-12 gap-3 rounded-lg border-[1.5px] border-[#262421]/45 bg-[#fffdf8] p-3 transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="col-span-7 flex flex-col justify-center gap-2">
            <div className="h-2.5 w-16 rounded bg-[#f4e396]" />
            <div className="h-3.5 w-full rounded bg-[#262421]/80" />
            <div className="h-3 w-4/5 rounded bg-[#a63a2b]/75" />
            <div className="mt-1 h-2 w-11/12 rounded bg-[#262421]/18" />
            <div className="h-2 w-3/4 rounded bg-[#262421]/14" />
          </div>
          <div className="col-span-5 flex flex-col items-center justify-center rounded-md border border-dashed border-[#262421]/30 bg-[#f8f4ea] p-2">
            <motion.svg
              viewBox="0 0 48 48"
              fill="none"
              className="h-11 w-11"
              animate={{ rotate: [0, -4, 4, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M15 10h18v12a9 9 0 0 1-18 0V10Z"
                fill="#f4e396"
                stroke="#262421"
                strokeWidth="2.2"
              />
              <path d="M15 14h-5v4a5 5 0 0 0 5 5M33 14h5v4a5 5 0 0 1-5 5" stroke="#262421" strokeWidth="2" />
              <path d="M24 31v7M17 38h14" stroke="#a63a2b" strokeWidth="2.4" strokeLinecap="round" />
            </motion.svg>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-[#a63a2b]">
              Winner
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-[#5a544b]">
          <span>Codec 2026 · team build</span>
          <span className="font-semibold text-[#286449]">live</span>
        </div>
      </div>
    );
  }

  if (variant === 'game') {
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#262421] bg-[#f4efe2] p-4 font-mono text-[11px] text-[#262421]">
        <div className="flex items-center justify-between border-b border-dashed border-[#262421]/25 pb-2">
          <span className="font-semibold text-[#a63a2b]">DARBAR // CARD GAME</span>
          <span className="rounded border border-[#286449]/60 bg-[#e2f2e6] px-1.5 py-0.5 text-[10px] font-semibold text-[#286449]">
            Live
          </span>
        </div>

        {/* 4 classic Raja-Mantri-Chor-Sipahi parchment chits */}
        <div className="my-3 flex flex-1 items-center justify-center gap-2 rounded-lg border-[1.5px] border-[#262421]/40 bg-[#fffdf8] px-3 py-4">
          {[
            { label: 'Raja', pts: '1000', bg: '#f4e396', rotate: -5 },
            { label: 'Mantri', pts: '800', bg: '#e5edf3', rotate: 3 },
            { label: 'Sipahi', pts: '500', bg: '#d7eadc', rotate: -2 },
            { label: 'Chor', pts: '0', bg: '#f8e6e2', rotate: 5 },
          ].map((chit, i) => (
            <motion.div
              key={chit.label}
              animate={{ y: [0, i % 2 === 0 ? -5 : 4, 0] }}
              transition={{ duration: 2.8 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
              style={{ backgroundColor: chit.bg, rotate: `${chit.rotate}deg` }}
              className="flex h-20 flex-1 flex-col items-center justify-center rounded-md border-[1.5px] border-[#262421] shadow-[2px_2px_0_#262421] transition-transform group-hover:scale-105"
            >
              <span className="font-display text-xs font-bold text-[#262421] sm:text-sm">
                {chit.label}
              </span>
              <span className="mt-0.5 font-mono text-[9px] text-[#5a544b]">{chit.pts}</span>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[10px] text-[#5a544b]">
          <span>Pass &amp; Play · Solo Bots · Private Rooms</span>
          <span className="font-semibold text-[#2a4861]">JS</span>
        </div>
      </div>
    );
  }

  if (variant === 'pulseboard') {
    const heights = [34, 52, 40, 66, 46, 74, 60, 44, 68, 54, 80, 56, 48, 86, 62, 50, 70, 45];
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#262421] bg-[#f4efe2] p-4 font-mono text-[11px] text-[#262421]">
        <div className="flex items-center justify-between text-[#5a544b]">
          <span className="flex items-center gap-1.5 font-semibold text-[#262421]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#286449] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#286449]" />
            </span>
            prod-cluster-01
          </span>
          <span className="rounded border border-[#286449]/60 bg-[#e2f2e6] px-2 py-0.5 text-[10px] font-semibold text-[#286449]">
            99.98% ok
          </span>
        </div>

        <div className="my-3 flex h-24 items-end gap-1.5">
          {heights.map((h, i) => (
            <motion.div
              key={i}
              initial={{ height: '12%' }}
              whileInView={{ height: `${h}%` }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.55,
                delay: i * 0.025,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex-1 rounded-t-sm border border-[#262421]/60 transition-transform duration-200 group-hover:scale-y-105 origin-bottom"
              style={{
                background: i === 13 ? '#a63a2b' : i % 3 === 0 ? '#f4e396' : '#ddd5c2',
              }}
            />
          ))}
        </div>

        <div className="space-y-1.5 border-t border-dashed border-[#262421]/25 pt-2.5 text-[10px]">
          <div className="flex justify-between">
            <span>deploy #482 · api-gateway</span>
            <span className="font-semibold text-[#286449]">ready · 142ms</span>
          </div>
          <div className="flex justify-between text-[#5a544b]">
            <span>deploy #481 · web-client</span>
            <span>ready · 198ms</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'patchwork') {
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#262421] bg-[#f4efe2] p-4 font-mono text-[11px] text-[#262421]">
        <div className="flex items-center justify-between border-b border-dashed border-[#262421]/25 pb-2">
          <span className="font-semibold">
            $ patchwork :3000
            <span className="animate-caret ml-1 inline-block h-3 w-[6px] align-middle bg-[#a63a2b]" />
          </span>
          <span className="rounded border border-[#286449]/60 bg-[#e2f2e6] px-1.5 py-0.5 text-[10px] font-semibold text-[#286449]">
            200 OK
          </span>
        </div>

        <div className="my-2.5 space-y-1.5">
          <p className="text-[11px] font-semibold text-[#a63a2b]">→ POST /webhooks/stripe</p>
          <div className="rounded border border-[#262421]/45 bg-[#fffdf8] p-2.5 text-[10px] leading-relaxed transition-transform duration-300 group-hover:translate-x-1">
            <p className="text-[#5a544b]">{'{'}</p>
            <p className="pl-3">
              &quot;event&quot;: <span className="text-[#286449]">&quot;invoice.paid&quot;</span>,
            </p>
            <p className="pl-3">
              &quot;verified&quot;: <span className="font-semibold text-[#2a4861]">true</span>,
            </p>
            <p className="pl-3">&quot;replay_count&quot;: 2</p>
            <p className="text-[#5a544b]">{'}'}</p>
          </div>
        </div>

        <div className="flex justify-between text-[10px] text-[#5a544b]">
          <span>hmac-sha256 ✓</span>
          <span className="font-semibold text-[#262421]">12ms replay</span>
        </div>
      </div>
    );
  }

  if (variant === 'forma') {
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#262421] bg-[#f4efe2] p-4 text-[#262421]">
        <div className="flex items-center justify-between">
          <div className="inline-flex rounded border border-[#262421] bg-[#fffdf8] p-0.5 text-[10px] font-semibold">
            <span className="rounded-sm bg-[#f4e396] px-2 py-0.5">Preview</span>
            <span className="px-2 py-0.5 text-[#5a544b]">Code</span>
          </div>
          <span className="font-mono text-[10px] text-[#5a544b]">aria-ready</span>
        </div>

        <div className="my-3 flex items-center justify-center">
          <div className="w-full max-w-[235px] rounded-md border-[1.5px] border-[#262421] bg-[#fffdf8] p-3 shadow-[3px_3px_0px_#262421] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-1deg]">
            <div className="flex items-center gap-2 border-b border-dashed border-[#262421]/25 pb-2 text-[11px] text-[#5a544b]">
              <span className="font-mono font-semibold text-[#a63a2b]">⌘K</span>
              <span>Search primitives...</span>
            </div>
            <div className="mt-2 space-y-1 text-[11px] font-medium">
              <div className="flex justify-between rounded bg-[#f4e396] px-2 py-1">
                <span>Dialog Primitive</span>
                <span className="font-mono text-[10px]">↵</span>
              </div>
              <div className="rounded px-2 py-0.5 text-[#5a544b] transition-colors group-hover:bg-[#f1ebdc]">
                Tabs &amp; Indicator
              </div>
              <div className="px-2 py-0.5 text-[#857e71]">Toast Region</div>
            </div>
          </div>
        </div>

        <div className="flex justify-between font-mono text-[10px] text-[#5a544b]">
          <span>18 primitives</span>
          <span className="font-semibold text-[#286449]">a11y 100</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-[#262421] bg-[#f4efe2] p-4 font-mono text-[11px] text-[#262421]">
      <div className="flex items-center justify-between text-[#5a544b]">
        <span className="font-semibold text-[#262421]">Monthly Ledger</span>
        <span className="font-semibold text-[#286449]">94% tagged</span>
      </div>

      <div className="my-3.5 space-y-3">
        {[
          { label: 'Bills & Rent', pct: 68, fill: '#ddd5c2' },
          { label: 'Cloud / Tools', pct: 42, fill: '#a63a2b' },
          { label: 'Savings Goal', pct: 84, fill: '#f4e396' },
        ].map((row, idx) => (
          <div key={row.label}>
            <div className="mb-1 flex justify-between text-[10px]">
              <span>{row.label}</span>
              <span className="text-[#5a544b]">{row.pct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-sm border border-[#262421]/70 bg-[#fffdf8]">
              <motion.div
                initial={{ width: '0%' }}
                whileInView={{ width: `${row.pct}%` }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="h-full border-r border-[#262421]/50"
                style={{ background: row.fill }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between border-t border-dashed border-[#262421]/25 pt-2 text-[10px] text-[#5a544b]">
        <span>csv · idempotent</span>
        <span className="font-semibold text-[#262421]">10k rows/s</span>
      </div>
    </div>
  );
}
