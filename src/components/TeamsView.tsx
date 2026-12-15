import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { TeamMemberRole } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import { Avatar } from './ui/Avatar';
import { Modal } from './ui/Modal';
import { Building2, UserPlus, CheckCircle2, Plus } from 'lucide-react';

export const TeamsView: React.FC = () => {
  const { teams, activeTeamId, setActiveTeamId, createStudioTeam, inviteStudioMember } = useArsa();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [tagline, setTagline] = useState('');
  const [formError, setFormError] = useState('');

  const [inviteTeamId, setInviteTeamId] = useState<string | null>(null);
  const [memberUsername, setMemberUsername] = useState('');
  const [memberDisplay, setMemberDisplay] = useState('');
  const [memberRole, setMemberRole] = useState<TeamMemberRole>('Contributor');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !handle.trim()) {
      setFormError('Studio name and handle are required.');
      return;
    }
    setFormError('');
    const res = await createStudioTeam({ name, handle, tagline });
    if (res.success) {
      setIsCreateOpen(false);
      setName('');
      setHandle('');
      setTagline('');
    } else {
      setFormError(res.error || 'Could not create studio.');
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTeamId || !memberUsername.trim()) return;
    await inviteStudioMember(inviteTeamId, {
      username: memberUsername.trim().toLowerCase(),
      displayName: memberDisplay.trim() || memberUsername.trim(),
      role: memberRole
    });
    setInviteTeamId(null);
    setMemberUsername('');
    setMemberDisplay('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn pb-24">
      <div className="lunar-crater-surface p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="accent">
            <Building2 className="w-3 h-3" />
            Team & Studio Accounts
          </Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
            Collective Studios & Brand Roles
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Manage multiple artists, editors, and contributors under one studio brand.
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateOpen(true)}>
          New Studio Brand
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teams.map((team) => {
          const isCurrent = activeTeamId === team.id;
          return (
            <div key={team.id} className={`arsa-card p-5 space-y-4 ${isCurrent ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{team.name}</h2>
                    {isCurrent && (
                      <Badge variant="success">
                        <CheckCircle2 className="w-3 h-3" />
                        Active Studio
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs font-mono text-[var(--accent-primary)]">@{team.handle}</div>
                </div>
                <Button
                  size="sm"
                  variant={isCurrent ? 'secondary' : 'primary'}
                  onClick={() => setActiveTeamId(isCurrent ? null : team.id)}
                >
                  {isCurrent ? 'Personal Mode' : 'Switch to Studio'}
                </Button>
              </div>

              <p className="text-xs text-[var(--text-secondary)]">{team.tagline}</p>

              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    Members ({team.members.length})
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                    onClick={() => setInviteTeamId(team.id)}
                  >
                    Add Member
                  </Button>
                </div>
                <div className="space-y-1.5">
                  {team.members.map((m) => (
                    <div
                      key={m.uid}
                      className="flex items-center justify-between gap-2 p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar src={m.avatarUrl} name={m.displayName} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--text-primary)] truncate">{m.displayName}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">@{m.username}</div>
                        </div>
                      </div>
                      <Badge variant={m.role === 'Owner' ? 'gold' : 'accent'}>{m.role}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Studio Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Studio Account">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Studio Brand Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Astral Press Studio" />
          <Input label="Handle" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="astral_press" />
          <Input label="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Illustration, zines, and branding" />
          {formError && <p className="text-xs font-semibold text-[var(--status-danger)]">{formError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Studio</Button>
          </div>
        </form>
      </Modal>

      {/* Invite Member Modal */}
      <Modal isOpen={Boolean(inviteTeamId)} onClose={() => setInviteTeamId(null)} title="Add Studio Member">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input label="Member Username" value={memberUsername} onChange={(e) => setMemberUsername(e.target.value)} placeholder="artist_handle" />
          <Input label="Display Name" value={memberDisplay} onChange={(e) => setMemberDisplay(e.target.value)} placeholder="e.g. Kabir Sen" />
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Studio Role</label>
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value as TeamMemberRole)}
              className="w-full arsa-input px-3 py-2 text-xs"
            >
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Contributor">Contributor</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setInviteTeamId(null)}>Cancel</Button>
            <Button type="submit">Add to Studio</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
