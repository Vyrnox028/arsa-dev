import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { ShieldAlert, Trash2, CheckCircle2, Flag, UserX, AlertTriangle, Moon } from 'lucide-react';

export const AdminView: React.FC = () => {
  const { posts, deletePost, reports, resolveReport } = useArsa();
  const [filter, setFilter] = useState<'reports' | 'posts'>('reports');
  const safeReports = Array.isArray(reports) ? reports : [];
  const safePosts = Array.isArray(posts) ? posts : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20">
      <div className="bg-[#121728] border border-indigo-500/20 rounded-[32px] p-6 space-y-4 moon-glow">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-sky-300">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl text-white">Lunar Moderation Sanctuary</h1>
              <p className="text-xs text-slate-300/60 font-medium">Review flagged content and maintain community safety.</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter('reports')}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider ${
                filter === 'reports' ? 'bg-gradient-to-r from-indigo-500 to-sky-400 text-slate-950 shadow-md shadow-indigo-500/30' : 'bg-[#182038] text-slate-300'
              }`}
            >
              Reports ({reports.filter(r => r.status === 'pending').length})
            </button>
            <button
              onClick={() => setFilter('posts')}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider ${
                filter === 'posts' ? 'bg-gradient-to-r from-indigo-500 to-sky-400 text-slate-950 shadow-md shadow-indigo-500/30' : 'bg-[#182038] text-slate-300'
              }`}
            >
              All Posts ({posts.length})
            </button>
          </div>
        </div>
      </div>

      {filter === 'reports' ? (
        <div className="space-y-4">
          {safeReports.map((report) => (
            <div
              key={report.id}
              className="bg-[#121728] border border-indigo-500/20 rounded-3xl p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-[10px] uppercase">
                    {report.reason}
                  </span>
                  <span className="text-xs text-slate-400">ID: {report.targetId}</span>
                </div>
                <p className="text-xs text-slate-200">Reported by @{report.reporterUsername}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    deletePost(report.targetId);
                    resolveReport(report.id);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" /> Delete Post
                </button>
                <button
                  onClick={() => resolveReport(report.id)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-indigo-500/20"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {safePosts.map((post) => (
            <div
              key={post.id}
              className="bg-[#121728] border border-indigo-500/20 rounded-3xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <img src={post.imageUrl} className="w-12 h-12 rounded-xl object-cover" />
                <div>
                  <h4 className="font-display text-sm text-white">{post.title}</h4>
                  <p className="text-xs text-slate-400">by @{post.authorUsername}</p>
                </div>
              </div>

              <button
                onClick={() => deletePost(post.id)}
                className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-all border border-rose-500/30"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

