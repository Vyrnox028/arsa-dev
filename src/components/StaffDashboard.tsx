import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  Flag,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  Eye,
  Trash2,
  Lock,
  UserX,
  MessageSquare,
  Sparkles,
  Layers,
  Smartphone,
  Key,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Send,
  Sliders
} from 'lucide-react';
import { useArsa } from '../context/ArsaContext';
import { Report, StaffPermission, ReportStatus } from '../types';
import { StaffAdminAuthModal } from './StaffAdminAuthModal';

export const StaffDashboard: React.FC = () => {
  const {
    staffAdminSession,
    isStaffOrAdmin,
    hasStaffPermission,
    staffAdminLogout,
    setActiveTab,
    posts,
    deletePost
  } = useArsa();

  const [activeTab, setActiveTabLocal] = useState<'reports' | 'marketplace' | 'security'>('reports');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Reports Queue State
  const [reports, setReports] = useState<Report[]>([]);
  const [reportFilterStatus, setReportFilterStatus] = useState<string>('PENDING');
  const [reportFilterType, setReportFilterType] = useState<string>('ALL');
  const [reportSearch, setReportSearch] = useState<string>('');
  const [reportCounts, setReportCounts] = useState({ total: 0, pending: 0, underReview: 0, resolved: 0, dismissed: 0 });
  const [isLoadingReports, setIsLoadingReports] = useState(false);

  // Resolution Action Modal State
  const [activeReportModal, setActiveReportModal] = useState<{
    report: Report;
    action: 'RESOLVED' | 'DISMISSED' | 'UNDER_REVIEW';
    moderationAction: 'none' | 'warned' | 'content_hidden' | 'content_deleted' | 'account_suspended';
    resolutionNote: string;
  } | null>(null);
  const [isSubmittingReportAction, setIsSubmittingReportAction] = useState(false);

  // Marketplace Queue State
  const [marketplaceItems, setMarketplaceItems] = useState<any[]>([]);
  const [marketplaceCounts, setMarketplaceCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [rejectModalItem, setRejectModalItem] = useState<{ item: any; reason: string } | null>(null);
  const [isLoadingMarketplace, setIsLoadingMarketplace] = useState(false);

  // 2FA Setup State
  const [twoFaSetupData, setTwoFaSetupData] = useState<{ secret: string; backupCode: string; instructions: string } | null>(null);
  const [isLoading2Fa, setIsLoading2Fa] = useState(false);

  // Fetch Reports
  const fetchReports = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoadingReports(true);
    try {
      const params = new URLSearchParams();
      if (reportFilterStatus !== 'ALL') params.set('status', reportFilterStatus);
      if (reportFilterType !== 'ALL') params.set('targetType', reportFilterType);
      if (reportSearch) params.set('search', reportSearch);

      const res = await fetch(`/api/moderation/reports?${params.toString()}`, {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setReports(data.reports || []);
        if (data.counts) setReportCounts(data.counts);
      }
    } catch (e) {
      console.warn('Failed to fetch reports', e);
    }
    setIsLoadingReports(false);
  };

  // Fetch Marketplace
  const fetchMarketplace = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoadingMarketplace(true);
    try {
      const res = await fetch('/api/moderation/marketplace', {
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMarketplaceItems(data.items || []);
        setMarketplaceCounts({
          pending: data.pendingCount || 0,
          approved: data.approvedCount || 0,
          rejected: data.rejectedCount || 0
        });
      }
    } catch (e) {
      console.warn('Failed to fetch marketplace review items', e);
    }
    setIsLoadingMarketplace(false);
  };

  useEffect(() => {
    if (isStaffOrAdmin && staffAdminSession?.token) {
      fetchReports();
      fetchMarketplace();
    }
  }, [isStaffOrAdmin, staffAdminSession?.token]);

  // Handle Report Moderation Action
  const handleExecuteReportAction = async () => {
    if (!staffAdminSession?.token || !activeReportModal) return;
    setIsSubmittingReportAction(true);

    try {
      const { report, action, moderationAction, resolutionNote } = activeReportModal;
      const res = await fetch(`/api/moderation/reports/${report.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffAdminSession.token}`
        },
        body: JSON.stringify({
          status: action,
          resolutionDetails: resolutionNote || `Handled by ${staffAdminSession.user.displayName}`,
          moderationAction
        })
      });

      if (res.ok) {
        // If action was content_deleted or hidden, also delete post from local state
        if (moderationAction === 'content_deleted' && report.targetType === 'post') {
          deletePost(report.targetId);
        }

        setActiveReportModal(null);
        fetchReports();
      }
    } catch (e) {
      console.warn('Failed to execute moderation action', e);
    }
    setIsSubmittingReportAction(false);
  };

  // Handle Marketplace Review
  const handleReviewMarketplace = async (id: string, action: 'APPROVE' | 'REJECT', rejectionReason?: string) => {
    if (!staffAdminSession?.token) return;
    try {
      const res = await fetch(`/api/moderation/marketplace/${id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffAdminSession.token}`
        },
        body: JSON.stringify({ action, rejectionReason })
      });
      if (res.ok) {
        setRejectModalItem(null);
        fetchMarketplace();
      }
    } catch (e) {
      console.warn('Failed to review marketplace item', e);
    }
  };

  // Generate 2FA Secret
  const handleGenerate2Fa = async () => {
    if (!staffAdminSession?.token) return;
    setIsLoading2Fa(true);
    try {
      const res = await fetch('/api/auth/2fa/generate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${staffAdminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setTwoFaSetupData(data);
      }
    } catch (e) {
      console.warn('Failed to generate 2FA key', e);
    }
    setIsLoading2Fa(false);
  };

  // Unauthenticated Gate
  if (!isStaffOrAdmin) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-10 rounded-3xl bg-[#0F1424] border border-purple-500/30 shadow-2xl space-y-6 max-w-lg mx-auto"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto shadow-lg shadow-indigo-950/50">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-wide">Staff & Moderation Portal</h2>
            <p className="text-sm text-slate-400">
              Authorized Arsa staff members must authenticate with their assigned staff credentials and 2FA passcode to access community tickets and queues.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Key className="w-4 h-4" />
              <span>Staff Login</span>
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

  const permissions = staffAdminSession?.user?.permissions || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-24 animate-fade-in">
      {/* Staff Header Bar */}
      <div className="bg-[#0F1424] border border-purple-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-950/50">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white tracking-wide">Arsa Moderation & Staff Queue</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold uppercase tracking-wider">
                  {staffAdminSession?.user?.primaryRole}
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-medium">
                  <Lock className="w-3 h-3" /> Session Active
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Signed in as <span className="text-slate-200 font-semibold">{staffAdminSession?.user?.displayName}</span> (@{staffAdminSession?.user?.username})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                fetchReports();
                fetchMarketplace();
              }}
              title="Refresh Queues"
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-500/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {staffAdminSession?.user?.primaryRole === 'ADMIN' && (
              <button
                onClick={() => setActiveTab('admin')}
                className="px-3.5 py-2 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                <span>Admin Console</span>
              </button>
            )}
            <button
              onClick={staffAdminLogout}
              className="px-4 py-2 rounded-xl bg-red-950/30 hover:bg-red-900/40 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto">
          <button
            onClick={() => setActiveTabLocal('reports')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/40'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>Reports & Content Triage</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === 'reports' ? 'bg-purple-800 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {reportCounts.pending}
            </span>
          </button>

          <button
            onClick={() => setActiveTabLocal('marketplace')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'marketplace'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/40'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Marketplace Moderation</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === 'marketplace' ? 'bg-purple-800 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {marketplaceCounts.pending}
            </span>
          </button>

          <button
            onClick={() => setActiveTabLocal('security')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'security'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/40'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>My Permissions & 2FA</span>
          </button>
        </div>
      </div>

      {/* ========================================== */}
      {/* 1. REPORTS & CONTENT TRIAGE */}
      {/* ========================================== */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-[#0F1424] border border-purple-500/20 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {[
                { id: 'PENDING', label: 'Pending Action', count: reportCounts.pending },
                { id: 'UNDER_REVIEW', label: 'Under Review', count: reportCounts.underReview },
                { id: 'RESOLVED', label: 'Resolved', count: reportCounts.resolved },
                { id: 'DISMISSED', label: 'Dismissed', count: reportCounts.dismissed },
                { id: 'ALL', label: 'All Tickets', count: reportCounts.total }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => {
                    setReportFilterStatus(st.id);
                    setTimeout(fetchReports, 50);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    reportFilterStatus === st.id
                      ? 'bg-purple-600 text-white shadow-sm shadow-purple-950/30'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>{st.label}</span>
                  <span className="text-[10px] opacity-75 font-mono">({st.count})</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  value={reportSearch}
                  onChange={e => setReportSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && fetchReports()}
                  placeholder="Search tickets..."
                  className="pl-9 pr-3.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-500 w-48"
                />
              </div>

              <select
                value={reportFilterType}
                onChange={e => {
                  setReportFilterType(e.target.value);
                  setTimeout(fetchReports, 50);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500"
              >
                <option value="ALL">All Content Types</option>
                <option value="post">Artworks (Posts)</option>
                <option value="comment">Comments</option>
                <option value="user">User Profiles</option>
                <option value="marketplace">Marketplace</option>
              </select>
            </div>
          </div>

          {/* Reports Grid */}
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="p-12 text-center bg-[#0F1424] border border-purple-500/20 rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">Reports Queue Clear</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  No tickets currently require moderation under the selected filters.
                </p>
              </div>
            ) : (
              reports.map(report => (
                <div
                  key={report.id}
                  className="p-5 rounded-2xl bg-[#0F1424] border border-purple-500/20 shadow-md space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {report.targetPreviewUrl ? (
                        <img
                          src={report.targetPreviewUrl}
                          alt="Thumbnail"
                          className="w-20 h-20 rounded-xl object-cover border border-purple-500/20 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center flex-shrink-0 text-slate-500">
                          <Flag className="w-8 h-8" />
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-300 border border-red-500/20 text-xs font-bold">
                            {report.reason}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono uppercase">
                            Type: {report.targetType}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              report.status === 'PENDING'
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                                : report.status === 'UNDER_REVIEW'
                                ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                                : report.status === 'RESOLVED'
                                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {report.status}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono">
                            ID: {report.id}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-white pt-1">
                          {report.targetTitle || `Reported ${report.targetType} (${report.targetId})`}
                        </h4>

                        <div className="text-xs text-slate-400 flex items-center gap-3">
                          {report.targetAuthorUsername && (
                            <span>Target Author: <strong className="text-slate-200">@{report.targetAuthorUsername}</strong></span>
                          )}
                          <span>Reported by: <strong className="text-slate-200">@{report.reporterUsername}</strong></span>
                          <span>{new Date(report.createdAt).toLocaleString()}</span>
                        </div>

                        {report.details && (
                          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-300 mt-2">
                            <span className="text-slate-500 font-semibold mr-1.5">Reporter Context:</span>
                            "{report.details}"
                          </div>
                        )}

                        {report.resolutionDetails && (
                          <div className="p-2.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200 mt-2">
                            <span className="text-indigo-400 font-semibold mr-1.5">Staff Resolution Note:</span>
                            "{report.resolutionDetails}" (by {report.resolvedBy || 'Staff'})
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-start">
                      {report.status !== 'UNDER_REVIEW' && report.status === 'PENDING' && (
                        <button
                          onClick={() => {
                            setActiveReportModal({
                              report,
                              action: 'UNDER_REVIEW',
                              moderationAction: 'none',
                              resolutionNote: 'Investigating content details and attribution.'
                            });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Mark Under Review
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setActiveReportModal({
                            report,
                            action: 'DISMISSED',
                            moderationAction: 'none',
                            resolutionNote: 'Reviewed and confirmed compliant with Arsa community guidelines.'
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Dismiss
                      </button>

                      <button
                        onClick={() => {
                          setActiveReportModal({
                            report,
                            action: 'RESOLVED',
                            moderationAction: 'content_deleted',
                            resolutionNote: 'Infringing content removed and violation recorded.'
                          });
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-md shadow-red-950/40 transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Enforce Action</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 2. MARKETPLACE MODERATION */}
      {/* ========================================== */}
      {activeTab === 'marketplace' && (
        <div className="space-y-6">
          <div className="bg-[#0F1424] border border-purple-500/20 p-5 rounded-2xl flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Arsa Coin Marketplace Listings Queue</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Review submitted original artworks, prints, and custom commissions before or during active coin trade.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-bold">
                {marketplaceCounts.pending} Pending Review
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-bold">
                {marketplaceCounts.approved} Approved
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketplaceItems.map(item => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-[#0F1424] border border-purple-500/20 shadow-md flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-24 h-24 rounded-xl object-cover border border-purple-500/20 flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.moderationStatus === 'APPROVED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : item.moderationStatus === 'PENDING_REVIEW'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {item.moderationStatus}
                      </span>
                      <span className="text-[11px] text-purple-300 font-bold">
                        🪙 {item.priceInCoins} Coins
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                    <p className="text-xs text-slate-400">
                      Seller: @{item.artistUsername} • Category: {item.category}
                    </p>
                    {item.rejectionReason && (
                      <p className="text-xs text-red-300 bg-red-950/40 p-2 rounded-lg border border-red-500/20 mt-1">
                        Rejection Note: "{item.rejectionReason}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                  {item.moderationStatus !== 'APPROVED' && (
                    <button
                      onClick={() => handleReviewMarketplace(item.id, 'APPROVE')}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/40 transition-colors cursor-pointer"
                    >
                      Approve Listing
                    </button>
                  )}

                  {item.moderationStatus !== 'REJECTED' && (
                    <button
                      onClick={() => setRejectModalItem({ item, reason: '' })}
                      className="px-3.5 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-500/30 text-red-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Reject with Reason
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 3. STAFF PROFILE & 2FA */}
      {/* ========================================== */}
      {activeTab === 'security' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-[#0F1424] border border-purple-500/20 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Staff Member Security Profile</h3>
                <p className="text-xs text-slate-400">Manage your Multi-Factor Authentication token and inspect active authorization scopes.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Staff Account:</span>
                <span className="font-semibold text-white">{staffAdminSession?.user?.displayName} (@{staffAdminSession?.user?.username})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="font-semibold text-white">{staffAdminSession?.user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Session Expiration:</span>
                <span className="font-mono text-purple-300">{new Date(staffAdminSession?.expiresAt || 0).toLocaleString()}</span>
              </div>
            </div>

            {/* Permissions List */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Assigned RBAC Authorization Scopes
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {permissions.map((p: string) => (
                  <div key={p} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-slate-200 font-medium">{p}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2FA Enrollment Box */}
            <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-purple-400" />
                  <span className="text-sm font-bold text-white">Authenticator (TOTP) Enrollment</span>
                </div>
                <button
                  onClick={handleGenerate2Fa}
                  disabled={isLoading2Fa}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md cursor-pointer"
                >
                  {isLoading2Fa ? 'Generating...' : 'Enroll / Re-key 2FA'}
                </button>
              </div>

              {twoFaSetupData && (
                <div className="p-3 rounded-lg bg-slate-950 border border-purple-500/20 space-y-2 text-xs">
                  <p className="text-slate-300">{twoFaSetupData.instructions}</p>
                  <div className="p-2 rounded bg-slate-900 font-mono text-purple-300 text-center tracking-widest text-sm select-all">
                    Secret: {twoFaSetupData.secret}
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Emergency Backup Code: <strong className="text-white font-mono">{twoFaSetupData.backupCode}</strong>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL: REPORT MODERATION ACTION */}
      {/* ========================================== */}
      <AnimatePresence>
        {activeReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#0D111F] border border-purple-500/30 rounded-2xl shadow-2xl p-6 space-y-4 my-8"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">
                  Execute Moderation Action on Ticket #{activeReportModal.report.id}
                </h3>
                <button
                  onClick={() => setActiveReportModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Ticket Status
                  </label>
                  <select
                    value={activeReportModal.action}
                    onChange={e => setActiveReportModal({ ...activeReportModal, action: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500"
                  >
                    <option value="RESOLVED">Mark RESOLVED</option>
                    <option value="UNDER_REVIEW">Mark UNDER_REVIEW</option>
                    <option value="DISMISSED">Mark DISMISSED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Disciplinary / Content Action
                  </label>
                  <select
                    value={activeReportModal.moderationAction}
                    onChange={e => setActiveReportModal({ ...activeReportModal, moderationAction: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500"
                  >
                    <option value="none">No Content Removal (Compliant)</option>
                    <option value="warned">Issue Formal Warning to Author</option>
                    <option value="content_hidden">Hide Content from Public Feed</option>
                    <option value="content_deleted">Permanently Delete Reported Content</option>
                    <option value="account_suspended">Suspend Offending Author Account</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Staff Resolution Log (Recorded in Audit Trail)
                  </label>
                  <textarea
                    value={activeReportModal.resolutionNote}
                    onChange={e => setActiveReportModal({ ...activeReportModal, resolutionNote: e.target.value })}
                    rows={3}
                    placeholder="Provide details on action taken for the platform record..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500 resize-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveReportModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmittingReportAction}
                  onClick={handleExecuteReportAction}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg"
                >
                  {isSubmittingReportAction ? 'Logging...' : 'Confirm & Log Decision'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* MODAL: MARKETPLACE REJECTION REASON */}
      {/* ========================================== */}
      <AnimatePresence>
        {rejectModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-[#0D111F] border border-red-500/30 rounded-2xl shadow-2xl p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-white">
                Reject Marketplace Listing: {rejectModalItem.item.title}
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Reason for Rejection (Visible to Artist) *
                </label>
                <textarea
                  value={rejectModalItem.reason}
                  onChange={e => setRejectModalItem({ ...rejectModalItem, reason: e.target.value })}
                  placeholder="e.g. Image resolution below 300 DPI or missing medium classification."
                  required
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRejectModalItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!rejectModalItem.reason.trim()}
                  onClick={() => handleReviewMarketplace(rejectModalItem.item.id, 'REJECT', rejectModalItem.reason)}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg"
                >
                  Confirm Rejection
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
