import React, { useMemo, useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { HelpArticle } from '../types';
import { enqueueOfflineAction } from '../utils/offlineQueue';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import { HelpCircle, Search, Send, CheckCircle2 } from 'lucide-react';

const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'help_themes',
    category: 'Themes & Studio',
    title: 'How to switch themes or build your own custom theme',
    summary: 'Open Settings -> Themes & Visual Studio to switch between all 6 built-in themes or build a custom theme.',
    steps: [
      'Open Settings from the sidebar or press Ctrl/Cmd + K and type "Settings".',
      'Pick one of the 6 built-in themes or turn on "Match my device".',
      'Scroll to Custom Theme Builder to choose an accent color, font pair, and corner style.'
    ]
  },
  {
    id: 'help_creator',
    category: 'Getting Started',
    title: 'Setting up your Creator Page, Hire Me button & Verified badge',
    summary: 'Customize your public slug, pin a spotlight piece, and accept commission inquiries.',
    steps: [
      'Open Creator Page (Profile) and select "Page & Theme".',
      'Set your custom URL slug, curated links, and public visitor theme.',
      'Click "Get Verified" to submit your portfolio for the Verified Creator badge.'
    ]
  },
  {
    id: 'help_coins',
    category: 'Marketplace & Coins',
    title: 'How Daily Moonlight Rewards and Arsa Coins work',
    summary: 'Claim your daily UTC 00:00 lunar bonus and earn coins for constructive artwork critiques.',
    steps: [
      'Visit Rewards to claim your Daily Moonlight bonus once per UTC day.',
      'Give thoughtful feedback in Home or Critique Rooms to earn coins at 10-review milestones.',
      'Redeem coins for marketplace artwork unlocks or partner rewards.'
    ]
  },
  {
    id: 'help_messaging',
    category: 'Messaging & Teams',
    title: 'Using Direct Messages, Group Chats & Studio Accounts',
    summary: 'Collaborate in real time with read receipts, typing status, and team role permissions.',
    steps: [
      'Open Messages to start a direct chat or multi-artist studio group.',
      'Attach work-in-progress images directly from URL or local upload.',
      'Visit Team Studio to invite collaborators as Admin, Editor, or Contributor.'
    ]
  },
  {
    id: 'help_offline',
    category: 'Safety & Privacy',
    title: 'Offline caching, Quiet Hours & Exporting your data',
    summary: 'Arsa caches recently viewed views and syncs queued feedback/messages when connection returns.',
    steps: [
      'Enable Quiet Hours in Notifications or Settings to silence alerts during rest hours.',
      'Export a full JSON snapshot of your studio data anytime under Settings -> Privacy & Data Export.'
    ]
  }
];

export const HelpCentreView: React.FC = () => {
  const { currentUser, isOnline, pushToast } = useArsa();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [reportCategory, setReportCategory] = useState('Bug Report');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_ARTICLES.filter((a) => {
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, categoryFilter]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || description.trim().length < 10) {
      setFormError('Please provide a subject and at least 10 characters describing the issue.');
      return;
    }
    setFormError('');

    const payload = {
      uid: currentUser?.uid || 'guest',
      category: reportCategory,
      subject: subject.trim(),
      description: description.trim()
    };

    if (!isOnline) {
      enqueueOfflineAction({
        type: 'report_problem',
        label: `Submit help report: ${payload.subject}`,
        payload
      });
      setSubmitted(true);
      setSubject('');
      setDescription('');
      pushToast({ message: 'Report queued offline and will send when online.', variant: 'info' });
      return;
    }

    try {
      const res = await fetch('/api/help/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setSubmitted(true);
        setSubject('');
        setDescription('');
        pushToast({ message: 'Problem report sent to Arsa support.', variant: 'success' });
      }
    } catch {
      enqueueOfflineAction({
        type: 'report_problem',
        label: `Submit help report: ${payload.subject}`,
        payload
      });
      setSubmitted(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-24">
      <div className="lunar-crater-surface p-6 space-y-4">
        <Badge variant="accent">
          <HelpCircle className="w-3 h-3" />
          Help Centre
        </Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Guides, Answers & Support
        </h1>
        <Input
          leftIcon={<Search className="w-4 h-4" />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help articles (themes, coins, creator page, offline sync...)"
          aria-label="Search help articles"
        />
        <div className="flex flex-wrap gap-2">
          {['All', 'Getting Started', 'Themes & Studio', 'Marketplace & Coins', 'Messaging & Teams', 'Safety & Privacy'].map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles */}
      <div className="space-y-3">
        {filteredArticles.length === 0 ? (
          <div className="arsa-card p-6 text-center space-y-2">
            <p className="text-sm font-bold text-[var(--text-primary)]">No matching articles</p>
            <Button size="sm" onClick={() => { setQuery(''); setCategoryFilter('All'); }}>
              Show All Articles
            </Button>
          </div>
        ) : (
          filteredArticles.map((art) => (
            <article key={art.id} className="arsa-card p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{art.title}</h2>
                <Badge>{art.category}</Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{art.summary}</p>
              <ol className="list-decimal list-inside space-y-1 text-xs text-[var(--text-secondary)]">
                {art.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </article>
          ))
        )}
      </div>

      {/* Report a Problem Form */}
      <form onSubmit={handleSubmitReport} className="arsa-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Report a Problem</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Spot a bug or need help with an account issue? Send a note directly to our team.
            </p>
          </div>
          {submitted && (
            <Badge variant="success">
              <CheckCircle2 className="w-3 h-3" />
              Received
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Issue Type</label>
            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value)}
              className="w-full arsa-input px-3 py-2 text-xs"
            >
              <option value="Bug Report">Bug Report</option>
              <option value="Account & Access">Account & Access</option>
              <option value="Coins & Marketplace">Coins & Marketplace</option>
              <option value="Feature Request">Feature Request</option>
            </select>
          </div>
          <Input
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of the issue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-primary)]">Details</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What happened, and what did you expect to happen?"
            className="w-full arsa-input p-3 text-xs resize-none"
          />
        </div>

        {formError && <p className="text-xs font-semibold text-[var(--status-danger)]">{formError}</p>}

        <div className="flex justify-end">
          <Button type="submit" leftIcon={<Send className="w-4 h-4" />}>
            Submit Report
          </Button>
        </div>
      </form>
    </div>
  );
};
