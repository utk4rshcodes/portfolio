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
            <span className="ml-2 text-[10px] font-semibold text-[#5a544b]">
              hackodec-bug2.onrender.com
            </span>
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
              <path
                d="M15 14h-5v4a5 5 0 0 0 5 5M33 14h5v4a5 5 0 0 1-5 5"
                stroke="#262421"
                strokeWidth="2"
              />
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
