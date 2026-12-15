import React, { useEffect, useRef, useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Avatar } from './ui/Avatar';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Modal } from './ui/Modal';
import {
  Send,
  Image as ImageIcon,
  CheckCheck,
  Check,
  Plus,
  Users,
  MessageCircle,
  Wifi
} from 'lucide-react';

export const MessagesView: React.FC = () => {
  const {
    currentUser,
    users,
    chatThreads,
    typingByThread,
    wsConnected,
    sendChatMessage,
    markThreadRead,
    emitTyping,
    createChatThread
  } = useArsa();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(
    chatThreads[0]?.id || null
  );
  const [draftText, setDraftText] = useState('');
  const [draftImageUrl, setDraftImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [isNewThreadOpen, setIsNewThreadOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isGroup, setIsGroup] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(users[1]?.uid || 'user_2');
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const uid = currentUser?.uid || 'current_user';
  const activeThread = chatThreads.find((t) => t.id === selectedThreadId) || chatThreads[0] || null;

  useEffect(() => {
    if (activeThread && !selectedThreadId) {
      setSelectedThreadId(activeThread.id);
    }
  }, [activeThread?.id]);

  useEffect(() => {
    if (activeThread) {
      const hasUnread = activeThread.messages.some((m) => !m.readByIds.includes(uid));
      if (hasUnread) {
        markThreadRead(activeThread.id);
      }
    }
  }, [activeThread?.id, activeThread?.messages.length]);

  const handleDraftChange = (val: string) => {
    setDraftText(val);
    if (!activeThread) return;
    emitTyping(activeThread.id, val.trim().length > 0);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      emitTyping(activeThread.id, false);
    }, 1500);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || (!draftText.trim() && !draftImageUrl.trim())) return;
    const text = draftText;
    const img = draftImageUrl.trim() || undefined;
    setDraftText('');
    setDraftImageUrl('');
    setShowImageInput(false);
    emitTyping(activeThread.id, false);
    await sendChatMessage(activeThread.id, text, img);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftImageUrl(reader.result);
        setShowImageInput(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetUser = users.find((u) => u.uid === selectedMemberId);
    const title = isGroup ? newTitle.trim() || 'Studio Critique Group' : targetUser?.displayName || 'Direct Chat';
    const created = await createChatThread(title, isGroup, [selectedMemberId]);
    if (created) {
      setSelectedThreadId(created.id);
      setIsNewThreadOpen(false);
      setNewTitle('');
    }
  };

  const typingNames = activeThread
    ? (typingByThread[activeThread.id] || []).filter((n) => n !== currentUser?.displayName)
    : [];

  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-fadeIn pb-24">
      <div className="lunar-crater-surface p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant={wsConnected ? 'success' : 'warning'}>
              <Wifi className="w-3 h-3" />
              {wsConnected ? 'Live Sync Connected' : 'Local / Offline Mode'}
            </Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
            Direct & Studio Group Messages
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Share work-in-progress images with read receipts and live typing indicators.
          </p>
        </div>
        <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsNewThreadOpen(true)}>
          New Chat / Group
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[520px]">
        {/* Threads Sidebar */}
        <div className="md:col-span-4 arsa-card p-3 space-y-2">
          <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Conversations ({chatThreads.length})
          </div>
          {chatThreads.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-muted)]">
              No conversations yet. Start a direct chat or studio group.
            </div>
          ) : (
            chatThreads.map((th) => {
              const unread = th.messages.filter((m) => !m.readByIds.includes(uid)).length;
              const lastMsg = th.messages[th.messages.length - 1];
              const active = activeThread?.id === th.id;
              return (
                <button
                  type="button"
                  key={th.id}
                  onClick={() => setSelectedThreadId(th.id)}
                  className={`w-full p-3 rounded-[var(--radius-control)] text-left flex items-center gap-3 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)]'
                      : 'bg-[var(--surface-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                    {th.isGroup ? (
                      <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                    ) : (
                      <MessageCircle className="w-4 h-4 text-[var(--accent-primary)]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[var(--text-primary)] truncate">{th.title}</span>
                      {unread > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[10px] font-black">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {lastMsg ? lastMsg.text || 'Shared an image' : 'No messages yet'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Active Chat Window */}
        <div className="md:col-span-8 arsa-card flex flex-col overflow-hidden">
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <MessageCircle className="w-8 h-8 text-[var(--accent-primary)]" />
              <p className="text-sm font-bold text-[var(--text-primary)]">Select or start a conversation</p>
              <Button size="sm" onClick={() => setIsNewThreadOpen(true)}>
                Start Chat
              </Button>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {activeThread.title}
                  </span>
                  <Badge>{activeThread.isGroup ? 'Group Studio' : 'Direct'}</Badge>
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {activeThread.participantIds.length} member(s)
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[380px]">
                {activeThread.messages.map((msg) => {
                  const isMine = msg.senderId === uid;
                  const readByOthers = msg.readByIds.some((id) => id !== msg.senderId);
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMine && <Avatar src={msg.senderAvatar} name={msg.senderName} size="sm" />}
                      <div
                        className={`max-w-[78%] rounded-[var(--radius-control)] px-3.5 py-2.5 space-y-1.5 border ${
                          isMine
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                            : 'bg-[var(--surface-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {!isMine && (
                          <div className="text-[10px] font-bold opacity-80">{msg.senderName}</div>
                        )}
                        {msg.imageUrl && (
                          <img
                            src={msg.imageUrl}
                            alt="Shared artwork attachment"
                            loading="lazy"
                            className="rounded-md max-h-52 object-cover border border-black/15"
                          />
                        )}
                        {msg.text && <p className="text-xs leading-relaxed break-words">{msg.text}</p>}
                        <div className="flex items-center justify-end gap-1 text-[10px] opacity-75">
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMine &&
                            (readByOthers ? (
                              <CheckCheck className="w-3.5 h-3.5" aria-label="Read" />
                            ) : (
                              <Check className="w-3.5 h-3.5" aria-label="Sent" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {typingNames.length > 0 && (
                  <div className="text-[11px] italic text-[var(--text-muted)] px-2">
                    {typingNames.join(', ')} {typingNames.length === 1 ? 'is' : 'are'} typing...
                  </div>
                )}
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-[var(--border-subtle)] space-y-2">
                {showImageInput && (
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={draftImageUrl}
                      onChange={(e) => setDraftImageUrl(e.target.value)}
                      placeholder="Paste image URL or upload file..."
                      className="flex-1 arsa-input px-3 py-1.5 text-xs"
                    />
                    <label className="px-3 py-1.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer">
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </label>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Attach image"
                    onClick={() => setShowImageInput((v) => !v)}
                    className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={draftText}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    placeholder="Write a message..."
                    aria-label="Message text"
                    className="flex-1 arsa-input px-3.5 py-2 text-xs sm:text-sm"
                  />
                  <Button type="submit" size="sm" leftIcon={<Send className="w-3.5 h-3.5" />}>
                    Send
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* New Chat / Group Modal */}
      <Modal isOpen={isNewThreadOpen} onClose={() => setIsNewThreadOpen(false)} title="Start Conversation">
        <form onSubmit={handleCreateThread} className="space-y-4">
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={!isGroup ? 'primary' : 'secondary'} onClick={() => setIsGroup(false)}>
              Direct Message
            </Button>
            <Button type="button" size="sm" variant={isGroup ? 'primary' : 'secondary'} onClick={() => setIsGroup(true)}>
              Group Chat
            </Button>
          </div>
          {isGroup && (
            <Input
              label="Group Name"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Celestial Sketch Club"
            />
          )}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Select Collaborator</label>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full arsa-input px-3 py-2 text-xs"
            >
              {users
                .filter((u) => u.uid !== uid)
                .map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.displayName} (@{u.username})
                  </option>
                ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsNewThreadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Thread</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
