import React, { useState, useMemo, useEffect } from 'react';
import { useArsa } from '../context/ArsaContext';
import { ROUTES } from '../config/routes';
import { Modal } from './ui/Modal';
import { Search, ArrowRight, Palette, Keyboard, Sparkles, Globe } from 'lucide-react';

export const CommandPaletteModal: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    setActiveTab,
    builtInThemes,
    customThemes,
    setThemeId,
    adaptivePrefs,
    setLanguage,
    setIsCreateModalOpen,
    setIsShortcutsModalOpen,
    posts,
    setViewingPost
  } = useArsa();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isCommandPaletteOpen) setQuery('');
  }, [isCommandPaletteOpen]);

  const commands = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: Array<{
      id: string;
      group: string;
      label: string;
      hint?: string;
      action: () => void;
    }> = [];

    ROUTES.forEach((r) => {
      list.push({
        id: `route_${r.id}`,
        group: 'Navigate',
        label: r.fallbackLabel,
        hint: r.shortcut || r.description,
        action: () => setActiveTab(r.id)
      });
    });

    list.push({
      id: 'act_create',
      group: 'Quick Actions',
      label: 'Post New Artwork',
      hint: 'Open creator studio modal',
      action: () => setIsCreateModalOpen(true)
    });
    list.push({
      id: 'act_lang',
      group: 'Quick Actions',
      label: adaptivePrefs.language === 'en' ? 'Switch Language to Hindi (हिन्दी)' : 'Switch Language to English',
      hint: 'Runtime translation',
      action: () => setLanguage(adaptivePrefs.language === 'en' ? 'hi' : 'en')
    });
    list.push({
      id: 'act_keys',
      group: 'Quick Actions',
      label: 'View Keyboard Shortcuts',
      hint: 'Press ?',
      action: () => setIsShortcutsModalOpen(true)
    });

    [...builtInThemes, ...customThemes].forEach((th) => {
      list.push({
        id: `theme_${th.id}`,
        group: 'Themes',
        label: `Apply Theme: ${th.name}`,
        hint: th.description,
        action: () => setThemeId(th.id)
      });
    });

    posts.slice(0, 8).forEach((p) => {
      list.push({
        id: `post_${p.id}`,
        group: 'Artworks',
        label: p.title,
        hint: `by @${p.authorUsername} • ${p.category}`,
        action: () => setViewingPost(p)
      });
    });

    if (!q) return list.slice(0, 14);
    return list
      .filter((item) => item.label.toLowerCase().includes(q) || (item.hint || '').toLowerCase().includes(q))
      .slice(0, 14);
  }, [query, builtInThemes, customThemes, adaptivePrefs.language, posts]);

  return (
    <Modal
      isOpen={isCommandPaletteOpen}
      onClose={() => setIsCommandPaletteOpen(false)}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a page, theme, artwork, or action..."
            aria-label="Command palette search"
            className="w-full arsa-input pl-10 pr-16 py-2.5 text-sm"
          />
          <span className="absolute right-3 top-2.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
            ESC
          </span>
        </div>

        <div className="max-h-[340px] overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {commands.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No matching commands or artworks found.
            </div>
          ) : (
            commands.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => {
                  cmd.action();
                  setIsCommandPaletteOpen(false);
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-[var(--surface-subtle)] rounded-[var(--radius-control)] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {cmd.group === 'Themes' ? (
                    <Palette className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  ) : cmd.group === 'Quick Actions' ? (
                    cmd.id === 'act_lang' ? <Globe className="w-4 h-4 text-[var(--gold-accent)] shrink-0" /> : <Sparkles className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  ) : cmd.id === 'act_keys' ? (
                    <Keyboard className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">{cmd.label}</div>
                    {cmd.hint && (
                      <div className="text-[11px] text-[var(--text-muted)] truncate">{cmd.hint}</div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] shrink-0">
                  {cmd.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
