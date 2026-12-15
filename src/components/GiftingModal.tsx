import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Modal } from './ui/Modal';
import { Gift, Coins, Sparkles, Send } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const GiftingModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { coinsBalance, setCoinsBalance, awardXp } = useArsa();
  const [recipient, setRecipient] = useState('@AaravArt');
  const [giftType, setGiftType] = useState<'coins' | 'artwork'>('coins');
  const [amount, setAmount] = useState('50');
  const [note, setNote] = useState('Wishing you boundless creative inspiration on your artistic journey!');
  const [sent, setSent] = useState(false);

  const handleSendGift = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playSuccess();
    setSent(true);
    awardXp(40, 'Creator Gift Sent', `Sent gift to ${recipient}`, '🎁');
    setTimeout(() => {
      setSent(false);
      onClose();
    }, 1800);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-amber-500 flex items-center justify-center text-white shadow-md">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[var(--text-primary)]">Send Creator Gift</h3>
            <p className="text-xs text-[var(--text-muted)]">Support fellow artists with coins or artwork vouchers</p>
          </div>
        </div>

        {sent ? (
          <div className="py-12 text-center space-y-3 animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center text-2xl">
              🎁
            </div>
            <h4 className="text-base font-bold text-[var(--text-primary)]">Gift Delivered Successfully!</h4>
            <p className="text-xs text-[var(--text-secondary)]">Your personal note and gift have been sent to {recipient}.</p>
          </div>
        ) : (
          <form onSubmit={handleSendGift} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Recipient Username</label>
              <input
                type="text"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                required
                className="w-full arsa-input text-xs py-2 px-3"
                placeholder="@username"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGiftType('coins')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  giftType === 'coins' ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)] text-[var(--accent-primary)]' : 'bg-[var(--surface-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Coins className="w-4 h-4 text-amber-400" />
                <span>Arsa Coins</span>
              </button>
              <button
                type="button"
                onClick={() => setGiftType('artwork')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  giftType === 'artwork' ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)] text-[var(--accent-primary)]' : 'bg-[var(--surface-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Art Voucher</span>
              </button>
            </div>

            {giftType === 'coins' && (
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Coin Amount (Available: {coinsBalance} 🪙)</label>
                <input
                  type="number"
                  min="10"
                  max={coinsBalance}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full arsa-input text-xs py-2 px-3"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Personal Note</label>
              <textarea
                rows={3}
                value={note}
                onChange={e => setNote(e.target.value)}
                className="w-full arsa-input text-xs p-3 resize-none"
                placeholder="Write an encouraging note..."
              />
            </div>

            {/* Gift Card Preview */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/60 via-indigo-950/40 to-slate-900 border border-purple-500/30 space-y-2 text-center">
              <span className="text-[10px] font-mono tracking-widest text-purple-300 uppercase">✨ ARSA GIFT CARD PREVIEW ✨</span>
              <p className="text-xs italic text-[var(--text-primary)]">"{note}"</p>
              <div className="text-xs font-bold text-amber-300">
                {giftType === 'coins' ? `🎁 ${amount} Arsa Coins` : `🎨 Exclusive Art Voucher`} from @You
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>Send Gift Now</span>
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
};
