import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Sparkles } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ProjectCategory, ProjectItem } from '../data/types';
import {
  BinderClipSvg,
  FoldedChitDoodle,
  TinyBlinkStar,
  TrophyDoodle,
} from './Doodles';
import { HighlighterSweep, PencilCircle } from './MotionPrimitives';
import { ProjectModal } from './ProjectModal';
import { ProjectVisual } from './ProjectVisual';

const CATEGORIES: ProjectCategory[] = ['All', 'Full-Stack', 'Frontend', 'Systems'];

export function Projects() {
  const { data } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filtered =
    activeCategory === 'All'
      ? data.projects
      : data.projects.filter((project) => project.category === activeCategory);

  const visibleCategories = CATEGORIES.filter(
    (cat) => cat === 'All' || data.projects.some((p) => p.category === cat)
  );

  // Use clean 2-column side-by-side grid when there are 2 projects; bento layout for 3+
  const useTwoColumn = filtered.length === 2;
  const isAllView = activeCategory === 'All' && filtered.length >= 3;

  return (
    <section
      id="work"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
            01 · Selected Work
          </span>
          <h2 className="mt-3 flex flex-wrap items-center gap-2 font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
            <span>
              Projects pinned on{' '}
              <HighlighterSweep color="var(--highlight-yellow)">the board</HighlighterSweep>
            </span>
            <TinyBlinkStar color="var(--amber-ink)" className="h-4 w-4" delay="0.4s" />
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Click any index card to explore the full case study, architecture notes, and live
            deployment.
          </p>
        </div>

        {/* Animated layoutId tab filters — shown only when 3+ projects exist */}
        {data.projects.length > 2 && visibleCategories.length > 2 && (
          <div
            className="inline-flex w-fit flex-wrap rounded-lg border-[1.5px] border-[var(--ink-border-soft)] bg-[var(--paper-track)] p-1 shadow-[2px_2px_0_var(--ink-shadow)]"
            role="tablist"
            aria-label="Filter projects"
          >
            {visibleCategories.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`relative cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active ? 'text-[#262421]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-filter-highlight"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="paper-tab-active absolute inset-0 rounded-md"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Balanced 2-col for 2 projects, featured hero card for 3+ */}
      <motion.div
        layout
        className={`mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 ${
          useTwoColumn ? '' : 'lg:grid-cols-3'
        }`}
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((project, idx) => {
            const isHeroFeature = isAllView && idx === 0;
            const isAegisGuard = project.visual === 'hackathon';
            return (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, y: 22, rotate: idx % 2 === 0 ? -1.4 : 1.4 }}
                whileInView={{ opacity: 1, y: 0, rotate: idx % 2 === 0 ? -0.6 : 0.6 }}
                exit={{ opacity: 0, scale: 0.95 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={{ y: -6, rotate: 0, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22, delay: idx * 0.04 }}
                className={`group paper-peel relative ${
                  isHeroFeature ? 'md:col-span-2 lg:col-span-3' : ''
                }`}
              >
                {/* Metal binder clip on hero featured card */}
                {isHeroFeature ? (
                  <div
                    className="pointer-events-none absolute -top-5 left-10 z-20 hidden sm:block"
                    aria-hidden="true"
                  >
                    <BinderClipSvg className="h-9 w-11" />
                  </div>
                ) : (
                  <div
                    className="tape-strip pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-14 -translate-x-1/2"
                    style={{ rotate: idx % 2 === 0 ? '-2deg' : '2deg' }}
                    aria-hidden="true"
                  />
                )}

                <div
                  className={`paper-card flex h-full rounded-xl p-5 sm:p-6 ${
                    isHeroFeature
                      ? 'flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8'
                      : 'flex-col'
                  }`}
                >
                  {/* Visual preview — flexible min-height prevents clipping on small screens */}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className={`block w-full cursor-pointer rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] ${
                      isHeroFeature ? 'min-h-[15rem] lg:col-span-7 lg:min-h-[17.5rem]' : 'min-h-[13rem]'
                    }`}
                  >
                    <ProjectVisual variant={project.visual} />
                  </button>

                  {/* Card content */}
                  <div
                    className={`flex flex-1 flex-col ${
                      isHeroFeature ? 'lg:col-span-5' : 'mt-5'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--ink-muted)]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="paper-tab-active rounded px-1.5 py-0.5 font-semibold">
                          #{project.index}
                        </span>
                        <span>{project.category}</span>
                        {project.tags.includes('Winner') && (
                          <PencilCircle color="var(--terracotta)" delay={0.35}>
                            <span className="font-hand text-[11px] font-bold text-[var(--terracotta)]">
                              Codec 2026 Winner
                            </span>
                          </PencilCircle>
                        )}
                        {isHeroFeature && (
                          <span className="inline-flex items-center gap-1 rounded border border-[var(--terracotta)]/45 bg-[var(--badge-red-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--terracotta)]">
                            <Sparkles className="h-3 w-3" />
                            Featured
                          </span>
                        )}
                      </div>
                      <span>{project.year}</span>
                    </div>

                    <div className="mt-3 flex-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="cursor-pointer text-left focus-visible:outline-none focus-visible:underline"
                        >
                          <h3
                            className={`font-display font-bold text-[var(--ink)] transition-colors group-hover:text-[var(--terracotta)] ${
                              isHeroFeature ? 'text-3xl' : 'text-xl sm:text-2xl'
                            }`}
                          >
                            {project.title}
                          </h3>
                        </button>
                        {isAegisGuard ? (
                          <TrophyDoodle className="h-7 w-7 shrink-0" />
                        ) : (
                          <FoldedChitDoodle className="h-7 w-7 shrink-0" />
                        )}
                      </div>

                      <p className="mt-1 font-mono text-[11px] font-medium text-[var(--slate-ink)]">
                        {project.tagline}
                      </p>

                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-body)]">
                        {project.description}
                      </p>

                      {isHeroFeature && (
                        <div className="mt-4 grid grid-cols-3 gap-2.5">
                          {project.details.metrics.map((m) => (
                            <div
                              key={m.label}
                              className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-2.5 py-2 text-center"
                            >
                              <div className="font-display text-base font-bold text-[var(--terracotta)]">
                                {m.value}
                              </div>
                              <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-muted)]">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.tags.slice(0, isHeroFeature ? 5 : 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--ink-border-soft)] pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex cursor-pointer items-center gap-1 font-display text-sm font-bold text-[var(--terracotta)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
                      >
                        <span>Open case study</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>

                      <div className="flex items-center gap-3">
                        {project.repoUrl ? (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} GitHub`}
                            className="text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
                          >
                            <Github className="h-4 w-4" />
                          </a>
                        ) : null}
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} Live`}
                            className="text-[var(--ink-muted)] transition-colors hover:text-[var(--terracotta)]"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
