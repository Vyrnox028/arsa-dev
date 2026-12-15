import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  X,
  ShieldAlert,
  CheckCircle2,
  Lock,
  Flag,
  FileText,
  User,
  Image as ImageIcon,
  MessageSquare,
  ShoppingBag
} from 'lucide-react';
import { useArsa } from '../context/ArsaContext';
import { ReportReason } from '../types';

const REPORT_REASONS: { key: ReportReason; label: string; desc: string }[] = [
  {
    key: 'Inappropriate content',
    label: 'Inappropriate or Sensitive Content',
    desc: 'Content that depicts violence, extreme gore, or graphic NSFW without appropriate filters.'
  },
  {
    key: 'Copyright concern',
    label: 'Copyright or Intellectual Property Concern',
    desc: 'Uncredited artwork, stolen intellectual property, or unpermitted commercial usage.'
  },
  {
    key: 'Harassment',
    label: 'Harassment, Hate Speech, or Bullying',
    desc: 'Targeted hostility, abusive comments in critique rooms, or malicious behavior towards artists.'
  },
  {
    key: 'Spam',
    label: 'Spam or Commercial Promotion',
    desc: 'Automated advertising, repetitive bot comments, or misleading external links.'
  },
  {
    key: 'Scam/fraud',
    label: 'Scam, Fraud, or Counterfeit Listing',
    desc: 'Deceptive marketplace offers, fake coin transactions, or fraudulent digital art sales.'
  },
  {
    key: 'Other',
    label: 'Other Policy Violation',
    desc: 'Any other issue that breaches the Arsa Community Safety Code.'
  }
];

export const ReportModal: React.FC = () => {
  const {
    isReportModalOpen,
    closeReportModal,
    reportModalTarget,
    submitUserReport
  } = useArsa();

  const [selectedReason, setSelectedReason] = useState<ReportReason>('Inappropriate content');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    success: boolean;
    reportId?: string;
    message: string;
  } | null>(null);

  if (!isReportModalOpen || !reportModalTarget) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const res = await submitUserReport({
      targetId: reportModalTarget.targetId,
      targetType: reportModalTarget.targetType,
      targetTitle: reportModalTarget.targetTitle,
      targetPreviewUrl: reportModalTarget.targetPreviewUrl,
      targetAuthorUsername: reportModalTarget.targetAuthorUsername,
      reason: selectedReason,
      details
    });

    setIsSubmitting(false);
    setSubmissionResult(res);
  };

  const handleClose = () => {
    setSubmissionResult(null);
    setDetails('');
    closeReportModal();
  };

  const getTargetIcon = () => {
    switch (reportModalTarget.targetType) {
      case 'post':
        return <ImageIcon className="w-4 h-4 text-purple-400" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-sky-400" />;
      case 'user':
        return <User className="w-4 h-4 text-amber-400" />;
      case 'marketplace':
        return <ShoppingBag className="w-4 h-4 text-emerald-400" />;
      default:
        return <Flag className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-[#0F1424] border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden my-8"
        >
          {/* Top Banner Header */}
          <div className="relative p-6 bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border-b border-purple-500/20">
            <button
              onClick={handleClose}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white tracking-wide">Report to Arsa Moderation</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Our Staff and Admin curators review every report to preserve a respectful creative sanctuary.
                </p>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6">
            {submissionResult ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Report Successfully Filed</h3>
                <p className="text-sm text-slate-300 max-w-sm mx-auto mb-4">
                  {submissionResult.message}
                </p>
                {submissionResult.reportId && (
                  <div className="inline-block px-3 py-1.5 rounded-lg bg-slate-900 border border-purple-500/20 text-xs font-mono text-purple-300 mb-6">
                    Case Reference: <span className="font-semibold">{submissionResult.reportId}</span>
                  </div>
                )}
                <div className="flex justify-center">
                  <button
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium text-sm transition-all shadow-lg shadow-purple-900/30"
                  >
                    Return to Arsa
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Target Preview Box */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
                  {reportModalTarget.targetPreviewUrl ? (
                    <img
                      src={reportModalTarget.targetPreviewUrl}
                      alt="Preview"
                      className="w-14 h-14 rounded-lg object-cover border border-purple-500/20 flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-purple-950/40 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                      {getTargetIcon()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                        {reportModalTarget.targetType}
                      </span>
                      {reportModalTarget.targetAuthorUsername && (
                        <span className="text-xs text-slate-400 truncate">
                          by @{reportModalTarget.targetAuthorUsername}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-white truncate">
                      {reportModalTarget.targetTitle || `Item ID: ${reportModalTarget.targetId}`}
                    </p>
                  </div>
                </div>

                {/* Reason Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Primary Reason for Report
                  </label>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {REPORT_REASONS.map(r => (
                      <label
                        key={r.key}
                        onClick={() => setSelectedReason(r.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          selectedReason === r.key
                            ? 'bg-purple-950/40 border-purple-500/60 shadow-sm shadow-purple-900/20'
                            : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name="reportReason"
                          checked={selectedReason === r.key}
                          onChange={() => setSelectedReason(r.key)}
                          className="mt-1 text-purple-600 focus:ring-purple-500 h-4 w-4 bg-slate-950 border-slate-700"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-white">{r.label}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{r.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Details Textarea */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>Additional Context or Specifics (Optional)</span>
                    <span className="text-[11px] text-slate-500">Max 500 chars</span>
                  </label>
                  <textarea
                    value={details}
                    onChange={e => setDetails(e.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="Provide any relevant timestamps, source links, or details to assist staff curators..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm text-white placeholder-slate-500 outline-none resize-none transition-colors"
                  />
                </div>

                {/* Security Note */}
                <div className="flex items-center gap-2 p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-300">
                  <Lock className="w-4 h-4 flex-shrink-0 text-indigo-400" />
                  <span>
                    Your report is completely confidential. The reported user will not see who submitted the ticket.
                  </span>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 text-sm font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-red-950/40 transition-all"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Report'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
