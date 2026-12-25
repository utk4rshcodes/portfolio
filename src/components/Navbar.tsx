import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Github, Menu, PencilLine, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PaperPlaneMark } from './Doodles';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Open Source', href: '#open-source' },
  { label: 'CP Log', href: '#cp' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const { data, hasDraft, isEditMode, openStudio } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = ['work', 'open-source', 'cp', 'about', 'contact'];
    const updateActive = () => {
      const marker = window.innerHeight * 0.35;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= marker) {
          current = `#${id}`;
        }
      }
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  return (
    <>
      {/* Thin terracotta ink scroll progress line */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[#9e3c2d]"
        aria-hidden="true"
      />

      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'border-b border-[#2b2926]/20 bg-[#fbf8f1]/92 backdrop-blur-md shadow-[0_2px_0_rgba(43,41,38,0.06)]'
            : 'border-b border-[#2b2926]/10 bg-[#fbf8f1]/80 backdrop-blur-sm'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6"
        >
          {/* Brand mark */}
          <a
            href="#top"
            className="group flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e3c2d]/50 rounded-md"
          >
            <PaperPlaneMark className="h-7 w-7 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span className="font-display text-xl font-bold tracking-tight text-[#2b2926]">
              {data.profile.shortName || data.profile.name}
            </span>
          </a>

          {/* Center nav links */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#9e3c2d]'
                      : 'text-[#5c574f] hover:text-[#2b2926]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="paper-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute right-3 bottom-0.5 left-3 h-[2px] rounded-full bg-[#9e3c2d]"
                    />
                  )}
                </a>
              );
            })}
          </div>

          {/* Right action buttons (matching Paperplane button style) */}
          <div className="hidden items-center gap-2.5 md:flex">
            {isEditMode && (
              <button
                type="button"
                onClick={openStudio}
                className="paper-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-sans text-xs font-semibold"
                title="Draft edits & export portfolioData.json"
              >
                <PencilLine className="h-3.5 w-3.5 text-[#9e3c2d]" />
                <span>Edit Notes</span>
                {hasDraft && (
                  <span
                    className="ml-0.5 h-2 w-2 rounded-full bg-[#9e3c2d]"
                    aria-label="Unsaved local draft"
                  />
                )}
              </button>
            )}

            <a
              href="#contact"
              className="paper-btn-primary inline-flex items-center rounded-lg px-3.5 py-1.5 font-display text-sm font-bold"
            >
              Say Hello
            </a>

            <a
              href={data.profile.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2b2926] transition-transform hover:-translate-y-0.5 hover:text-[#9e3c2d]"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="paper-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-lg md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#2b2926]/15 bg-[#fbf8f1] md:hidden"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-[#2b2926] hover:bg-[#f3e29f]/55"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 flex items-center gap-2 border-t border-[#2b2926]/10 pt-3">
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openStudio();
                      }}
                      className="paper-btn-secondary flex-1 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                    >
                      <PencilLine className="h-3.5 w-3.5 text-[#9e3c2d]" />
                      <span>Edit Notes{hasDraft ? ' •' : ''}</span>
                    </button>
                  )}
                  <a
                    href="#contact"
                    onClick={() => setMobileOpen(false)}
                    className="paper-btn-primary flex-1 inline-flex items-center justify-center rounded-lg px-3 py-2 font-display text-sm font-bold"
                  >
                    Say Hello
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
