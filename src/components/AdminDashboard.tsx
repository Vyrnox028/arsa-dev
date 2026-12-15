import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  Users,
  UserCheck,
  UserX,
  Shield,
  Key,
  Lock,
  Activity,
  Sliders,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Plus,
  Trash2,
  Edit,
  Eye,
  LogOut,
  Download,
  Check,
  Smartphone,
  Sparkles,
  Layers,
  ShoppingBag,
  MessageSquare,
  Flame,
  Globe,
  Settings as SettingsIcon,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { useArsa } from '../context/ArsaContext';
import { StaffPermission, AuditLog, PlatformSettings } from '../types';
import { StaffAdminAuthModal } from './StaffAdminAuthModal';

const PERMISSION_METADATA: Record<StaffPermission, { label: string; desc: string; color: string }> = {
  CONTENT_MODERATION: {
    label: 'Content Moderation',
    desc: 'Review and remove artworks, sketches, and comments.',
    color: 'bg-purple-500/10 text-purple-300 border-purple-500/20'
  },
  USER_REPORTS: {
    label: 'User Reports Queue',
    desc: 'Triage and resolve incoming community safety tickets.',
    color: 'bg-blue-500/10 text-blue-300 border-blue-500/20'
  },
  MARKETPLACE_REVIEW: {
    label: 'Marketplace Review',
    desc: 'Approve, reject, or hide marketplace coin listings.',
    color: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
  },
  CHALLENGE_MANAGEMENT: {
    label: 'Challenge Curation',
    desc: 'Create, update, and manage official creative challenges.',
    color: 'bg-amber-500/10 text-amber-300 border-amber-500/20'
  },
  COMMUNITY_MODERATION: {
    label: 'Community Moderation',
    desc: 'Monitor critique rooms, comments, and public interactions.',
    color: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
  },
  ACCOUNT_RESTRICTION: {
    label: 'Account Restriction',
    desc: 'Issue official warnings and temporary restrictions to users.',
    color: 'bg-red-500/10 text-red-300 border-red-500/20'
  }
};

const ALL_PERMISSIONS: StaffPermission[] = [
  'CONTENT_MODERATION',
  'USER_REPORTS',
  'MARKETPLACE_REVIEW',
  'CHALLENGE_MANAGEMENT',
  'COMMUNITY_MODERATION',
  'ACCOUNT_RESTRICTION'
];

