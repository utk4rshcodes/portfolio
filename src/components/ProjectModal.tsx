import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Github,
  Layers,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../data/types';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import { PencilCircle } from './MotionPrimitives';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocusTrap(Boolean(project), modalRef, onClose);

  const isAegisGuard = project?.id === 'aegisguard';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--paper-backdrop)] p-3 backdrop-blur-[2px] [perspective:1600px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            ref={modalRef}
            tabIndex={-1}
            initial={{ opacity: 0, rotateY: -18, x: -24, scale: 0.96 }}
            animate={{ opacity: 1, rotateY: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 12, x: 20, scale: 0.96 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            onClick={(e) => e.stopPropagation()}
            className="paper-card notebook-page-turn bg-graph-paper relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl p-5 focus:outline-none sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="paper-btn-secondary absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] sm:top-5 sm:right-5"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-12">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
                <span className="paper-tab-active rounded px-2 py-0.5 font-semibold">
                  #{project.index}
                </span>
                <span>{project.category}</span>
                <span>·</span>
                <span>{project.year}</span>
                <span>·</span>
                <span>{project.role}</span>
                {project.tags.includes('Winner') && (
                  <PencilCircle color="var(--terracotta)" delay={0.2}>
                    <span className="font-hand text-[11px] font-bold text-[var(--terracotta)]">
                      Codec 2026 Winner
                    </span>
                  </PencilCircle>
                )}
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 font-display text-2xl font-bold text-[var(--ink)] sm:text-4xl"
              >
                {project.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-[var(--slate-ink)] sm:text-base">
                {project.tagline}
              </p>
            </div>

            <div className="mt-5 min-h-[13.5rem]">
              <ProjectVisual variant={project.visual} />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
              {project.details.metrics.map((m) => (
                <div
                  key={m.label}
                  className="paper-card-warm rounded-lg px-2.5 py-2.5 text-center"
                >
                  <div className="font-display text-base font-bold text-[var(--terracotta)] sm:text-xl">
                    {m.value}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-muted)] sm:text-[10px]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--ink)]">
              {/* Project Overview */}
              <div>
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Project Overview
                </h4>
                <p className="mt-1.5 text-[var(--ink-body)]">{project.details.overview}</p>
              </div>

              {/* Problem & Technical Approach */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-4">
                  <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--terracotta)]">
                    Real-World Problem
                  </h4>
                  <p className="mt-1.5 text-[var(--ink-body)]">{project.details.challenge}</p>
                </div>
                <div className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-4">
                  <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--sage-ink)]">
                    Technical Approach
                  </h4>
                  <p className="mt-1.5 text-[var(--ink-body)]">{project.details.solution}</p>
                </div>
              </div>

              {/* Notebook-style Architecture Diagram */}
              {project.details.architecture && project.details.architecture.length > 0 && (
                <div className="rounded-xl border-[1.5px] border-dashed border-[var(--ink-border-soft)] bg-[var(--paper-warm)] p-4 sm:p-5">
                  <h4 className="mb-3 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--slate-ink)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Architecture Flow</span>
                  </h4>

                  <div className="flex flex-col items-stretch gap-2.5 md:flex-row md:items-center">
                    {project.details.architecture.map((step, i) => (
                      <div key={step.label} className="contents">
                        <div
                          className={`flex-1 rounded-lg border-[1.5px] px-3 py-3 text-center shadow-[2px_2px_0_var(--ink-shadow)] ${
                            i === 1
                              ? 'border-[var(--sage-ink)] bg-[var(--badge-green-bg)]'
                              : i === 0
                              ? 'border-[var(--terracotta)]/60 bg-[var(--badge-red-bg)]'
                              : 'border-[var(--slate-ink)]/60 bg-[var(--badge-blue-bg)]'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-[var(--ink)]">
                            {step.label}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                            {step.caption}
                          </div>
                        </div>
                        {i < project.details.architecture!.length - 1 && (
                          <div className="flex justify-center text-[var(--terracotta)]">
                            <ArrowDown className="h-4 w-4 md:hidden" />
                            <ArrowRight className="hidden h-5 w-5 md:block" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Modules (Scanner, Protected Agent, Benchmark Lab) */}
              {project.details.modules && project.details.modules.length > 0 && (
                <div>
                  <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    <Layers className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                    <span>Core Modules (Live App)</span>
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {project.details.modules.map((mod) => (
                      <div
                        key={mod.name}
                        className="rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] p-3.5"
                      >
                        <h5 className="font-display text-sm font-bold text-[var(--ink)]">
                          {mod.name}
                        </h5>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-body)]">
                          {mod.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verified Stack Note */}
              {project.details.stackNote && (
                <div className="rounded-lg border border-[var(--slate-ink)]/40 bg-[var(--badge-blue-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--slate-ink)]">
                    Verified Technology Stack:{' '}
                  </span>
                  {project.details.stackNote}
                </div>
              )}

              {/* Hackathon Achievement */}
              {project.details.achievement && (
                <div className="sticky-note rounded-lg px-4 py-3.5 text-xs leading-relaxed text-[var(--sticky-text)]">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--sticky-label)]">
                    <Trophy className="h-3.5 w-3.5 text-[var(--sticky-accent)]" />
                    <span>Hackathon Achievement</span>
                  </div>
                  <p className="mt-1 text-[var(--sticky-text)]">{project.details.achievement}</p>
                </div>
              )}

              {/* Highlights */}
              <div>
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Highlights
                </h4>
                <ul className="mt-2 space-y-2">
                  {project.details.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[var(--ink-body)]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sage-ink)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-[var(--ink-border-soft)] bg-[var(--paper-warm)] px-2.5 py-1 font-mono text-xs text-[var(--ink)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-dashed border-[var(--ink-border-soft)] pt-5">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="paper-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-display text-base font-bold"
                >
                  <span>{isAegisGuard ? 'Live Demonstration' : 'Live Preview'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="paper-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
                >
                  <Github className="h-4 w-4" />
                  <span>Source Code</span>
                </a>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
