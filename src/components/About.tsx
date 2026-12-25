import { motion } from 'framer-motion';
import { Code2, Database, Terminal } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { HighlighterSweep } from './MotionPrimitives';

const GROUP_ICONS = [Code2, Database, Terminal];

export function About() {
  const { data } = usePortfolio();
  const { profile, experience, skills } = data;

  return (
    <section
      id="about"
      className="mx-auto max-w-6xl border-t-2 border-dashed border-[#262421]/18 px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Left bio + quick facts */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-5"
        >
          <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#262421]">
            04 · About &amp; Stack
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-[#262421] sm:text-4xl">
            How I work &amp;{' '}
            <HighlighterSweep color="rgba(248, 216, 206, 0.9)">what I use</HighlighterSweep>
          </h2>

          <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#4e4941] sm:text-base">
            {profile.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3.5">
            {profile.quickFacts.map((fact, idx) => (
              <motion.div
                key={fact.label}
                whileHover={{ y: -3, rotate: idx % 2 === 0 ? -0.8 : 0.8 }}
                className="paper-card-warm rounded-xl p-3.5"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a544b]">
                  {fact.label}
                </div>
                <div className="mt-0.5 font-display text-base font-bold text-[#262421] sm:text-lg">
                  {fact.value}
                </div>
              </motion.div>
            ))}
          </div>

          {profile.goals && profile.goals.length > 0 && (
            <motion.div
              whileHover={{ rotate: 0, y: -2 }}
              className="relative mt-7 rotate-[-0.8deg]"
            >
              <div
                className="tape-strip pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-14 -translate-x-1/2 rotate-[1.5deg]"
                aria-hidden="true"
              />
              <div className="sticky-note rounded-md p-5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7e6a26]">
                  Current Goals
                </div>
                <ul className="mt-2.5 space-y-2 text-sm font-medium text-[#262421]">
                  {profile.goals.map((goal) => (
                    <li key={goal} className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-mono text-xs font-bold text-[#a63a2b]">
                        →
                      </span>
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Right Experience timeline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="lg:col-span-7"
        >
          <div className="mb-5 flex items-center justify-between border-b border-dashed border-[#262421]/25 pb-3">
            <h3 className="font-display text-2xl font-bold text-[#262421]">
              Journey &amp; Education
            </h3>
            {profile.resumeUrl && profile.resumeUrl !== '#' && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs font-semibold text-[#a63a2b] hover:underline"
              >
                Resume PDF ↗
              </a>
            )}
          </div>

          <div className="relative space-y-5 border-l-2 border-dashed border-[#262421]/30 pl-6 sm:pl-7">
            {experience.map((item, idx) => (
              <motion.div
                key={`${item.company}-${item.period}`}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="relative"
              >
                {idx === 0 && (
                  <span className="absolute -left-[31px] top-3 h-3 w-3 animate-ping rounded-full bg-[#a63a2b]/50 sm:-left-[35px]" />
                )}
                <span
                  className={`absolute -left-[31px] top-3 h-3 w-3 rounded-full border-2 border-[#262421] sm:-left-[35px] ${
                    idx === 0 ? 'bg-[#a63a2b]' : 'bg-[#f4e396]'
                  }`}
                />
                <div className="paper-card paper-card-hover rounded-xl p-5">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <h4 className="font-display text-lg font-bold text-[#262421]">
                        {item.role}
                      </h4>
                      <p className="text-sm text-[#5a544b]">
                        {item.company} · {item.location}
                      </p>
                    </div>
                    <span className="w-fit rounded border border-[#262421] bg-[#f4e396] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#262421]">
                      {item.period}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#4e4941]">{item.summary}</p>
                  <ul className="mt-3 space-y-1.5 text-sm text-[#262421]">
                    {item.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a63a2b]" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Tactile Stack cards */}
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {skills.map((group, idx) => {
          const Icon = GROUP_ICONS[idx % GROUP_ICONS.length];
          return (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="paper-card paper-card-hover rounded-xl p-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#262421] bg-[#f4e396] text-[#262421] shadow-[2px_2px_0_#262421]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#262421]">{group.title}</h3>
                  <p className="text-xs text-[#5a544b]">{group.caption}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <motion.span
                    key={item}
                    whileHover={{ y: -2, rotate: -2 }}
                    className="cursor-default rounded border border-[#262421]/35 bg-[#f1ebdc] px-2.5 py-1 font-mono text-xs text-[#262421] transition-colors hover:bg-[#f4e396]"
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