export const AdminDashboard: React.FC = () => {
  const {
    staffAdminSession,
    isAdmin,
    staffAdminLogout,
    setActiveTab,
    users: clientUsers
  } = useArsa();

  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'staff' | 'users' | 'audit' | 'settings'>('analytics');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Analytics & Metrics State
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Staff Management State
  const [staffList, setStaffList] = useState<any[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);
  const [isCreateStaffModalOpen, setIsCreateStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);

  // User Management State
  const [usersList, setUsersList] = useState<any[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'ALL' | 'active' | 'suspended' | 'warned'>('ALL');
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [selectedUserHistory, setSelectedUserHistory] = useState<any | null>(null);
  const [userActionModal, setUserActionModal] = useState<{
    user: any;
    action: 'suspend' | 'restore' | 'delete';
    reason?: string;
  } | null>(null);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditFilterRole, setAuditFilterRole] = useState<string>('ALL');
  const [auditFilterType, setAuditFilterType] = useState<string>('ALL');
  const [auditSearch, setAuditSearch] = useState('');
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // Platform Settings State
  const [settings, setSettings] = useState<PlatformSettings>({
    maintenanceMode: false,
    require2faForStaff: true,
    require2faForAdmin: true,
    allowPublicRegistration: true,
    defaultMarketplaceFeePercent: 5,
    artemisReviewStrictness: 'balanced',
    maxDailyReportsPerUser: 10
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);

  // New Staff Form State
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffDisplayName, setNewStaffDisplayName] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('StaffTemp2026!');
  const [newStaffRequire2fa, setNewStaffRequire2fa] = useState(true);
  const [newStaffPermissions, setNewStaffPermissions] = useState<StaffPermission[]>([
    'CONTENT_MODERATION',
    'USER_REPORTS'
  ]);
  const [staffFormError, setStaffFormError] = useState<string | null>(null);
  const [isSubmittingStaff, setIsSubmittingStaff] = useState(false);

  // Fetch functions with Bearer token
  const fetchAnalytics = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoadingAnalytics(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setAnalytics(data);
      }
    } catch (e) {
      console.warn('Failed to fetch analytics', e);
    }
    setIsLoadingAnalytics(false);
  };

  const fetchStaff = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoadingStaff(true);
    try {
      const res = await fetch('/api/admin/staff', {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok && data.staff) {
        setStaffList(data.staff);
      }
    } catch (e) {
      console.warn('Failed to fetch staff list', e);
    }
    setIsLoadingStaff(false);
  };

  const fetchUsers = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoadingUsers(true);
    try {
      const params = new URLSearchParams();
      if (userSearchQuery) params.set('search', userSearchQuery);
      if (userStatusFilter !== 'ALL') params.set('status', userStatusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok && data.users) {
        setUsersList(data.users);
      }
    } catch (e) {
      console.warn('Failed to fetch users', e);
    }
    setIsLoadingUsers(false);
  };

  const fetchAuditLogs = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoadingAudit(true);
    try {
      const params = new URLSearchParams();
      if (auditFilterRole !== 'ALL') params.set('actorRole', auditFilterRole);
      if (auditFilterType !== 'ALL') params.set('targetType', auditFilterType);
      if (auditSearch) params.set('search', auditSearch);

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok && data.logs) {
        setAuditLogs(data.logs);
      }
    } catch (e) {
      console.warn('Failed to fetch audit logs', e);
    }
    setIsLoadingAudit(false);
  };

  const fetchSettings = async () => {
    if (!staffAdminSession?.token) return;
    try {
      const res = await fetch('/api/admin/settings', {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setSettings(data.settings);
      }
    } catch (e) {
      console.warn('Failed to fetch settings', e);
    }
  };

  // Initial load
  useEffect(() => {
    if (isAdmin && staffAdminSession?.token) {
      fetchAnalytics();
      fetchStaff();
      fetchUsers();
      fetchAuditLogs();
      fetchSettings();
    }
  }, [isAdmin, staffAdminSession?.token]);

  // Handle Staff Creation
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffAdminSession?.token) return;
    setIsSubmittingStaff(true);
    setStaffFormError(null);

    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffAdminSession.token}`
        },
        body: JSON.stringify({
          username: newStaffUsername,
          email: newStaffEmail,
          displayName: newStaffDisplayName || newStaffUsername,
          initialPassword: newStaffPassword,
          require2fa: newStaffRequire2fa,
          permissions: newStaffPermissions
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsCreateStaffModalOpen(false);
        setNewStaffUsername('');
        setNewStaffEmail('');
        setNewStaffDisplayName('');
        fetchStaff();
        fetchAuditLogs();
      } else {
        setStaffFormError(data.error || 'Failed to create staff account.');
      }
    } catch (err: any) {
      setStaffFormError(err?.message || 'Server communication error.');
    }
    setIsSubmittingStaff(false);
  };

  // Handle Staff Permission / Status Update
  const handleUpdateStaff = async (staffId: string, updates: any) => {
    if (!staffAdminSession?.token) return;
    try {
      const res = await fetch(`/api/admin/staff/${staffId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffAdminSession.token}`
        },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        fetchStaff();
        fetchAuditLogs();
        setEditingStaff(null);
      }
    } catch (e) {
      console.warn('Failed to update staff', e);
    }
  };

  // Handle Staff Deletion
  const handleDeleteStaff = async (staffId: string) => {
    if (!staffAdminSession?.token) return;
    if (!confirm('Are you sure you want to permanently remove this staff account?')) return;

    try {
      const res = await fetch(`/api/admin/staff/${staffId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      if (res.ok) {
        fetchStaff();
        fetchAuditLogs();
      }
    } catch (e) {
      console.warn('Failed to delete staff', e);
    }
  };

  // Handle User Suspension / Restoration / Deletion
  const handleExecuteUserAction = async () => {
    if (!staffAdminSession?.token || !userActionModal) return;
    const { user, action, reason } = userActionModal;

    try {
      if (action === 'suspend') {
        await fetch(`/api/admin/users/${user.uid}/suspend`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffAdminSession.token}`
          },
          body: JSON.stringify({ reason: reason || 'Violation of community terms' })
        });
      } else if (action === 'restore') {
        await fetch(`/api/admin/users/${user.uid}/restore`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${staffAdminSession.token}` }
        });
      } else if (action === 'delete') {
        await fetch(`/api/admin/users/${user.uid}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${staffAdminSession.token}` }
        });
      }

      setUserActionModal(null);
      fetchUsers();
      fetchAuditLogs();
    } catch (e) {
      console.warn('Failed to execute user action', e);
    }
  };

  // Handle User Moderation History Modal
  const handleViewUserHistory = async (userId: string) => {
    if (!staffAdminSession?.token) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}/moderation-history`, {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedUserHistory({ userId, ...data });
      }
    } catch (e) {
      console.warn('Failed to load history', e);
    }
  };

  // Handle Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffAdminSession?.token) return;
    setIsSavingSettings(true);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffAdminSession.token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSettingsSavedToast(true);
        setTimeout(() => setSettingsSavedToast(false), 3000);
        fetchAuditLogs();
      }
    } catch (e) {
      console.warn('Failed to save settings', e);
    }
    setIsSavingSettings(false);
  };

  // Export Audit Logs to JSON
  const handleExportAuditLogs = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `arsa_audit_logs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Unauthenticated Barrier
  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-10 rounded-3xl bg-[#0F1424] border border-purple-500/30 shadow-2xl space-y-6 max-w-lg mx-auto"
        >
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto shadow-lg shadow-purple-950/50">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-wide">Administrator Portal Locked</h2>
            <p className="text-sm text-slate-400">
              Access to system-level configuration, staff delegation, and platform audit trails requires verified administrator credentials and Two-Factor Authentication.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Key className="w-4 h-4" />
              <span>Authenticate as Administrator</span>
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="w-full py-2.5 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-white text-xs font-medium transition-colors"
            >
              Return to Public Feed
            </button>
          </div>
        </motion.div>

        <StaffAdminAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-24 animate-fade-in">
      {/* Top Admin Header Bar */}
      <div className="bg-[#0F1424] border border-purple-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-purple-950/50">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white tracking-wide">Arsa Administrator Console</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[11px] font-bold uppercase tracking-wider">
                  Super Admin
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-medium">
                  <Lock className="w-3 h-3" /> 2FA Active
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Authenticated as <span className="text-slate-200 font-semibold">{staffAdminSession?.user?.displayName || 'Arsa Curatorial Team'}</span> (@{staffAdminSession?.user?.username})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                fetchAnalytics();
                fetchStaff();
                fetchUsers();
                fetchAuditLogs();
                fetchSettings();
              }}
              title="Refresh All System Data"
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-500/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('staff')}
              className="px-3.5 py-2 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Staff Queue View</span>
            </button>
            <button
              onClick={staffAdminLogout}
              className="px-4 py-2 rounded-xl bg-red-950/30 hover:bg-red-900/40 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto">
          {[
            { id: 'analytics', label: 'Platform Metrics & Health', icon: Activity },
            { id: 'staff', label: 'Staff & RBAC Accounts', icon: Users, badge: staffList.length },
            { id: 'users', label: 'User Account Management', icon: UserCheck },
            { id: 'audit', label: 'Security Audit Trail', icon: FileText, badge: auditLogs.length },
            { id: 'settings', label: 'Platform Policy & Settings', icon: Sliders }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/40'
                    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isActive ? 'bg-purple-800 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================== */}
      {/* 1. ANALYTICS & OVERVIEW TAB */}
      {/* ========================================== */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Registered Artists',
                value: analytics?.metrics?.totalUsers || '1,424',
                sub: '+12% this month',
                icon: Users,
                color: 'text-purple-400'
              },
              {
                label: 'Active Artists Today',
                value: analytics?.metrics?.activeUsersToday || '428',
                sub: 'Peak concurrency at 20:00',
                icon: Activity,
                color: 'text-emerald-400'
              },
              {
                label: 'Hosted Artworks',
                value: analytics?.metrics?.totalArtworks || '1,845',
                sub: '100% cloud stored',
                icon: Layers,
                color: 'text-sky-400'
              },
              {
                label: 'Critiques Exchanged',
                value: analytics?.metrics?.totalCritiques || '3,120',
                sub: 'Structured & AI assisted',
                icon: MessageSquare,
                color: 'text-indigo-400'
              },
              {
                label: 'Marketplace Coin Listings',
                value: analytics?.metrics?.totalMarketplaceListings || '84',
                sub: 'Curated digital artwork',
                icon: ShoppingBag,
                color: 'text-amber-400'
              },
              {
                label: 'Pending Reports Queue',
                value: analytics?.metrics?.pendingReports || '1',
                sub: 'Awaiting staff triage',
                icon: AlertTriangle,
                color: 'text-red-400'
              },
              {
                label: 'Active Staff Guardians',
                value: analytics?.metrics?.activeStaff || staffList.length || '2',
                sub: 'Assigned RBAC roles',
                icon: ShieldCheck,
                color: 'text-cyan-400'
              },
              {
                label: 'Artemis AI Queries (24h)',
                value: analytics?.metrics?.aiAnalysisRequests24h || '312',
                sub: 'Vision & critique pipeline',
                icon: Sparkles,
                color: 'text-purple-300'
              }
            ].map((m, idx) => {
              const Icon = m.icon;
              return (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#0F1424] border border-purple-500/20 shadow-md flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      {m.label}
                    </span>
                    <Icon className={`w-5 h-5 ${m.color}`} />
                  </div>
                  <div>
                    <span className="text-2xl font-extrabold text-white tracking-tight">{m.value}</span>
                    <p className="text-[11px] text-slate-500 mt-1">{m.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* System Health & Realtime Moderation Pulse */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Live Infrastructure Status */}
            <div className="p-6 rounded-2xl bg-[#0F1424] border border-purple-500/20 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="text-base font-bold text-white">Platform Health & Services</h3>
                </div>
                <span className="text-xs text-emerald-400 font-mono font-semibold">ALL SYSTEMS NOMINAL</span>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'Arsa Core API & State Engine', status: 'Operational', latency: '24ms', load: '18%' },
                  { name: 'Artemis Multi-Modal AI Critique Pipeline', status: 'Operational', latency: '480ms', load: '32%' },
                  { name: 'RBAC Authorization & 2FA Gateway', status: 'Secure & Enforced', latency: '8ms', load: '4%' },
                  { name: 'Marketplace Coin Transaction Ledger', status: 'Operational', latency: '12ms', load: '10%' }
                ].map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="text-[11px] text-slate-500">Latency: {s.latency} • Load: {s.load}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Administrative Events */}
            <div className="p-6 rounded-2xl bg-[#0F1424] border border-purple-500/20 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Recent Security & Moderation Feed</h3>
                <button
                  onClick={() => setActiveSubTab('audit')}
                  className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                >
                  View full audit log →
                </button>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {auditLogs.slice(0, 5).map(log => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-purple-300">
                        {log.actorName} ({log.actorRole})
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-slate-300 text-[11px]">{log.details}</p>
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 font-mono text-[9px]">
                        {log.action}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          log.result === 'SUCCESS' ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {log.result}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 2. STAFF & RBAC MANAGEMENT TAB */}
      {/* ========================================== */}
      {activeSubTab === 'staff' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0F1424] border border-purple-500/20 p-5 rounded-2xl">
            <div>
              <h2 className="text-lg font-bold text-white">Staff Team & Role Delegation</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage staff accounts, assign granular permissions, enforce two-factor authentication, and monitor activity.
              </p>
            </div>

            <button
              onClick={() => {
                setStaffFormError(null);
                setIsCreateStaffModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-purple-950/40 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Provision New Staff Account</span>
            </button>
          </div>

          {/* Staff Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffList.map(staff => (
              <div
                key={staff.id}
                className={`p-5 rounded-2xl border transition-all ${
                  staff.isActive
                    ? 'bg-[#0F1424] border-purple-500/20 shadow-md'
                    : 'bg-slate-950/80 border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-purple-700 to-indigo-700 flex items-center justify-center font-bold text-white text-base">
                      {staff.displayName?.[0] || staff.username?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{staff.displayName}</h4>
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px] font-bold uppercase">
                          Staff
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">@{staff.username} • {staff.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        staff.isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {staff.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                </div>

                {/* Permissions Badges */}
                <div className="my-3 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Granted Permissions ({staff.permissions?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {staff.permissions?.map((p: StaffPermission) => {
                      const meta = PERMISSION_METADATA[p];
                      return (
                        <span
                          key={p}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                            meta ? meta.color : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {meta ? meta.label : p}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Metadata & Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-purple-400" />
                      {staff.twoFactorEnabled ? '2FA Enforced' : '2FA Optional'}
                    </span>
                    <span>Created: {new Date(staff.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingStaff(staff)}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      title="Edit Permissions"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleUpdateStaff(staff.id, { isActive: !staff.isActive })}
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        staff.isActive
                          ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20'
                      }`}
                    >
                      {staff.isActive ? 'Deactivate' : 'Reactivate'}
                    </button>
                    <button
                      onClick={() => handleDeleteStaff(staff.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                      title="Remove Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 3. USER ACCOUNT MANAGEMENT TAB */}
      {/* ========================================== */}
      {activeSubTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-[#0F1424] border border-purple-500/20 p-5 rounded-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Artist & User Accounts Directory</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspect community profiles, enforce suspensions, review past report violations, and manage platform safety.
                </p>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    value={userSearchQuery}
                    onChange={e => setUserSearchQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && fetchUsers()}
                    placeholder="Search username, UID, email..."
                    className="pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-500 w-56 transition-colors"
                  />
                </div>

                <select
                  value={userStatusFilter}
                  onChange={e => {
                    setUserStatusFilter(e.target.value as any);
                    setTimeout(fetchUsers, 50);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500"
                >
                  <option value="ALL">All Account Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="suspended">Suspended Only</option>
                  <option value="warned">Warned Only</option>
                </select>

                <button
                  onClick={fetchUsers}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Filter
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">User / Artist</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4">Violations / Warnings</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {usersList.map(u => {
                    const isSuspended = u.status === 'suspended';
                    return (
                      <tr key={u.uid} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-semibold text-white">{u.displayName}</p>
                            <p className="text-[11px] text-slate-400 font-mono">@{u.username} • {u.uid}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-purple-300 font-medium capitalize">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              isSuspended
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}
                          >
                            {u.status || 'active'}
                          </span>
                          {isSuspended && u.suspendedReason && (
                            <p className="text-[10px] text-red-300/80 mt-0.5 truncate max-w-xs">
                              Reason: {u.suspendedReason}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-300 font-semibold">{u.warningsCount || 0} warnings</span>
                            <span className="text-slate-500">({u.reportsReceivedCount || 0} reports)</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {u.joinedAt || '2024-01-01'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewUserHistory(u.uid)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors cursor-pointer"
                              title="View History & Reports"
                            >
                              <Eye className="w-3.5 h-3.5 inline mr-1" />
                              History
                            </button>

                            {isSuspended ? (
                              <button
                                onClick={() => setUserActionModal({ user: u, action: 'restore' })}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/20 transition-colors cursor-pointer"
                              >
                                Restore
                              </button>
                            ) : (
                              <button
                                onClick={() => setUserActionModal({ user: u, action: 'suspend' })}
                                className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-semibold border border-red-500/20 transition-colors cursor-pointer"
                              >
                                Suspend
                              </button>
                            )}

                            <button
                              onClick={() => setUserActionModal({ user: u, action: 'delete' })}
                              className="p-1 rounded-lg bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                              title="Delete Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 4. SECURITY AUDIT TRAIL TAB */}
      {/* ========================================== */}
      {activeSubTab === 'audit' && (
        <div className="space-y-6">
          <div className="bg-[#0F1424] border border-purple-500/20 p-5 rounded-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Immutable Platform Audit Trail</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Complete evidentiary log of all administrative actions, staff moderation decisions, and security events.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={e => setAuditSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && fetchAuditLogs()}
                    placeholder="Search actor, action, details..."
                    className="pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-500 w-52 transition-colors"
                  />
                </div>

                <select
                  value={auditFilterRole}
                  onChange={e => {
                    setAuditFilterRole(e.target.value);
                    setTimeout(fetchAuditLogs, 50);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500"
                >
                  <option value="ALL">All Actor Roles</option>
                  <option value="ADMIN">ADMIN Only</option>
                  <option value="STAFF">STAFF Only</option>
                  <option value="USER">USER Only</option>
                </select>

                <button
                  onClick={handleExportAuditLogs}
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-500/20 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* Audit Log Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Result</th>
                    <th className="py-3 px-4">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px] text-slate-300">
                  {auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap text-slate-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-sans font-semibold text-white">{log.actorName}</span>
                        <span
                          className={`ml-1.5 px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            log.actorRole === 'ADMIN'
                              ? 'bg-purple-500/20 text-purple-300'
                              : 'bg-indigo-500/20 text-indigo-300'
                          }`}
                        >
                          {log.actorRole}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-purple-300 font-bold">{log.action}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-400">
                        {log.targetType}:{log.targetId}
                      </td>
                      <td className="py-3 px-4 max-w-sm truncate text-slate-300 font-sans text-xs">
                        {log.details}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            log.result === 'SUCCESS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}
                        >
                          {log.result}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {log.ipAddress || '127.0.0.1'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 5. PLATFORM POLICY & SETTINGS TAB */}
      {/* ========================================== */}
      {activeSubTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="bg-[#0F1424] border border-purple-500/20 p-6 rounded-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-white">Global Platform Configuration & Security Policies</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Adjust platform-wide security mandates, marketplace transaction fees, and AI moderation thresholds.
                </p>
              </div>

              {settingsSavedToast && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold animate-fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Platform Settings Updated</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Security Mandates */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider">
                  Authentication & Access Mandates
                </h3>

                <label className="flex items-center justify-between p-4 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-white">Require 2FA for Staff Portals</p>
                    <p className="text-xs text-slate-400">Mandate 6-digit TOTP validation on all staff authentications.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.require2faForStaff}
                    onChange={e => setSettings({ ...settings, require2faForStaff: e.target.checked })}
                    className="w-5 h-5 text-purple-600 rounded bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-white">Require 2FA for Admin Portal</p>
                    <p className="text-xs text-slate-400">Enforce hardware/TOTP multi-factor barrier on super admin console.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.require2faForAdmin}
                    onChange={e => setSettings({ ...settings, require2faForAdmin: e.target.checked })}
                    className="w-5 h-5 text-purple-600 rounded bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-white">Maintenance Mode</p>
                    <p className="text-xs text-slate-400">Restrict non-staff access during scheduled platform upgrades.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={e => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                    className="w-5 h-5 text-purple-600 rounded bg-slate-900 border-slate-700"
                  />
                </label>
              </div>

              {/* Economics & AI Rules */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider">
                  Economic & Artemis AI Policies
                </h3>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-white">Marketplace Commission Fee (%)</label>
                    <span className="text-sm font-bold text-purple-400">{settings.defaultMarketplaceFeePercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={settings.defaultMarketplaceFeePercent}
                    onChange={e => setSettings({ ...settings, defaultMarketplaceFeePercent: Number(e.target.value) })}
                    className="w-full accent-purple-500"
                  />
                  <p className="text-xs text-slate-400">Reinvested into community critique bounties and creator rewards.</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label className="text-sm font-semibold text-white block">
                    Artemis AI Critique Strictness
                  </label>
                  <select
                    value={settings.artemisReviewStrictness}
                    onChange={e => setSettings({ ...settings, artemisReviewStrictness: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white outline-none focus:border-purple-500"
                  >
                    <option value="permissive">Permissive (Focuses heavily on artistic encouragement)</option>
                    <option value="balanced">Balanced (Optimal blend of constructive praise and anatomical/color feedback)</option>
                    <option value="rigorous">Rigorous (Deep technical breakdown with strict composition standards)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={isSavingSettings}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-purple-950/50 transition-all cursor-pointer"
              >
                {isSavingSettings ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Save Platform Policies</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ========================================== */}
      {/* MODAL: PROVISION NEW STAFF MEMBER */}
      {/* ========================================== */}
      <AnimatePresence>
        {isCreateStaffModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl bg-[#0D111F] border border-purple-500/30 rounded-2xl shadow-2xl overflow-hidden my-8"
            >
              <div className="p-6 bg-gradient-to-r from-purple-950/80 to-slate-900 border-b border-purple-500/20 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Provision New Staff Account</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Assign role-based permissions and configure security settings.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateStaffModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
                {staffFormError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                    {staffFormError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                      Username *
                    </label>
                    <input
                      type="text"
                      value={newStaffUsername}
                      onChange={e => setNewStaffUsername(e.target.value)}
                      required
                      placeholder="e.g. curator_leo"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={newStaffDisplayName}
                      onChange={e => setNewStaffDisplayName(e.target.value)}
                      placeholder="e.g. Leo Artiste"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Staff Email Address *
                  </label>
                  <input
                    type="email"
                    value={newStaffEmail}
                    onChange={e => setNewStaffEmail(e.target.value)}
                    required
                    placeholder="curator@arsa.art"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    value={newStaffPassword}
                    onChange={e => setNewStaffPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono text-white outline-none focus:border-purple-500"
                  />
                </div>

                {/* Granular Permission Toggles */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Assigned Staff Permissions
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {ALL_PERMISSIONS.map(perm => {
                      const meta = PERMISSION_METADATA[perm];
                      const isChecked = newStaffPermissions.includes(perm);
                      return (
                        <label
                          key={perm}
                          className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-purple-950/40 border-purple-500/50 text-white'
                              : 'bg-slate-950/50 border-slate-800 text-slate-400'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={e => {
                              if (e.target.checked) {
                                setNewStaffPermissions([...newStaffPermissions, perm]);
                              } else {
                                setNewStaffPermissions(newStaffPermissions.filter(p => p !== perm));
                              }
                            }}
                            className="mt-0.5 rounded text-purple-600 focus:ring-purple-500"
                          />
                          <div>
                            <p className="text-xs font-bold">{meta?.label || perm}</p>
                            <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{meta?.desc}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-1 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newStaffRequire2fa}
                    onChange={e => setNewStaffRequire2fa(e.target.checked)}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>Enforce Two-Factor Authentication upon initial staff login</span>
                </label>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateStaffModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingStaff}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-purple-950/50"
                  >
                    {isSubmittingStaff ? 'Creating Account...' : 'Provision Staff Account'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* MODAL: EDIT STAFF PERMISSIONS */}
      {/* ========================================== */}
      <AnimatePresence>
        {editingStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#0D111F] border border-purple-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">
                  Edit Staff Permissions: @{editingStaff.username}
                </h3>
                <button
                  onClick={() => setEditingStaff(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Assigned Permissions
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {ALL_PERMISSIONS.map(perm => {
                    const meta = PERMISSION_METADATA[perm];
                    const hasPerm = editingStaff.permissions?.includes(perm);
                    return (
                      <label
                        key={perm}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                          hasPerm
                            ? 'bg-purple-950/40 border-purple-500/50 text-white'
                            : 'bg-slate-950/50 border-slate-800 text-slate-400'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold">{meta?.label || perm}</p>
                          <p className="text-[11px] text-slate-400">{meta?.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={hasPerm}
                          onChange={e => {
                            const updated = e.target.checked
                              ? [...(editingStaff.permissions || []), perm]
                              : (editingStaff.permissions || []).filter((p: string) => p !== perm);
                            setEditingStaff({ ...editingStaff, permissions: updated });
                          }}
                          className="rounded text-purple-600 focus:ring-purple-500"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStaff(editingStaff.id, { permissions: editingStaff.permissions })}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
                >
                  Save Permissions
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* MODAL: USER SUSPENSION / ACTION CONFIRM */}
      {/* ========================================== */}
      <AnimatePresence>
        {userActionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-[#0D111F] border border-red-500/30 rounded-2xl shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white capitalize">
                    {userActionModal.action} User Account
                  </h3>
                  <p className="text-xs text-slate-400">@{userActionModal.user.username}</p>
                </div>
              </div>

              {userActionModal.action === 'suspend' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Suspension Reason (Required)
                  </label>
                  <textarea
                    value={userActionModal.reason || ''}
                    onChange={e => setUserActionModal({ ...userActionModal, reason: e.target.value })}
                    placeholder="e.g. Repeated intellectual property violations or abusive language."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500 resize-none h-20"
                  />
                </div>
              )}

              {userActionModal.action === 'delete' && (
                <p className="text-xs text-red-300/90">
                  Warning: Deleting this user will purge their authentication record and revoke all active sessions immediately.
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserActionModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteUserAction}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-lg shadow-red-950/50"
                >
                  Confirm {userActionModal.action}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* MODAL: USER MODERATION HISTORY */}
      {/* ========================================== */}
      <AnimatePresence>
        {selectedUserHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl bg-[#0D111F] border border-purple-500/30 rounded-2xl shadow-2xl p-6 space-y-4 my-8"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">
                  User Moderation Dossier: {selectedUserHistory.userId}
                </h3>
                <button
                  onClick={() => setSelectedUserHistory(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {/* Reports Against User */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  Reports Received ({selectedUserHistory.reportsAgainstUser?.length || 0})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedUserHistory.reportsAgainstUser?.length ? (
                    selectedUserHistory.reportsAgainstUser.map((r: any) => (
                      <div key={r.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">{r.reason}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{r.status}</span>
                        </div>
                        <p className="text-slate-400 text-[11px] mt-1">{r.details || 'No additional note'}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No formal reports recorded against this user.</p>
                  )}
                </div>
              </div>

              {/* Historical Audit Actions */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  Staff / Admin Moderation Records ({selectedUserHistory.auditHistory?.length || 0})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedUserHistory.auditHistory?.length ? (
                    selectedUserHistory.auditHistory.map((a: any) => (
                      <div key={a.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-purple-300">{a.action}</span>
                          <span className="text-[10px] text-slate-500">{new Date(a.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-300 text-[11px] mt-1">{a.details}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No previous disciplinary actions recorded.</p>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedUserHistory(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
                >
                  Close Dossier
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
