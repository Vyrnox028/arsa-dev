import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import {
  X,
  User,
  Users,
  LogIn,
  UserPlus,
  KeyRound,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Trash2,
  ArrowRight,
  RefreshCw,
  Moon,
  AlertTriangle
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    currentUser,
    users,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    switchAccount,
    login,
    signup,
    deleteAccount
  } = useArsa();

  // Form states
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupDisplayName, setSignupDisplayName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  
  // Reset password states
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  // Status feedback
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleClose = () => {
    soundEffects.playTap(0.9);
    setErrorMessage('');
    setSuccessMessage('');
    setAccountToDelete(null);
    setIsAuthModalOpen(false);
  };

  const handleSwitch = (uid: string) => {
    const ok = switchAccount(uid);
    if (ok) {
      setSuccessMessage('Account switched successfully!');
      setTimeout(() => {
        handleClose();
      }, 400);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMessage('Please enter your email or artist handle.');
      soundEffects.playTrash();
      return;
    }
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = await login(identifier, password);
      if (res.success) {
        setSuccessMessage('Welcome back to your celestial studio!');
        setTimeout(() => {
          handleClose();
        }, 500);
      } else {
        setErrorMessage(res.error || 'Login failed. Please check your credentials.');
        soundEffects.playTrash();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication error.');
      soundEffects.playTrash();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupUsername.trim() || !signupEmail.trim()) {
      setErrorMessage('Username and Email are required.');
      soundEffects.playTrash();
      return;
    }
    if (signupPassword && signupPassword !== signupConfirmPassword) {
      setErrorMessage('Passwords do not match.');
      soundEffects.playTrash();
      return;
    }
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = await signup(
        signupUsername,
        signupEmail,
        signupPassword || 'password123',
        signupDisplayName || signupUsername
      );
      if (res.success) {
        setSuccessMessage('Account created! Welcome to Arsa.');
        setTimeout(() => {
          handleClose();
        }, 600);
      } else {
        setErrorMessage(res.error || 'Could not register account.');
        soundEffects.playTrash();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Registration failed.');
      soundEffects.playTrash();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !newPassword.trim()) {
      setErrorMessage('Please provide your email and new password.');
      soundEffects.playTrash();
      return;
    }
    setResetSuccess(true);
    setSuccessMessage('Password reset successfully! You can now log in.');
    soundEffects.playMoonChime();
    setTimeout(() => {
      setAuthModalMode('login');
      setResetSuccess(false);
      setSuccessMessage('');
    }, 1500);
  };

  const confirmDeleteAccount = (uid: string) => {
    const success = deleteAccount(uid);
    if (success) {
      setSuccessMessage('Account removed from this device.');
      setAccountToDelete(null);
      soundEffects.playTrash();
    } else {
      setErrorMessage('Cannot delete the last remaining profile.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg rounded-3xl bg-slate-900/95 border border-purple-500/30 shadow-2xl shadow-purple-950/50 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-purple-500/20 bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 shadow-inner">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                {authModalMode === 'switch_account' && 'Switch Artist Account'}
                {authModalMode === 'login' && 'Sign In to Arsa'}
                {authModalMode === 'signup' && 'Join the Realm of Arsa'}
                {authModalMode === 'forgot_password' && 'Reset Artist Password'}
              </h2>
              <p className="text-xs text-purple-300/80">
                Multi-account isolation & secure artist identity
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-purple-500/20 bg-slate-950/50 p-1.5 gap-1 text-xs">
          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              setAuthModalMode('switch_account');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
              authModalMode === 'switch_account'
                ? 'bg-purple-600/30 text-purple-200 border border-purple-500/40 shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Accounts ({users.length})</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              setAuthModalMode('login');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
              authModalMode === 'login'
                ? 'bg-purple-600/30 text-purple-200 border border-purple-500/40 shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              setAuthModalMode('signup');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
              authModalMode === 'signup'
                ? 'bg-purple-600/30 text-purple-200 border border-purple-500/40 shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Alerts */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* 1. SWITCH ACCOUNT TAB */}
          {authModalMode === 'switch_account' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-300">
                Select an active profile to seamlessly switch workspaces, art collections, Artemis analyses, and Lunar wallet:
              </p>

              <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {users.map((u) => {
                  const isCurrent = currentUser?.uid === u.uid;
                  return (
                    <div
                      key={u.uid}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-purple-900/30 border-purple-500/50 shadow-md shadow-purple-950/40 ring-1 ring-purple-500/30'
                          : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800/80 hover:border-purple-500/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSwitch(u.uid)}
                        className="flex items-center gap-3.5 text-left flex-1 min-w-0"
                      >
                        <img
                          src={u.avatarUrl}
                          alt={u.displayName}
                          className="w-11 h-11 rounded-2xl object-cover border border-purple-500/30 bg-slate-800"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-sm truncate">
                              {u.displayName}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-400/30 px-2 py-0.5 rounded-full font-bold">
                                Active
                              </span>
                            )}
                            {u.isExpert && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.5 rounded-full">
                                Pro
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 truncate">@{u.username} • {u.email}</p>
                          <p className="text-[11px] text-purple-300/80 mt-0.5">
                            {u.role === 'admin' ? '👑 Realm Admin' : u.isExpert ? `✨ ${u.expertSpecialty}` : '🎨 Artist'}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => handleSwitch(u.uid)}
                            className="px-3 py-1.5 rounded-xl bg-purple-600/30 text-purple-200 hover:bg-purple-600 hover:text-white text-xs font-semibold border border-purple-500/40 transition-all flex items-center gap-1.5"
                          >
                            <span>Switch</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {users.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setAccountToDelete(u.uid)}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                            title="Remove account from device"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delete confirmation modal overlay */}
              {accountToDelete && (
                <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 space-y-2.5 animate-in fade-in">
                  <div className="flex items-center gap-2 text-rose-300 text-xs font-semibold">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>Confirm Account Removal</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Are you sure you want to remove this account profile from this browser? Public posts and artworks will remain in the community archive.
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAccountToDelete(null)}
                      className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:bg-white/5"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDeleteAccount(accountToDelete)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md shadow-rose-950"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-purple-500/20 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playTap(1.0);
                    setAuthModalMode('signup');
                  }}
                  className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1.5 font-medium"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Create Another Account</span>
                </button>
              </div>
            </div>
          )}

          {/* 2. LOGIN TAB */}
          {authModalMode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email or Artist Handle
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. anya_art or anya@arsa.art"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playTap(1.0);
                      setAuthModalMode('forgot_password');
                    }}
                    className="text-[11px] text-purple-400 hover:text-purple-300"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>

              {/* Demo Account Fast-Picks */}
              <div className="p-3 rounded-2xl bg-purple-950/20 border border-purple-500/20 space-y-2">
                <span className="text-[11px] text-purple-300/80 font-medium">
                  Quick demo sign-in:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {users.slice(0, 4).map((u) => (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => {
                        setIdentifier(u.username);
                        setPassword('password123');
                        soundEffects.playTap(1.1);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-purple-900/40 text-slate-300 hover:text-white text-[11px] border border-purple-500/20 transition-all"
                    >
                      @{u.username}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-950/60 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Enter Studio</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* 3. SIGNUP TAB */}
          {authModalMode === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Artist Username (Handle)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-500 text-sm">@</span>
                  <input
                    type="text"
                    value={signupUsername}
                    onChange={(e) => setSignupUsername(e.target.value.replace(/\s+/g, '_'))}
                    placeholder="celestial_brush"
                    required
                    className="w-full pl-8 pr-4 py-2 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={signupDisplayName}
                  onChange={(e) => setSignupDisplayName(e.target.value)}
                  placeholder="e.g. Lyra Vance"
                  className="w-full px-4 py-2 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="artist@example.com"
                  required
                  className="w-full px-4 py-2 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>Includes +150 Starter XP, 180 🪙 Lunar Coins, and unlimited Artemis AI image consultations.</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-950/60 transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Artist Profile</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* 4. FORGOT PASSWORD TAB */}
          {authModalMode === 'forgot_password' && (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
              <p className="text-xs text-slate-300">
                Enter your account email to set a new password for your artist studio.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Registered Email
                </label>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="your.email@arsa.art"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New secure password"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAuthModalMode('login')}
                  className="flex-1 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                >
                  Back to Login
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md shadow-purple-950 transition-all flex items-center justify-center gap-1.5"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
