import React, { useEffect, useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Post, ArtBook, ThemeId } from '../types';
import { ArtworkCard } from './ArtworkCard';
import { soundEffects } from '../utils/audioEffects';
import { ArtistLevelBadge } from './levels/ArtistLevelBadge';
import { XpProgressBar } from './levels/XpProgressBar';
import { ArtistLevelsModal } from './levels/ArtistLevelsModal';
import { GrowthJourneyView } from './growth/GrowthJourneyView';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import { mockCreatorCollections } from '../data/mockData';
import {
  Heart,
  Bookmark,
  Grid,
  Edit3,
  Settings,
  CheckCircle2,
  FolderHeart,
  Share2,
  Camera,
  TrendingUp,
  Trophy,
  BadgeCheck,
  Briefcase,
  Link as LinkIcon,
  Pin,
  Palette,
  Copy,
  Plus,
  Trash2,
  ExternalLink
} from 'lucide-react';

interface ProfileViewProps {
  onOpenPostDetail: (post: Post) => void;
  onOpenBookReader: (book: ArtBook) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onOpenPostDetail }) => {
  const {
    currentUser,
    posts,
    savedPostIds,
    likedPostIds,
    setActiveTab,
    artistLevelInfo,
    growthMilestones,
    updateProfile,
    creatorConfig,
    updateCreatorConfig,
    submitCommissionRequest,
    verifiedApp,
    submitVerifiedCreatorApp,
    builtInThemes,
    customThemes,
    activeTheme,
    setViewingProfileThemeId,
    pushToast
  } = useArsa();

  const [activeTab, setActiveProfileTab] = useState<'creations' | 'growth' | 'collections' | 'saved' | 'liked'>('creations');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLevelsModalOpen, setIsLevelsModalOpen] = useState(false);
  const [isHireModalOpen, setIsHireModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);
  const [isCreatorCustomizerOpen, setIsCreatorCustomizerOpen] = useState(false);

  const [bioText, setBioText] = useState(currentUser?.bio || '');
  const [displayNameText, setDisplayNameText] = useState(currentUser?.displayName || '');
  const [avatarUrlText, setAvatarUrlText] = useState(currentUser?.avatarUrl || '');

  // Creator page form
  const [slugInput, setSlugInput] = useState(creatorConfig.customSlug);
  const [headlineInput, setHeadlineInput] = useState(creatorConfig.headline);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Commission form
  const [commTitle, setCommTitle] = useState('');
  const [commBrief, setCommBrief] = useState('');
  const [commBudget, setCommBudget] = useState(String(creatorConfig.commissionStartingCoins));
  const [commEmail, setCommEmail] = useState(currentUser?.email || '');
  const [commError, setCommError] = useState('');

  // Verified creator application form
  const [verPortfolio, setVerPortfolio] = useState(currentUser?.website || '');
  const [verSocial, setVerSocial] = useState(`@${currentUser?.username || 'creator'}`);
  const [verStatement, setVerStatement] = useState('');
  const [verError, setVerError] = useState('');

  // Apply artist's chosen profile theme while viewing creator page
  useEffect(() => {
    if (creatorConfig.profileThemeId) {
      setViewingProfileThemeId(creatorConfig.profileThemeId);
    }
    return () => setViewingProfileThemeId(null);
  }, [creatorConfig.profileThemeId]);

  if (!currentUser) return null;

  const safePosts = Array.isArray(posts) ? posts : [];
  const userPosts = safePosts.filter(
    (p) => p.authorId === currentUser.uid || p.authorUsername === currentUser.username
  );
  const pinnedPost = userPosts.find((p) => p.id === creatorConfig.pinnedPostId) || userPosts[0];
  const savedPosts = safePosts.filter((p) => savedPostIds.includes(p.id));
  const likedPosts = safePosts.filter((p) => likedPostIds.includes(p.id));

  const allThemes = [...builtInThemes, ...customThemes];
  const publicUrl = `https://arsa.art/u/${creatorConfig.customSlug}`;
  const shareCardUrl = `/api/share-card/profile/${encodeURIComponent(currentUser.uid)}.svg?name=${encodeURIComponent(
    currentUser.displayName
  )}&handle=${encodeURIComponent(creatorConfig.customSlug)}&headline=${encodeURIComponent(
    creatorConfig.headline
  )}&bg=${encodeURIComponent(activeTheme.tokens.bgCanvas)}&accent=${encodeURIComponent(
    activeTheme.tokens.accentPrimary
  )}&text=${encodeURIComponent(activeTheme.tokens.textPrimary)}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(publicUrl).catch(() => {});
    pushToast({ message: `Copied ${publicUrl}`, variant: 'success' });
  };

  const handleCommissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commTitle.trim() || !commBrief.trim()) {
      setCommError('Please fill in a project title and short brief.');
      return;
    }
    setCommError('');
    const res = await submitCommissionRequest({
      creatorUid: currentUser.uid,
      clientName: currentUser.displayName,
      clientEmail: commEmail,
      projectTitle: commTitle,
      brief: commBrief,
      budgetCoins: Number(commBudget) || 120
    });
    if (res.success) {
      setIsHireModalOpen(false);
      setCommTitle('');
      setCommBrief('');
    } else {
      setCommError(res.message);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verPortfolio.trim() || !verStatement.trim()) {
      setVerError('Portfolio link and creator statement are required.');
      return;
    }
    setVerError('');
    const res = await submitVerifiedCreatorApp({
      portfolioUrl: verPortfolio,
      socialHandle: verSocial,
      statement: verStatement
    });
    if (res.success) {
      setIsVerifyModalOpen(false);
    } else {
      setVerError(res.message);
    }
  };

  const isVerified = Boolean(currentUser.verifiedCreator || verifiedApp?.status === 'approved');

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-6 animate-fadeIn pb-24">
      {/* Creator Page Header Card */}
      <div className="arsa-card p-5 sm:p-7 space-y-5 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-5 text-center md:text-left">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-[var(--accent-primary)] to-[var(--gold-accent)] shadow-lg">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover border-2 border-[var(--bg-canvas)]"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              aria-label="Edit profile photo"
              className="absolute bottom-0 right-0 p-2 rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-md cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Identity & Creator Links */}
          <div className="space-y-2.5 flex-1 min-w-0 w-full">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
                {currentUser.displayName}
              </h1>
              {isVerified && (
                <Badge variant="accent">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Verified Creator
                </Badge>
              )}
              <span className="text-xs font-bold text-[var(--accent-primary)]">
                @{currentUser.username}
              </span>
              <ArtistLevelBadge
                levelNumber={artistLevelInfo.currentLevel.level}
                size="sm"
                onClick={() => setIsLevelsModalOpen(true)}
              />
            </div>

            <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              {creatorConfig.headline}
            </p>
            <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {currentUser.bio}
            </p>

            {/* Custom Slug + Curated Links List */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[11px] font-mono font-bold text-[var(--accent-primary)] cursor-pointer"
              >
                <LinkIcon className="w-3 h-3" />
                <span>arsa.art/u/{creatorConfig.customSlug}</span>
                <Copy className="w-3 h-3" />
              </button>

              {creatorConfig.links.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span>{lnk.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-5 pt-1 text-xs">
              <div>
                <span className="font-extrabold text-sm text-[var(--text-primary)]">{userPosts.length}</span>{' '}
                <span className="text-[var(--text-muted)]">Creations</span>
              </div>
              <div>
                <span className="font-extrabold text-sm text-[var(--text-primary)]">{growthMilestones.length}</span>{' '}
                <span className="text-[var(--text-muted)]">Milestones</span>
              </div>
              <div>
                <span className="font-extrabold text-sm text-[var(--text-primary)]">
                  From {creatorConfig.commissionStartingCoins} 🪙
                </span>{' '}
                <span className="text-[var(--text-muted)]">Commissions</span>
              </div>
            </div>
          </div>

          {/* Creator Action Buttons */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 shrink-0">
            {creatorConfig.hireMeEnabled && (
              <Button
                variant="gold"
                size="sm"
                leftIcon={<Briefcase className="w-3.5 h-3.5" />}
                onClick={() => setIsHireModalOpen(true)}
              >
                Hire Me / Commission
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Share2 className="w-3.5 h-3.5" />}
              onClick={() => setIsShareCardOpen(true)}
            >
              Share Card
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Palette className="w-3.5 h-3.5" />}
              onClick={() => setIsCreatorCustomizerOpen(true)}
            >
              Page & Theme
            </Button>
            {!isVerified && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<BadgeCheck className="w-3.5 h-3.5" />}
                onClick={() => setIsVerifyModalOpen(true)}
              >
                Get Verified
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Edit3 className="w-3.5 h-3.5" />}
              onClick={() => setIsEditModalOpen(true)}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Settings className="w-3.5 h-3.5" />}
              onClick={() => setActiveTab('settings')}
            >
              Settings
            </Button>
          </div>
        </div>

        {/* Profile Theme Indicator Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Palette className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>
              Public Profile Theme: <strong className="text-[var(--text-primary)]">{activeTheme.name}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsLevelsModalOpen(true)}
            className="text-xs font-bold text-[var(--accent-primary)] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Level {artistLevelInfo.currentLevel.level} Hub</span>
          </button>
        </div>

        <XpProgressBar onOpenLevelsModal={() => setIsLevelsModalOpen(true)} />

        {/* Profile Tabs Navigation */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)] overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'creations', label: 'Creations', icon: Grid, count: userPosts.length },
            { id: 'growth', label: 'Growth Journey', icon: TrendingUp, count: growthMilestones.length },
            { id: 'collections', label: 'Collections', icon: FolderHeart, count: mockCreatorCollections.length },
            { id: 'liked', label: 'Liked', icon: Heart, count: likedPosts.length },
            { id: 'saved', label: 'Saved', icon: Bookmark, count: savedPosts.length }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => {
                  soundEffects.playTap(1.05);
                  setActiveProfileTab(tab.id as any);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent font-bold'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className="text-[10px] px-1.5 rounded-full bg-black/15 font-mono font-bold">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pinned Artwork Spotlight */}
      {activeTab === 'creations' && pinnedPost && (
        <div className="arsa-card p-4 sm:p-5 space-y-3 border-[var(--border-hover)]">
          <div className="flex items-center justify-between">
            <Badge variant="gold">
              <Pin className="w-3 h-3" />
              Pinned Spotlight
            </Badge>
            <Button size="sm" variant="ghost" onClick={() => setIsCreatorCustomizerOpen(true)}>
              Change Pinned Post
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <img
              src={pinnedPost.imageUrl}
              alt={pinnedPost.title}
              loading="lazy"
              className="w-full h-44 object-cover rounded-[var(--radius-control)] cursor-pointer"
              onClick={() => onOpenPostDetail(pinnedPost)}
            />
            <div className="md:col-span-2 space-y-2">
              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{pinnedPost.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{pinnedPost.description}</p>
              <div className="flex items-center gap-2 pt-1">
                <Button size="sm" onClick={() => onOpenPostDetail(pinnedPost)}>
                  Inspect Artwork
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setIsShareCardOpen(true)}>
                  Share Work
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Creations Grid */}
      {activeTab === 'creations' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {userPosts.map((post) => (
            <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
          ))}
        </div>
      )}

      {activeTab === 'growth' && <GrowthJourneyView onOpenLevelsModal={() => setIsLevelsModalOpen(true)} />}

      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockCreatorCollections.map((col) => (
            <div key={col.id} className="arsa-card overflow-hidden">
              <img
                src={col.coverUrl}
                alt={col.title}
                loading="lazy"
                className="w-full h-40 object-cover"
              />
              <div className="p-3.5 space-y-1">
                <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{col.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{col.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'liked' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {likedPosts.map((post) => (
            <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
          ))}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedPosts.map((post) => (
            <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
          ))}
        </div>
      )}

      {/* Creator Page & Profile Theme Customizer Modal */}
      <Modal
        isOpen={isCreatorCustomizerOpen}
        onClose={() => setIsCreatorCustomizerOpen(false)}
        title="Customize Creator Page & Theme"
        subtitle="Visitors see your chosen profile theme when viewing your creator page."
      >
        <div className="space-y-4">
          <Input
            label="Custom Profile URL Slug"
            value={slugInput}
            onChange={(e) => setSlugInput(e.target.value)}
            hint={`Public link: arsa.art/u/${slugInput || 'creator'}`}
          />
          <Input
            label="Creator Headline"
            value={headlineInput}
            onChange={(e) => setHeadlineInput(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Pinned Artwork</label>
            <select
              value={creatorConfig.pinnedPostId || ''}
              onChange={(e) => updateCreatorConfig({ pinnedPostId: e.target.value })}
              className="w-full arsa-input px-3 py-2 text-xs"
            >
              {userPosts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Public Profile Theme</label>
            <div className="grid grid-cols-2 gap-2">
              {allThemes.map((th) => (
                <button
                  type="button"
                  key={th.id}
                  onClick={() => updateCreatorConfig({ profileThemeId: th.id as ThemeId })}
                  className={`p-2.5 rounded-[var(--radius-control)] border text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    creatorConfig.profileThemeId === th.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                    style={{ backgroundColor: th.tokens.accentPrimary }}
                  />
                  <span className="truncate">{th.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="text-xs font-bold text-[var(--text-primary)]">External Links</div>
            {creatorConfig.links.map((lnk) => (
              <div key={lnk.id} className="flex items-center justify-between gap-2 text-xs bg-[var(--surface-subtle)] px-3 py-2 rounded-[var(--radius-control)]">
                <span className="truncate">{lnk.label}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateCreatorConfig({
                      links: creatorConfig.links.filter((i) => i.id !== lnk.id)
                    })
                  }
                  aria-label={`Remove ${lnk.label}`}
                  className="text-[var(--status-danger)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Label (e.g. Portfolio)"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                className="flex-1 arsa-input px-2.5 py-1.5 text-xs"
              />
              <input
                type="url"
                placeholder="https://..."
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                className="flex-1 arsa-input px-2.5 py-1.5 text-xs"
              />
              <Button
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => {
                  if (!newLinkLabel.trim() || !newLinkUrl.trim()) return;
                  updateCreatorConfig({
                    links: [
                      ...creatorConfig.links,
                      { id: `lnk_${Date.now()}`, label: newLinkLabel.trim(), url: newLinkUrl.trim() }
                    ]
                  });
                  setNewLinkLabel('');
                  setNewLinkUrl('');
                }}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsCreatorCustomizerOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                updateCreatorConfig({
                  customSlug: slugInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-') || 'creator',
                  headline: headlineInput.trim()
                });
                setIsCreatorCustomizerOpen(false);
              }}
            >
              Save Creator Page
            </Button>
          </div>
        </div>
      </Modal>

      {/* Hire Me / Commission Modal */}
      <Modal
        isOpen={isHireModalOpen}
        onClose={() => setIsHireModalOpen(false)}
        title={`Commission ${currentUser.displayName}`}
        subtitle={`Typical turnaround: ${creatorConfig.turnaroundDays} days • Starting at ${creatorConfig.commissionStartingCoins} Coins`}
      >
        <form onSubmit={handleCommissionSubmit} className="space-y-4">
          <Input
            label="Project Title"
            value={commTitle}
            onChange={(e) => setCommTitle(e.target.value)}
            placeholder="e.g. Celestial Book Cover Illustration"
          />
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Creative Brief</label>
            <textarea
              rows={3}
              value={commBrief}
              onChange={(e) => setCommBrief(e.target.value)}
              placeholder="Describe style, mood, size, and deadline..."
              className="w-full arsa-input p-3 text-xs resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Budget (Arsa Coins)"
              type="number"
              value={commBudget}
              onChange={(e) => setCommBudget(e.target.value)}
            />
            <Input
              label="Contact Email"
              type="email"
              value={commEmail}
              onChange={(e) => setCommEmail(e.target.value)}
            />
          </div>
          {commError && <p className="text-xs font-semibold text-[var(--status-danger)]">{commError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsHireModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send Commission Inquiry</Button>
          </div>
        </form>
      </Modal>

      {/* Verified Creator Application Modal */}
      <Modal
        isOpen={isVerifyModalOpen}
        onClose={() => setIsVerifyModalOpen(false)}
        title="Apply for Verified Creator Badge"
        subtitle="Confirm your portfolio identity to display the Verified badge across Arsa."
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <Input
            label="Portfolio Website URL"
            type="url"
            value={verPortfolio}
            onChange={(e) => setVerPortfolio(e.target.value)}
            placeholder="https://arsa.art/u/your-handle"
          />
          <Input
            label="Primary Social Handle"
            value={verSocial}
            onChange={(e) => setVerSocial(e.target.value)}
            placeholder="@your_handle"
          />
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Artist Statement</label>
            <textarea
              rows={3}
              value={verStatement}
              onChange={(e) => setVerStatement(e.target.value)}
              placeholder="Share your medium, exhibitions, or body of work..."
              className="w-full arsa-input p-3 text-xs resize-none"
            />
          </div>
          {verError && <p className="text-xs font-semibold text-[var(--status-danger)]">{verError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsVerifyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit Application</Button>
          </div>
        </form>
      </Modal>

      {/* Public API-style Share Card Preview Modal */}
      <Modal
        isOpen={isShareCardOpen}
        onClose={() => setIsShareCardOpen(false)}
        title="Public Share Card Preview"
        subtitle="Generated live from Arsa's OpenGraph SVG card endpoint."
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <img
            src={shareCardUrl}
            alt="Creator Share Card Preview"
            className="w-full rounded-[var(--radius-control)] border border-[var(--border-subtle)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <code className="text-[11px] bg-[var(--surface-subtle)] px-2.5 py-1 rounded border border-[var(--border-subtle)] truncate max-w-md">
              {publicUrl}
            </code>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={handleCopyLink} leftIcon={<Copy className="w-3.5 h-3.5" />}>
                Copy Profile Link
              </Button>
              <a
                href={shareCardUrl}
                download={`${creatorConfig.customSlug}-share-card.svg`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold"
              >
                Download SVG Card
              </a>
            </div>
          </div>
        </div>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Profile"
      >
        <div className="space-y-3">
          <Input
            label="Display Name"
            value={displayNameText}
            onChange={(e) => setDisplayNameText(e.target.value)}
          />
          <Input
            label="Avatar URL"
            value={avatarUrlText}
            onChange={(e) => setAvatarUrlText(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Bio</label>
            <textarea
              rows={3}
              value={bioText}
              onChange={(e) => setBioText(e.target.value)}
              className="w-full arsa-input p-3 text-xs resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateProfile({
                  displayName: displayNameText.trim() || currentUser.displayName,
                  bio: bioText.trim(),
                  avatarUrl: avatarUrlText.trim() || currentUser.avatarUrl
                });
                setIsEditModalOpen(false);
              }}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      {isLevelsModalOpen && <ArtistLevelsModal onClose={() => setIsLevelsModalOpen(false)} />}
    </div>
  );
};
