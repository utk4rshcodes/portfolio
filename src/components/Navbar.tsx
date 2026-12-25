import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Github, Menu, PencilLine, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useTheme } from '../context/ThemeContext';
import { HandDrawnThemeIcon, PaperPlaneMark } from './Doodles';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Open Source', href: '#open-source' },
  { label: 'CP Log', href: '#cp' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const { data, hasDraft, isEditMode, openStudio } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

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
      {/* Thin coral/terracotta ink scroll progress line */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[var(--terracotta)]"
        aria-hidden="true"
      />

      <header
        className={`sticky top-0 z-40 transition-colors duration-250 ${
          scrolled
            ? 'border-b border-[var(--ink-border-soft)] bg-[var(--paper-header)] shadow-[0_2px_0_var(--ink-shadow-soft)] backdrop-blur-md'
            : 'border-b border-[var(--ink-border-faint)] bg-[var(--paper-header)] backdrop-blur-sm'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6"
        >
          {/* Brand mark */}
          <a
            href="#top"
            className="group flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
          >
            <PaperPlaneMark className="h-7 w-7 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span className="font-display text-xl font-bold tracking-tight text-[var(--ink)]">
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
                  className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] ${
                    isActive
                      ? 'text-[var(--terracotta)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="paper-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute right-3 bottom-0.5 left-3 h-[2px] rounded-full bg-[var(--terracotta)]"
                    />
                  )}
                </a>
              );
            })}
          </div>

          {/* Right action buttons */}
          <div className="hidden items-center gap-2.5 md:flex">
            {/* Hand-drawn animated sun / moon toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light notebook theme' : 'Switch to dark notebook theme'}
              title={isDark ? 'Light notebook mode' : 'Dark notebook mode'}
              className="paper-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
            >
              <HandDrawnThemeIcon isDark={isDark} />
            </button>

            {isEditMode && (
              <button
                type="button"
                onClick={openStudio}
                className="paper-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-sans text-xs font-semibold"
                title="Draft edits & export portfolioData.json"
              >
                <PencilLine className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                <span>Edit Notes</span>
                {hasDraft && (
                  <span
                    className="ml-0.5 h-2 w-2 rounded-full bg-[var(--terracotta)]"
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink)] transition-transform hover:-translate-y-0.5 hover:text-[var(--terracotta)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>

          {/* Mobile controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light notebook theme' : 'Switch to dark notebook theme'}
              className="paper-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)]"
            >
              <HandDrawnThemeIcon isDark={isDark} />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="paper-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[var(--ink-border-faint)] bg-[var(--paper-bg)] md:hidden"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      activeSection === link.href
                        ? 'bg-[var(--badge-yellow-bg)] text-[var(--ink)]'
                        : 'text-[var(--ink-body)] hover:bg-[var(--paper-warm)]'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 flex items-center gap-2 border-t border-[var(--ink-border-faint)] pt-3">
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openStudio();
                      }}
                      className="paper-btn-secondary inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                    >
                      <PencilLine className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                      <span>Edit Notes{hasDraft ? ' •' : ''}</span>
                    </button>
                  )}
                  <a
                    href="#contact"
                    onClick={() => setMobileOpen(false)}
                    className="paper-btn-primary inline-flex flex-1 items-center justify-center rounded-lg px-3 py-2 font-display text-sm font-bold"
                  >
                    Say Hello
                  </a>
                  <a
                    href={data.profile.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub profile"
                    className="paper-btn-secondary inline-flex h-10 w-10 items-center justify-center rounded-lg"
                  >
                    <Github className="h-4 w-4" />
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
