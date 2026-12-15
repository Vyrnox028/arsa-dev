import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { ArtworkCategory, MoonPhaseFilter } from '../types';
import { matchesSavedSearch } from '../utils/savedSearchMatcher';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import { BellRing, Trash2, Compass, Plus } from 'lucide-react';

const CATEGORIES: Array<ArtworkCategory | 'All'> = [
  'All',
  'Digital Art',
  'Calligraphy',
  'Illustration',
  'Painting',
  'Typography',
  'Character Design',
  '3D Art'
];

export const SavedSearchesView: React.FC = () => {
  const {
    savedSearches,
    createSavedSearch,
    deleteSavedSearch,
    toggleSavedSearchAlert,
    posts,
    setSearchQuery,
    setSelectedCategory,
    setActiveTab
  } = useArsa();

  const [label, setLabel] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ArtworkCategory | 'All'>('All');
  const [moonPhase, setMoonPhase] = useState<MoonPhaseFilter>('all');
  const [maxCoins, setMaxCoins] = useState('');
  const [formError, setFormError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setFormError('Give this saved alert a short label.');
      return;
    }
    setFormError('');
    await createSavedSearch({
      label: label.trim(),
      query: query.trim(),
      category,
      moonPhase,
      maxCoins: maxCoins ? Number(maxCoins) : undefined,
      alertsEnabled: true
    });
    setLabel('');
    setQuery('');
    setMaxCoins('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-24">
      <div className="lunar-crater-surface p-6 space-y-2">
        <Badge variant="accent">
          <BellRing className="w-3 h-3" />
          Saved Searches & Listing Alerts
        </Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Saved Searches & Art Alerts
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Get instant notifications whenever new artwork matches your saved filters and coin budget.
        </p>
      </div>

      {/* Create Saved Search Form */}
      <form onSubmit={handleSave} className="arsa-card p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Create New Alert Rule</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Alert Name"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Crescent Calligraphy under 150 Coins"
          />
          <Input
            label="Keywords"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. gold, ink, portrait"
          />
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ArtworkCategory | 'All')}
              className="w-full arsa-input px-3 py-2 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-primary)]">Moon Phase</label>
              <select
                value={moonPhase}
                onChange={(e) => setMoonPhase(e.target.value as MoonPhaseFilter)}
                className="w-full arsa-input px-3 py-2 text-xs"
              >
                <option value="all">All Phases</option>
                <option value="new">New Moon</option>
                <option value="crescent">Crescent</option>
                <option value="full">Full Moon</option>
                <option value="eclipse">Eclipse</option>
              </select>
            </div>
            <Input
              label="Max Coins"
              type="number"
              value={maxCoins}
              onChange={(e) => setMaxCoins(e.target.value)}
              placeholder="Any"
            />
          </div>
        </div>
        {formError && <p className="text-xs font-semibold text-[var(--status-danger)]">{formError}</p>}
        <div className="flex justify-end">
          <Button type="submit" leftIcon={<Plus className="w-4 h-4" />}>
            Save Search & Enable Alerts
          </Button>
        </div>
      </form>

      {/* Saved Rules List */}
      <div className="space-y-3">
        {savedSearches.length === 0 ? (
          <div className="arsa-card p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[var(--text-primary)]">No saved searches yet</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Create your first alert rule above to track new artwork drops.
            </p>
          </div>
        ) : (
          savedSearches.map((rule) => {
            const matchCount = posts.filter((p) => matchesSavedSearch(p, { ...rule, alertsEnabled: true })).length;
            return (
              <div
                key={rule.id}
                className="arsa-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm text-[var(--text-primary)]">{rule.label}</h3>
                    <Badge variant={rule.alertsEnabled ? 'success' : 'default'}>
                      {rule.alertsEnabled ? 'Alerts ON' : 'Paused'}
                    </Badge>
                    <Badge variant="accent">{matchCount} matching works</Badge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Category: {rule.category} • Moon Phase: {rule.moonPhase}
                    {rule.query ? ` • Query: "${rule.query}"` : ''}
                    {rule.maxCoins ? ` • Max ${rule.maxCoins} Coins` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Compass className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setSearchQuery(rule.query);
                      setSelectedCategory(rule.category);
                      setActiveTab('explore');
                    }}
                  >
                    Open in Explore
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleSavedSearchAlert(rule.id)}>
                    {rule.alertsEnabled ? 'Pause' : 'Resume'}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    aria-label={`Delete ${rule.label}`}
                    onClick={() => deleteSavedSearch(rule.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
