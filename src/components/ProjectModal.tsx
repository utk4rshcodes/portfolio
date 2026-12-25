import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, X } from 'lucide-react';
import type { ProjectItem } from '../data/types';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2926]/45 p-4 backdrop-blur-[2px] [perspective:1600px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, rotateY: -22, x: -34, scale: 0.96 }}
            animate={{ opacity: 1, rotateY: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 14, x: 26, scale: 0.96 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            onClick={(e) => e.stopPropagation()}
            className="paper-card notebook-page-turn bg-graph-paper relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="paper-btn-secondary absolute top-5 right-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-12">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#5c574f]">
                <span className="rounded border border-[#2b2926] bg-[#f3e29f] px-2 py-0.5 font-semibold text-[#2b2926]">
                  #{project.index}
                </span>
                <span>{project.category}</span>
                <span>·</span>
                <span>{project.year}</span>
                <span>·</span>
                <span>{project.role}</span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 font-display text-3xl font-bold text-[#2b2926] sm:text-4xl"
              >
                {project.title}
              </h3>
              <p className="mt-1 text-sm text-[#5c574f] sm:text-base">{project.tagline}</p>
            </div>

            <div className="mt-5 h-52 sm:h-56">
              <ProjectVisual variant={project.visual} />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              {project.details.metrics.map((m) => (
                <div
                  key={m.label}
                  className="paper-card-warm rounded-lg px-3 py-2.5 text-center"
                >
                  <div className="font-display text-xl font-bold text-[#9e3c2d]">{m.value}</div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#5c574f]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#2b2926]">
              <div>
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5c574f]">
                  Overview
                </h4>
                <p className="mt-1.5 text-[#3e3a35]">{project.details.overview}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#2b2926]/40 bg-[#fdfbf5] p-4">
                  <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9e3c2d]">
                    Problem
                  </h4>
                  <p className="mt-1.5 text-[#4f4a43]">{project.details.challenge}</p>
                </div>
                <div className="rounded-lg border border-[#2b2926]/40 bg-[#fdfbf5] p-4">
                  <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#2d6a4f]">
                    Approach
                  </h4>
                  <p className="mt-1.5 text-[#4f4a43]">{project.details.solution}</p>
                </div>
              </div>

              <div>
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5c574f]">
                  Highlights
                </h4>
                <ul className="mt-2 space-y-2">
                  {project.details.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[#3e3a35]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2d6a4f]" />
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
                  className="rounded border border-[#2b2926]/40 bg-[#f4efe2] px-2.5 py-1 font-mono text-xs text-[#2b2926]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-dashed border-[#2b2926]/25 pt-5">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="paper-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-display text-base font-bold"
                >
                  <span>Live Preview</span>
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
              {!project.liveUrl && !project.repoUrl && (
                <span className="rounded border border-dashed border-[#262421]/35 bg-[#f4efe2] px-3 py-1.5 font-mono text-xs text-[#5a544b]">
                  Live demo &amp; GitHub links will be added shortly.
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
