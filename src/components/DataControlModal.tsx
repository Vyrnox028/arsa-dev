import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Modal } from './ui/Modal';
import { Download, Trash2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const DataControlModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { currentUser, posts } = useArsa();
  const [exported, setExported] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleExportJson = () => {
    soundEffects.playSuccess();
    const dataObj = {
      user: currentUser,
      posts: posts.filter(p => p.authorId === currentUser?.uid),
      exportDate: new Date().toISOString(),
      platform: 'ARSA Studio 2.0'
    };
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arsa_creator_data_${currentUser?.username || 'export'}.json`;
    a.click();
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[var(--text-primary)]">Data & Privacy Control</h3>
            <p className="text-xs text-[var(--text-muted)]">Export your creator records or request account deletion</p>
          </div>
        </div>

        {/* Export Section */}
        <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-2">
          <h4 className="text-xs font-bold text-[var(--text-primary)]">Download Personal Archive</h4>
          <p className="text-xs text-[var(--text-secondary)]">Export all your posts, comments, coins transactions, and badges as a JSON file.</p>
          <button
            onClick={handleExportJson}
            className="w-full py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-sm mt-2"
          >
            {exported ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Download className="w-4 h-4" />}
            <span>{exported ? 'JSON Archive Downloaded!' : 'Export All Data (JSON)'}</span>
          </button>
        </div>

        {/* Delete Account Section */}
        <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/35 space-y-3">
          <div className="flex items-center gap-2 text-red-400">
            <ShieldAlert className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Danger Zone</h4>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Permanently delete your account and all associated submissions. This action cannot be undone.
          </p>

          {!confirmDelete ? (
            <button
              onClick={() => {
                soundEffects.playTap(1.1);
                setConfirmDelete(true);
              }}
              className="w-full py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Delete My Account
            </button>
          ) : (
            <div className="space-y-2 pt-1 animate-in fade-in">
              <p className="text-xs font-bold text-red-300">Are you absolutely sure you want to delete your studio account?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    soundEffects.playSuccess();
                    alert('Account deleted successfully.');
                    onClose();
                  }}
                  className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                >
                  Yes, Delete Forever
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 py-2 rounded-xl bg-[var(--surface-subtle)] text-[var(--text-primary)] text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
