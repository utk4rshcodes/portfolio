// Auto-syncs Codeforces, LeetCode, CodeChef, and GitHub Open Source metrics
// into src/data/portfolioData.json. Safe by design: if any platform fails or
// rate-limits, its previous values are preserved untouched.
//
// Zero external dependencies (Node 18+ built-in fetch).

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, '../src/data/portfolioData.json');
const USER_AGENT = 'portfolio-notebook-sync/1.0 (+https://github.com)';

function formatRankTitle(raw) {
  if (!raw) return 'Unrated';
  return raw
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function getGitHubHandle(url) {
  if (!url) return '';
  const match = url.match(/github\.com\/([^/?#]+)/i);
  return match ? match[1] : '';
}

function sampleTail(values, maxLen = 18) {
  if (values.length <= maxLen) return values;
  const step = (values.length - 1) / (maxLen - 1);
  const out = [];
  for (let i = 0; i < maxLen; i++) {
    out.push(values[Math.round(i * step)]);
  }
  return out;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'User-Agent': USER_AGENT,
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.json();
}

async function fetchText(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (compatible; portfolio-notebook-sync/1.0; +https://github.com)',
      Accept: 'text/html,application/xhtml+xml',
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.text();
}

/* ------------------------------------------------------------------ */
/* 1. Codeforces (Official Public API)                                */
/* ------------------------------------------------------------------ */
async function syncCodeforces(current) {
  const handle = current?.handle;
  if (!handle) return { updated: false, reason: 'No Codeforces handle set' };

  const [infoRes, ratingRes, statusRes] = await Promise.all([
    fetchJson(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
    fetchJson(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`),
    fetchJson(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=10000`),
  ]);

  if (infoRes.status !== 'OK' || !infoRes.result?.[0]) {
    throw new Error(infoRes.comment || 'Codeforces user.info failed');
  }

  const user = infoRes.result[0];
  const contests = ratingRes.status === 'OK' && Array.isArray(ratingRes.result) ? ratingRes.result : [];
  const submissions = statusRes.status === 'OK' && Array.isArray(statusRes.result) ? statusRes.result : [];

  const solvedSet = new Set();
  for (const sub of submissions) {
    if (sub.verdict === 'OK' && sub.problem) {
      const key = sub.problem.contestId
        ? `${sub.problem.contestId}-${sub.problem.index}`
        : `${sub.problem.name}-${sub.problem.index}`;
      solvedSet.add(key);
    }
  }

  const bestContestRank = contests.reduce(
    (best, c) => (typeof c.rank === 'number' && c.rank < best ? c.rank : best),
    Infinity
  );

  const ratingHistory = sampleTail(
    contests.map((c) => c.newRating).filter((n) => typeof n === 'number'),
    18
  );

  const next = {
    ...current,
    handle: user.handle || handle,
    profileUrl: `https://codeforces.com/profile/${user.handle || handle}`,
    rating: typeof user.rating === 'number' ? user.rating : 0,
    maxRating: typeof user.maxRating === 'number' ? user.maxRating : 0,
    rank: formatRankTitle(user.rank),
    maxRank: formatRankTitle(user.maxRank),
    solved: solvedSet.size,
    contests: contests.length,
    bestRank: Number.isFinite(bestContestRank) ? `#${bestContestRank.toLocaleString('en-US')}` : '—',
    ...(ratingHistory.length >= 2 ? { ratingHistory } : {}),
  };

  // Keep up to 30 most recent rated contests for non-destructive archive merge
  const recentContests = contests
    .slice(-30)
    .reverse()
    .map((c) => {
      const dateStr = new Date(c.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10);
      const delta = c.newRating - c.oldRating;
      const sign = delta >= 0 ? `+${delta}` : `${delta}`;
      return {
        id: `cf-auto-${c.contestId}`,
        platform: 'codeforces',
        title: c.contestName,
        kind: 'Contest',
        difficulty: `Rank #${c.rank}`,
        topic: `${c.oldRating} → ${c.newRating} (${sign})`,
        date: dateStr,
        note: `Auto-synced from Codeforces official API.`,
        url: `https://codeforces.com/contest/${c.contestId}`,
      };
    });

  return { updated: true, stats: next, recentContests };
}

/* ------------------------------------------------------------------ */
/* 2. LeetCode (Public GraphQL)                                       */
/* ------------------------------------------------------------------ */
async function syncLeetCode(current) {
  const handle = current?.handle;
  if (!handle) return { updated: false, reason: 'No LeetCode handle set' };

  const query = `
    query getUserProfile($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        username
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        profile {
          ranking
        }
        activeBadge {
          displayName
        }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        topPercentage
        badge {
          name
        }
      }
      userContestRankingHistory(username: $username) {
        attended
        rating
        ranking
        problemsSolved
        totalProblems
        contest {
          title
          startTime
        }
      }
    }
  `;

  const res = await fetchJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `https://leetcode.com/u/${handle}/`,
    },
    body: JSON.stringify({ query, variables: { username: handle } }),
  });

  const matched = res?.data?.matchedUser;
  if (!matched) {
    throw new Error(`LeetCode user "${handle}" not found or blocked`);
  }

  const allCounts = Object.fromEntries(
    (res.data.allQuestionsCount || []).map((q) => [q.difficulty, q.count])
  );
  const acCounts = Object.fromEntries(
    (matched.submitStats?.acSubmissionNum || []).map((q) => [q.difficulty, q.count])
  );

  const contest = res.data.userContestRanking;
  const historyRaw = (res.data.userContestRankingHistory || [])
    .filter((item) => item.attended && typeof item.rating === 'number')
    .map((item) => Math.round(item.rating));

  const currentRating = contest?.rating ? Math.round(contest.rating) : 0;
  const maxRating = historyRaw.length > 0 ? Math.max(...historyRaw, currentRating) : currentRating;
  const topPct =
    typeof contest?.topPercentage === 'number'
      ? `Top ${contest.topPercentage.toFixed(1)}%`
      : matched.profile?.ranking
      ? `#${matched.profile.ranking.toLocaleString('en-US')}`
      : '—';

  const badge =
    contest?.badge?.name || matched.activeBadge?.displayName || 'Coder';

  const ratingHistory = sampleTail(historyRaw, 18);

  const lcAttendedContests = (res.data.userContestRankingHistory || [])
    .filter((item) => item.attended && item.contest?.title)
    .slice(-30)
    .reverse()
    .map((item) => {
      const dateStr = item.contest.startTime
        ? new Date(item.contest.startTime * 1000).toISOString().slice(0, 10)
        : '';
      const solvedPart =
        typeof item.problemsSolved === 'number' && typeof item.totalProblems === 'number'
          ? `${item.problemsSolved}/${item.totalProblems} solved`
          : 'Attended';
      return {
        id: `lc-auto-${item.contest.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        platform: 'leetcode',
        title: item.contest.title,
        kind: 'Contest',
        difficulty: item.ranking ? `Rank #${item.ranking}` : 'Rated',
        topic: `${Math.round(item.rating || 0)} rating · ${solvedPart}`,
        date: dateStr,
        note: 'Auto-synced from LeetCode GraphQL.',
        url: `https://leetcode.com/contest/`,
      };
    });

  return {
    updated: true,
    recentContests: lcAttendedContests,
    stats: {
      ...current,
      handle: matched.username || handle,
      profileUrl: `https://leetcode.com/u/${matched.username || handle}/`,
      rating: currentRating,
      maxRating,
      globalRank: topPct,
      solved: acCounts.All ?? (acCounts.Easy || 0) + (acCounts.Medium || 0) + (acCounts.Hard || 0),
      easy: acCounts.Easy ?? current.easy,
      easyTotal: allCounts.Easy ?? current.easyTotal,
      medium: acCounts.Medium ?? current.medium,
      mediumTotal: allCounts.Medium ?? current.mediumTotal,
      hard: acCounts.Hard ?? current.hard,
      hardTotal: allCounts.Hard ?? current.hardTotal,
      badge,
      contests: contest?.attendedContestsCount ?? 0,
      ...(ratingHistory.length >= 2 ? { ratingHistory } : {}),
    },
  };
}

/* ------------------------------------------------------------------ */
/* 3. CodeChef (Public Profile HTML, Graceful Fallback)               */
/* ------------------------------------------------------------------ */
function computeCodeChefDivision(rating) {
  if (rating >= 2000) return 'Div 1';
  if (rating >= 1600) return 'Div 2';
  if (rating >= 1400) return 'Div 3';
  return 'Div 4';
}

async function syncCodeChef(current) {
  const handle = current?.handle;
  if (!handle) return { updated: false, reason: 'No CodeChef handle set' };

  const html = await fetchText(`https://www.codechef.com/users/${encodeURIComponent(handle)}`);

  // If CodeChef served a bot/challenge page, abort safely without overwriting
  if (!html.includes('rating-number') && !html.includes('all_rating')) {
    throw new Error('CodeChef page did not expose profile stats (possible bot check or layout change)');
  }

  const ratingMatch = html.match(/<(?:div|span)[^>]*class=["'][^"']*\brating-number\b[^"']*["'][^>]*>\s*(\d+)/i);
  const maxRatingMatch = html.match(/Highest Rating\s*(\d+)/i);
  const starsMatch = html.match(/<(?:div|span)[^>]*class=["'][^"']*\brating-star\b[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|span)>/i);
  const starSpanCount = (starsMatch?.[1]?.match(/★|&#9733;/g) || []).length;
  const globalRankMatch = html.match(/Global Rank[\s\S]*?<strong>\s*([0-9,]+)\s*<\/strong>/i);
  const solvedMatch = html.match(/Total Problems Solved:\s*(\d+)/i);
  const contestsMatch = html.match(/Contests\s*\((\d+)\)/i);

  let ratingHistory = [];
  let contestHistoryCount = 0;
  let hasRatingArray = false;
  const allRatingMatch = html.match(/var\s+all_rating\s*=\s*(\[[\s\S]*?\]);/);
  if (allRatingMatch) {
    try {
      const parsed = JSON.parse(allRatingMatch[1]);
      if (Array.isArray(parsed)) {
        hasRatingArray = true;
        contestHistoryCount = parsed.length;
        ratingHistory = sampleTail(
          parsed.map((item) => Number(item.rating)).filter((n) => Number.isFinite(n) && n > 0),
          18
        );
      }
    } catch {
      // ignore malformed inline script array
    }
  }

  const isExplicitlyUnrated = hasRatingArray && contestHistoryCount === 0 && !ratingMatch;
  const rating = isExplicitlyUnrated
    ? 0
    : ratingMatch
    ? Number(ratingMatch[1])
    : ratingHistory.length > 0
    ? ratingHistory[ratingHistory.length - 1]
    : current.rating;

  const maxRating = isExplicitlyUnrated
    ? 0
    : maxRatingMatch
    ? Number(maxRatingMatch[1])
    : ratingHistory.length > 0
    ? Math.max(...ratingHistory, rating)
    : Math.max(0, rating);

  let stars = 0;
  if (!isExplicitlyUnrated) {
    if (starSpanCount > 0) {
      stars = starSpanCount;
    } else if (rating > 0) {
      if (rating >= 2500) stars = 7;
      else if (rating >= 2200) stars = 6;
      else if (rating >= 2000) stars = 5;
      else if (rating >= 1800) stars = 4;
      else if (rating >= 1600) stars = 3;
      else if (rating >= 1400) stars = 2;
      else stars = 1;
    }
  }

  return {
    updated: true,
    stats: {
      ...current,
      handle,
      profileUrl: `https://www.codechef.com/users/${handle}`,
      rating,
      maxRating,
      stars,
      division: rating > 0 ? computeCodeChefDivision(rating) : 'Unrated',
      globalRank: isExplicitlyUnrated ? '—' : globalRankMatch ? `#${globalRankMatch[1]}` : current.globalRank,
      solved: solvedMatch ? Number(solvedMatch[1]) : current.solved,
      contests: hasRatingArray
        ? contestHistoryCount
        : contestsMatch
        ? Number(contestsMatch[1])
        : current.contests,
      ...(ratingHistory.length >= 2 ? { ratingHistory } : { ratingHistory: [] }),
    },
  };
}

/* ------------------------------------------------------------------ */
/* 4. GitHub Open Source (REST API)                                   */
/* ------------------------------------------------------------------ */
async function syncGitHub(currentOpenSource, githubUrl) {
  const handle = getGitHubHandle(githubUrl);
  if (!handle) return { updated: false, reason: 'No GitHub username found in profile.socials.github' };

  const token = process.env.GITHUB_TOKEN || '';
  const headers = {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const [orgsRes, prsRes] = await Promise.all([
    fetchJson(`https://api.github.com/users/${encodeURIComponent(handle)}/orgs`, { headers }),
    fetchJson(
      `https://api.github.com/search/issues?q=${encodeURIComponent(`type:pr author:${handle}`)}&sort=updated&order=desc&per_page=50`,
      { headers }
    ),
  ]);

  // Build auto-synced orgs while preserving manual entries
  const manualOrgs = (currentOpenSource.orgs || []).filter((o) => o.source !== 'github');
  const syncedOrgs = Array.isArray(orgsRes)
    ? orgsRes.map((org) => ({
        id: `gh-org-${org.login}`,
        name: org.login,
        handle: `@${org.login}`,
        role: 'Member',
        period: 'Public Org',
        reposCount: 1,
        url: `https://github.com/${org.login}`,
        focus: org.description || 'Public GitHub organisation membership.',
        source: 'github',
      }))
    : [];

  // Build auto-synced PR records while keeping manual entries intact
  const manualRecords = (currentOpenSource.records || []).filter((r) => r.source !== 'github');
  const manualUrls = new Set(manualRecords.map((r) => r.url));
  const syncedRecords = Array.isArray(prsRes?.items)
    ? prsRes.items
        .filter((item) => item.html_url && !manualUrls.has(item.html_url))
        .slice(0, 50)
        .map((item) => {
          const repo = (item.repository_url || '').replace('https://api.github.com/repos/', '');
          const orgName = repo.split('/')[0] || handle;
          const isMerged = Boolean(item.pull_request?.merged_at);
          const status = isMerged ? 'Merged' : item.state === 'open' ? 'Open' : 'Closed';
          const date = (item.pull_request?.merged_at || item.updated_at || item.created_at || '').slice(0, 10);
          return {
            id: `gh-pr-${item.id}`,
            org: orgName,
            repo: repo || handle,
            number: `#${item.number}`,
            title: item.title,
            status,
            date,
            summary: isMerged
              ? 'Merged pull request (auto-synced from GitHub).'
              : item.state === 'open'
              ? 'Open pull request awaiting review (auto-synced from GitHub).'
              : 'Closed pull request (auto-synced from GitHub).',
            url: item.html_url,
            tags: ['GitHub', isMerged ? 'PR Merged' : item.state === 'open' ? 'PR Open' : 'PR Closed'],
            source: 'github',
          };
        })
    : [];

  // Derive contributed-to org cards from public PRs if no public org memberships are listed
  const orgReposMap = new Map();
  for (const rec of syncedRecords) {
    if (rec.org && rec.org.toLowerCase() !== handle.toLowerCase()) {
      const existing = orgReposMap.get(rec.org) || { repos: new Set(), latestDate: rec.date };
      existing.repos.add(rec.repo);
      if (rec.date > existing.latestDate) existing.latestDate = rec.date;
      orgReposMap.set(rec.org, existing);
    }
  }
  const derivedOrgs = Array.from(orgReposMap.entries()).map(([orgName, info]) => ({
    id: `gh-contrib-${orgName}`,
    name: orgName,
    handle: `@${orgName}`,
    role: 'Contributor',
    period: `Active ${info.latestDate.slice(0, 4) || '2026'}`,
    reposCount: info.repos.size,
    url: `https://github.com/${orgName}`,
    focus: `Pull requests submitted to ${Array.from(info.repos).join(', ')}.`,
    source: 'github',
  }));

  const orgsToUse = syncedOrgs.length > 0 ? syncedOrgs : derivedOrgs;
  const nextOrgs = orgsToUse.length > 0 ? [...orgsToUse, ...manualOrgs] : currentOpenSource.orgs;
  const nextRecords =
    syncedRecords.length > 0 ? [...syncedRecords, ...manualRecords] : currentOpenSource.records;

  return {
    updated: true,
    orgsCount: orgsToUse.length,
    prsCount: syncedRecords.length,
    openSource: {
      ...currentOpenSource,
      orgs: nextOrgs,
      records: nextRecords,
    },
  };
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function getGitLabHandle(url) {
  if (!url) return '';
  const match = url.match(/gitlab\.gnome\.org\/([^/?#]+)/i);
  return match ? match[1] : '';
}

async function fetchGnomeMrMeta(mrUrl) {
  const cleanUrl = mrUrl.split('#')[0];
  const html = await fetchText(cleanUrl, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
  });
  const stateRaw = html.match(/data-state="(merged|opened|closed)"/i)?.[1]?.toLowerCase() || '';
  const rawTitle = decodeXmlEntities(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '')
    .replace(/\s+/g, ' ')
    .trim();
  // GitLab title format: "Fix foo (!306) · Merge requests · GNOME / repo · GitLab"
  const cleanTitle = rawTitle.replace(/\s*\(!\d+\)\s*·\s*Merge requests[\s\S]*$/i, '').trim();
  const status =
    stateRaw === 'merged' ? 'Merged' : stateRaw === 'closed' ? 'Closed' : stateRaw === 'opened' ? 'Open' : null;
  return { cleanUrl, status, title: cleanTitle };
}

/* ------------------------------------------------------------------ */
/* 5. GNOME GitLab (calendar.json + Atom + activity.json + MR states) */
/* ------------------------------------------------------------------ */
async function syncGnomeGitLab(gitlabUrl, existingRecords = []) {
  const handle = getGitLabHandle(gitlabUrl);
  if (!handle) return { updated: false, reason: 'No GNOME GitLab handle set' };

  const [calendar, atomXml, activityJson] = await Promise.all([
    fetchJson(`https://gitlab.gnome.org/users/${encodeURIComponent(handle)}/calendar.json`),
    fetchText(`https://gitlab.gnome.org/${encodeURIComponent(handle)}.atom`, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/atom+xml, text/xml',
      },
    }),
    fetchJson(`https://gitlab.gnome.org/users/${encodeURIComponent(handle)}/activity.json?limit=60`, {
      headers: { Accept: 'application/json' },
    }).catch(() => ({ html: '' })),
  ]);

  const calendarEntries = Object.entries(calendar || {});
  const totalContributions = calendarEntries.reduce((sum, [, c]) => sum + (Number(c) || 0), 0);
  const activeDays = calendarEntries.filter(([, c]) => (Number(c) || 0) > 0).length;

  const entryBlocks = [...atomXml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const projectsSet = new Set();
  const mrMap = new Map();
  const issueMap = new Map();

  // Seed with previously tracked GNOME MRs so older MRs keep getting status updates
  for (const prev of existingRecords) {
    if (prev.source === 'gitlab' && prev.tags?.includes('MR') && prev.url) {
      const m = prev.url.match(/gitlab\.gnome\.org\/GNOME\/([^/?#]+)\/-\/merge_requests\/(\d+)/i);
      if (m) {
        const key = `${m[1]}!${m[2]}`;
        projectsSet.add(m[1]);
        mrMap.set(key, {
          ...prev,
          url: `https://gitlab.gnome.org/GNOME/${m[1]}/-/merge_requests/${m[2]}`,
          hasTitle: !prev.title.startsWith('Merge request '),
        });
      }
    }
  }

  for (const match of entryBlocks) {
    const block = match[1];
    const title = decodeXmlEntities(block.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1]?.trim() || '');
    const href = decodeXmlEntities(block.match(/<link[^>]*href="([^"]+)"/)?.[1] || '');
    const updated = (block.match(/<updated>([^<]+)<\/updated>/)?.[1] || '').slice(0, 10);
    if (!title) continue;

    // Match upstream GNOME projects only (e.g. "at GNOME / gnome-calendar")
    const projMatch = title.match(/\bat\s+GNOME\s*\/\s*(.+)$/i);
    if (!projMatch) continue;
    // Prefer exact URL slug (e.g. "showtime" / "totem") over display title ("Video Player")
    const slugMatch = href.match(/gitlab\.gnome\.org\/GNOME\/([^/?#]+)/i);
    const projectName = slugMatch ? slugMatch[1] : projMatch[1].trim();
    projectsSet.add(projectName);

    // Merge requests
    const mrMatch = title.match(
      /(opened|accepted|merged|closed|commented on)\s+merge request\s+(!\d+)(?::\s*([\s\S]*?))?\s+at\s+GNOME\s*\//i
    );
    if (mrMatch) {
      const action = mrMatch[1].toLowerCase();
      const num = mrMatch[2];
      const mrTitle = (mrMatch[3] || '').trim();
      const key = `${projectName}${num}`;
      const existing = mrMap.get(key);
      const status =
        action === 'accepted' || action === 'merged'
          ? 'Merged'
          : action === 'closed'
          ? 'Closed'
          : 'Open';
      const cleanUrl = `https://gitlab.gnome.org/GNOME/${projectName}/-/merge_requests/${num.slice(1)}`;
      if (!existing || (mrTitle && !existing.hasTitle)) {
        mrMap.set(key, {
          id: `gnome-mr-${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${num.slice(1)}`,
          org: 'GNOME',
          repo: `GNOME/${projectName}`,
          number: num,
          title: mrTitle || existing?.title || `Merge request ${num} in GNOME/${projectName}`,
          status: existing?.status === 'Merged' ? 'Merged' : status,
          date: existing && existing.date > updated ? existing.date : updated,
          summary: `GNOME GitLab merge request (${action}, auto-synced).`,
          url: cleanUrl,
          tags: ['GNOME', 'GitLab', 'MR'],
          source: 'gitlab',
          hasTitle: Boolean(mrTitle || existing?.hasTitle),
        });
      }
      continue;
    }

    // Issues
    const issueMatch = title.match(
      /(opened|closed|commented on)\s+issue\s+(#\d+)(?::\s*([\s\S]*?))?\s+at\s+GNOME\s*\//i
    );
    if (issueMatch) {
      const action = issueMatch[1].toLowerCase();
      const num = issueMatch[2];
      const issueTitle = (issueMatch[3] || '').trim();
      const key = `${projectName}${num}`;
      if (!issueMap.has(key)) {
        issueMap.set(key, {
          id: `gnome-issue-${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${num.slice(1)}`,
          org: 'GNOME',
          repo: `GNOME/${projectName}`,
          number: num,
          title: issueTitle || `Issue discussion ${num} in GNOME/${projectName}`,
          status: action === 'closed' ? 'Closed' : 'Issue',
          date: updated,
          summary: `Contributed via ${action === 'commented on' ? 'issue discussion' : action} on GNOME GitLab.`,
          url: href || `https://gitlab.gnome.org/GNOME/${projectName}`,
          tags: ['GNOME', 'GitLab', 'Issue'],
          source: 'gitlab',
        });
      }
    }
  }

  // Also discover older MRs from activity.json (goes further back than 20-item Atom feed)
  const actHtml = String(activityJson?.html || '');
  const actMatches = [...actHtml.matchAll(/datetime="(\d{4}-\d{2}-\d{2})[^"]*"[\s\S]{0,1200}?\/GNOME\/([^"#/\s]+)\/-\/merge_requests\/(\d+)/gi)];
  for (const m of actMatches) {
    const date = m[1];
    const projectName = m[2];
    const numDigits = m[3];
    const key = `${projectName}!${numDigits}`;
    projectsSet.add(projectName);
    if (!mrMap.has(key)) {
      mrMap.set(key, {
        id: `gnome-mr-${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${numDigits}`,
        org: 'GNOME',
        repo: `GNOME/${projectName}`,
        number: `!${numDigits}`,
        title: `Merge request !${numDigits} in GNOME/${projectName}`,
        status: 'Open',
        date,
        summary: 'GNOME GitLab merge request (auto-synced).',
        url: `https://gitlab.gnome.org/GNOME/${projectName}/-/merge_requests/${numDigits}`,
        tags: ['GNOME', 'GitLab', 'MR'],
        source: 'gitlab',
        hasTitle: false,
      });
    }
  }

  // Fetch exact live state (Merged / Open / Closed) & title from each GNOME MR page
  for (const [key, mr] of mrMap.entries()) {
    try {
      const meta = await fetchGnomeMrMeta(mr.url);
      if (meta.status) {
        mr.status = meta.status;
        mr.summary =
          meta.status === 'Merged'
            ? 'Merged merge request on GNOME GitLab (auto-synced).'
            : meta.status === 'Closed'
            ? 'Closed merge request on GNOME GitLab (auto-synced).'
            : 'Open merge request on GNOME GitLab (auto-synced).';
      }
      if (meta.title) {
        mr.title = meta.title;
        mr.hasTitle = true;
      }
      mr.url = meta.cleanUrl;
      mrMap.set(key, mr);
    } catch (err) {
      console.warn(`[gnome] Could not refresh MR ${mr.repo} ${mr.number}: ${err.message}`);
    }
  }

  const projects = Array.from(projectsSet);
  const mrRecords = Array.from(mrMap.values()).map(({ hasTitle, ...rest }) => rest);
  const issueRecords = Array.from(issueMap.values());

  const gnomeOrg = {
    id: 'gitlab-org-gnome',
    name: 'GNOME',
    handle: `@${handle}`,
    role: 'Contributor',
    period: 'Active 2026',
    reposCount: projects.length,
    url: `https://gitlab.gnome.org/${handle}`,
    focus:
      projects.length > 0
        ? `Contributing on GitLab across ${projects.join(', ')}.`
        : 'Open source contributions on GNOME GitLab.',
    source: 'gitlab',
  };

  return {
    updated: true,
    stats: {
      handle,
      profileUrl: `https://gitlab.gnome.org/${handle}`,
      totalContributions,
      activeDays,
      mergeRequestsCount: mrRecords.length,
      issuesCount: issueRecords.length,
      projects,
      calendar,
    },
    org: gnomeOrg,
    records: [...mrRecords, ...issueRecords],
  };
}

/* ------------------------------------------------------------------ */
/* Main runner                                                        */
/* ------------------------------------------------------------------ */
async function main() {
  const raw = await readFile(DATA_PATH, 'utf8');
  const data = JSON.parse(raw);

  const summary = [];
  let anySucceeded = false;

  // 1. Codeforces
  try {
    const cf = await syncCodeforces(data.cp.codeforces);
    if (cf.updated) {
      data.cp.codeforces = cf.stats;
      // Non-destructively merge auto-synced Codeforces contests (keep manual logs & notes)
      const manualAndOther = data.cp.logs.filter((l) => !l.id.startsWith('cf-auto-'));
      const existingIds = new Set(manualAndOther.map((l) => l.id));
      const existingUrls = new Set(manualAndOther.map((l) => l.url));
      const cfLogs = (cf.recentContests || []).filter(
        (l) => !existingIds.has(l.id) && !existingUrls.has(l.url)
      );
      data.cp.logs = [...cfLogs, ...manualAndOther].sort((a, b) =>
        (b.date || '').localeCompare(a.date || '')
      );
      anySucceeded = true;
      summary.push(`✓ Codeforces: rating ${cf.stats.rating} (${cf.stats.rank}), ${cf.stats.solved} solved, ${cf.stats.contests} contests`);
    }
  } catch (err) {
    summary.push(`⚠ Codeforces skipped (kept previous): ${err.message}`);
  }

  // 2. LeetCode
  try {
    const lc = await syncLeetCode(data.cp.leetcode);
    if (lc.updated) {
      data.cp.leetcode = lc.stats;
      const manualAndOther = data.cp.logs.filter((l) => !l.id.startsWith('lc-auto-'));
      const existingIds = new Set(manualAndOther.map((l) => l.id));
      const lcLogs = (lc.recentContests || []).filter((l) => !existingIds.has(l.id));
      data.cp.logs = [...lcLogs, ...manualAndOther].sort((a, b) =>
        (b.date || '').localeCompare(a.date || '')
      );
      anySucceeded = true;
      summary.push(`✓ LeetCode: rating ${lc.stats.rating}, ${lc.stats.solved} solved (E:${lc.stats.easy} M:${lc.stats.medium} H:${lc.stats.hard})`);
    }
  } catch (err) {
    summary.push(`⚠ LeetCode skipped (kept previous): ${err.message}`);
  }

  // 3. CodeChef
  try {
    const cc = await syncCodeChef(data.cp.codechef);
    if (cc.updated) {
      data.cp.codechef = cc.stats;
      anySucceeded = true;
      summary.push(`✓ CodeChef: rating ${cc.stats.rating} (${cc.stats.stars}★), ${cc.stats.solved} solved`);
    }
  } catch (err) {
    summary.push(`⚠ CodeChef skipped (kept previous): ${err.message}`);
  }

  // 4. GitHub Open Source
  let githubOrgs = data.openSource.orgs.filter((o) => o.source === 'github');
  let githubRecords = data.openSource.records.filter((r) => r.source === 'github');
  try {
    const gh = await syncGitHub(data.openSource, data.profile.socials.github);
    if (gh.updated) {
      githubOrgs = gh.openSource.orgs.filter((o) => o.source === 'github');
      githubRecords = gh.openSource.records.filter((r) => r.source === 'github');
      anySucceeded = true;
      summary.push(`✓ GitHub: ${gh.orgsCount} orgs, ${gh.prsCount} PRs`);
    }
  } catch (err) {
    summary.push(`⚠ GitHub skipped (kept previous): ${err.message}`);
  }

  // 5. GNOME GitLab (accumulate across runs so older MRs/issues never disappear!)
  let gitlabOrgs = data.openSource.orgs.filter((o) => o.source === 'gitlab');
  let gitlabRecords = data.openSource.records.filter((r) => r.source === 'gitlab');
  try {
    const gl = await syncGnomeGitLab(data.profile.socials.gitlab, gitlabRecords);
    if (gl.updated) {
      data.openSource.gnome = gl.stats;
      gitlabOrgs = [gl.org];
      const mergedMap = new Map(gitlabRecords.map((r) => [r.id, r]));
      for (const rec of gl.records) {
        const prev = mergedMap.get(rec.id);
        const betterTitle =
          prev &&
          !prev.title.startsWith('Merge request ') &&
          !prev.title.startsWith('Issue discussion ') &&
          (rec.title.startsWith('Merge request ') || rec.title.startsWith('Issue discussion '))
            ? prev.title
            : rec.title;
        // Prefer freshly verified live MR status (rec.status) unless it's an older cached merged record
        const status = rec.status === 'Merged' || prev?.status === 'Merged' ? 'Merged' : rec.status;
        mergedMap.set(rec.id, { ...prev, ...rec, title: betterTitle, status });
      }
      gitlabRecords = Array.from(mergedMap.values());
      const mergedMrs = gitlabRecords.filter((r) => r.tags?.includes('MR') && r.status === 'Merged').length;
      const totalMrs = gitlabRecords.filter((r) => r.tags?.includes('MR')).length;
      data.openSource.gnome.mergeRequestsCount = totalMrs;
      anySucceeded = true;
      summary.push(
        `✓ GNOME GitLab: ${gl.stats.totalContributions} contributions (${gl.stats.activeDays} active days), ${totalMrs} MRs (${mergedMrs} merged), ${gitlabRecords.filter((r) => r.tags?.includes('Issue')).length} issues tracked`
      );
    }
  } catch (err) {
    summary.push(`⚠ GNOME GitLab skipped (kept previous): ${err.message}`);
  }

  // Filter out any orgs listed in openSource.hiddenOrgs (case-insensitive)
  const hiddenSet = new Set(
    (data.openSource.hiddenOrgs || []).map((name) => String(name).trim().toLowerCase())
  );
  const isHiddenOrg = (name) => hiddenSet.has(String(name || '').trim().toLowerCase());

  // Merge orgs & records cleanly (GNOME first, then GitHub, then manual)
  const manualOrgs = data.openSource.orgs.filter((o) => !o.source || o.source === 'manual');
  const manualRecords = data.openSource.records.filter((r) => !r.source || r.source === 'manual');
  data.openSource.orgs = [...gitlabOrgs, ...githubOrgs, ...manualOrgs].filter(
    (o) => !isHiddenOrg(o.name) && !isHiddenOrg(String(o.handle || '').replace(/^@/, ''))
  );
  data.openSource.records = [...gitlabRecords, ...githubRecords, ...manualRecords]
    .filter((r) => {
      const repoOwner = String(r.repo || '').split('/')[0];
      return !isHiddenOrg(r.org) && !isHiddenOrg(repoOwner);
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  if (anySucceeded) {
    data.lastSyncedAt = new Date().toISOString();
    await writeFile(DATA_PATH, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }

  console.log('\n--- Portfolio Stats Sync ---');
  for (const line of summary) console.log(line);
  console.log(anySucceeded ? `Saved → ${DATA_PATH}\n` : 'No platforms updated.\n');
}

main().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
