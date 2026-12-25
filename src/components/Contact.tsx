import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PaperPlaneMark } from './Doodles';

export function Contact() {
  const { data } = usePortfolio();
  const { profile } = data;
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const hasEndpoint = Boolean(profile.contactEndpoint && profile.contactEndpoint.trim());

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setErrorMsg('');

    if (hasEndpoint && profile.contactEndpoint) {
      setSending(true);
      try {
        const res = await fetch(profile.contactEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            _subject: `Portfolio postcard from ${name.trim()}`,
            _template: 'table',
            _url: window.location.href,
          }),
        });
        const payload = await res.json().catch(() => null);
        const failed =
          !res.ok || (payload && (payload.success === false || payload.success === 'false'));
        if (failed) {
          const msg = String(payload?.message || '');
          if (/activat/i.test(msg)) {
            setErrorMsg(
              `One-time step: FormSubmit sent an activation link to ${profile.email}. Open your inbox (or spam), click "Activate Form", then hit Stamp & Send again.`
            );
          } else {
            setErrorMsg(
              msg
                ? `${msg} — or email ${profile.email} directly.`
                : `Could not send right now — please email ${profile.email} directly.`
            );
          }
          return;
        }
        setSubmitted(true);
        setName('');
        setEmail('');
        setMessage('');
      } catch (err) {
        const msg = err instanceof Error && err.message ? err.message : '';
        setErrorMsg(
          msg
            ? `Sending failed (${msg}) — please email ${profile.email} directly.`
            : `Sending failed — please email ${profile.email} directly.`
        );
      } finally {
        setSending(false);
      }
      return;
    }

    const subject = encodeURIComponent(`Portfolio note from ${name.trim()}`);
    const body = encodeURIComponent(`${message.trim()}\n\n— ${name.trim()} (${email.trim()})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  }

  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl border-t-2 border-dashed border-[var(--ink-border-faint)] px-4 py-16 sm:px-6 lg:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, rotate: -0.4 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <div
          className="tape-strip pointer-events-none absolute -top-3 left-10 z-20 h-6 w-20 rotate-[-2.5deg]"
          aria-hidden="true"
        />
        <div
          className="tape-strip pointer-events-none absolute -top-3 right-10 z-20 hidden h-6 w-20 rotate-[2deg] sm:block"
          aria-hidden="true"
        />

        {/* Classic Airmail Postcard Frame */}
        <div className="paper-card overflow-hidden rounded-xl">
          <div className="airmail-stripe w-full" aria-hidden="true" />

          <div className="relative p-6 sm:p-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="paper-banner inline-block rounded px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
                    05 · Postcard
                  </span>

                  {/* Postage stamp badge */}
                  <div
                    className="hidden flex-col items-center justify-center rounded border-2 border-dashed border-[var(--terracotta)]/65 bg-[var(--paper-bg)] px-3 py-1.5 text-center rotate-[6deg] sm:flex"
                    aria-hidden="true"
                  >
                    <PaperPlaneMark className="h-5 w-5" />
                    <span className="mt-0.5 font-mono text-[8px] font-bold uppercase tracking-widest text-[var(--terracotta)]">
                      Air Mail
                    </span>
                    <span className="font-mono text-[7px] text-[var(--ink-muted)]">2026</span>
                  </div>
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                  Let&apos;s build something together.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  Open to internships, hackathons, open source collaborations, or chatting about
                  competitive programming and engineering.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className="paper-btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-display text-lg font-bold"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Send an email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="paper-btn-secondary inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[var(--sage-ink)]" />
                        <span className="text-[var(--sage-ink)]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[var(--ink-muted)]" />
                        <span>Copy address</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-dashed border-[var(--ink-border-faint)] pt-5 font-mono text-xs text-[var(--ink)]">
                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--terracotta)] hover:underline"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--terracotta)] hover:underline"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  {profile.socials.gitlab && (
                    <a
                      href={profile.socials.gitlab}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[var(--terracotta)] hover:underline"
                    >
                      <span>GitLab (GNOME)</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {profile.socials.x && (
                    <a
                      href={profile.socials.x}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[var(--terracotta)] hover:underline"
                    >
                      <span>X</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 lg:border-l-2 lg:border-dashed lg:border-[var(--ink-border-faint)] lg:pl-10">
                {submitted ? (
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0, rotate: -1 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="sticky-note flex h-full min-h-[250px] flex-col items-center justify-center rounded-lg p-6 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 16, delay: 0.1 }}
                      className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-[var(--paper-card)] text-[var(--sage-ink)]"
                    >
                      <Check className="h-6 w-6" />
                    </motion.div>
                    <h3 className="mt-4 font-display text-2xl font-bold text-[var(--sticky-text)]">
                      {hasEndpoint ? 'Message delivered!' : 'Draft opened in email app!'}
                    </h3>
                    <p className="mt-2 max-w-sm text-sm text-[var(--sticky-sub)]">
                      {hasEndpoint
                        ? `Thanks for reaching out — I'll reply to you shortly from ${profile.email}.`
                        : `If your mail app didn't open automatically, email me directly at ${profile.email}.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="paper-btn-secondary mt-5 cursor-pointer rounded-lg px-4 py-1.5 text-xs font-semibold"
                    >
                      Write another note
                    </button>
                  </motion.div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-xl border border-[var(--ink-border-soft)] bg-[var(--paper-warm)] p-5 sm:p-6"
                  >
                    <div className="grid grid-cols-1 gap-3.5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                        >
                          From (Name)
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Rivera"
                          className="w-full rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink)] placeholder-[var(--ink-soft)] focus:border-[var(--terracotta)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                        >
                          Reply-To (Email)
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@example.com"
                          className="w-full rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink)] placeholder-[var(--ink-soft)] focus:border-[var(--terracotta)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write a quick note..."
                        className="w-full resize-none rounded-lg border border-[var(--ink-border-soft)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink)] placeholder-[var(--ink-soft)] focus:border-[var(--terracotta)] focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p className="rounded-lg border border-[var(--terracotta)] bg-[var(--badge-red-bg)] px-3 py-2 text-xs text-[var(--terracotta)]">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {hasEndpoint ? 'Direct inbox delivery' : 'Opens your email client'}
                      </span>
                      <button
                        type="submit"
                        disabled={sending}
                        className="paper-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-display text-sm font-bold disabled:opacity-60"
                      >
                        <span>{sending ? 'Sending...' : 'Stamp & Send'}</span>
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          <div className="airmail-stripe w-full" aria-hidden="true" />
        </div>
      </motion.div>
    </section>
  );
}
