import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Tabs } from './ui/Tabs';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import { Scale, Shield, HeartHandshake, Mail, Send, CheckCircle2 } from 'lucide-react';

export const LegalPagesView: React.FC = () => {
  const { currentUser, pushToast } = useArsa();
  const [section, setSection] = useState<'terms' | 'privacy' | 'guidelines' | 'contact'>('terms');

  const [name, setName] = useState(currentUser?.displayName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [topic, setTopic] = useState('Privacy & Data');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) {
      setError('Email and message are required.');
      return;
    }
    setError('');
    try {
      const res = await fetch('/api/legal/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message })
      });
      if (res.ok) {
        setSent(true);
        setMessage('');
        pushToast({ message: 'Inquiry sent to Arsa Legal & Trust team.', variant: 'success' });
      }
    } catch {
      setError('Unable to reach server. Please retry when online.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-24">
      <div className="lunar-crater-surface p-6 space-y-3">
        <Badge variant="accent">
          <Scale className="w-3 h-3" />
          Trust, Safety & Legal
        </Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Policies & Studio Commitments
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Plain-language commitments on creator ownership, privacy, community respect, and direct contact.
        </p>
      </div>

      <Tabs
        activeId={section}
        onChange={(id) => setSection(id as any)}
        items={[
          { id: 'terms', label: 'Terms of Service', icon: <Scale className="w-3.5 h-3.5" /> },
          { id: 'privacy', label: 'Privacy Policy', icon: <Shield className="w-3.5 h-3.5" /> },
          { id: 'guidelines', label: 'Community Guidelines', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
          { id: 'contact', label: 'Contact', icon: <Mail className="w-3.5 h-3.5" /> }
        ]}
      />

      {section === 'terms' && (
        <div className="arsa-card p-6 space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Terms of Service</h2>
          <p>
            You keep 100% ownership and copyright of every original artwork, calligraphy piece, and art book you publish on Arsa. Posting on Arsa grants us only the limited right to display your work inside the gallery, critique rooms, and share cards you choose to publish.
          </p>
          <p>
            Marketplace unlocks grant collectors the digital license selected by the creator. Re-uploading another artist’s work as your own or bypassing coin payouts is strictly prohibited.
          </p>
        </div>
      )}

      {section === 'privacy' && (
        <div className="arsa-card p-6 space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Privacy Policy</h2>
          <p>
            Arsa stores your profile preferences, theme settings, saved searches, and cached pages locally and on the studio server strictly to run your account. We do not sell personal data or allow unauthorized external AI scraping when AI opt-out is active.
          </p>
          <p>
            You can export a complete JSON copy of your profile and preferences or delete your account at any time from Settings.
          </p>
        </div>
      )}

      {section === 'guidelines' && (
        <div className="arsa-card p-6 space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Community Guidelines</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Give specific, constructive critique focused on craft, lighting, composition, or storytelling.</li>
            <li>Credit collaborators, references, and studio teammates transparently.</li>
            <li>Zero tolerance for harassment, spam, hate speech, or stolen artwork.</li>
            <li>Use the Report action on any post or message so moderators can respond swiftly.</li>
          </ul>
        </div>
      )}

      {section === 'contact' && (
        <form onSubmit={handleContactSubmit} className="arsa-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Contact Arsa Trust & Legal</h2>
            {sent && (
              <Badge variant="success">
                <CheckCircle2 className="w-3 h-3" />
                Sent
              </Badge>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Your Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Topic</label>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full arsa-input px-3 py-2 text-xs">
              <option value="Privacy & Data">Privacy & Data</option>
              <option value="Copyright / DMCA">Copyright / DMCA</option>
              <option value="Trust & Safety">Trust & Safety</option>
              <option value="Press & Partnerships">Press & Partnerships</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full arsa-input p-3 text-xs resize-none"
            />
          </div>
          {error && <p className="text-xs font-semibold text-[var(--status-danger)]">{error}</p>}
          <div className="flex justify-end">
            <Button type="submit" leftIcon={<Send className="w-4 h-4" />}>
              Send Inquiry
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
