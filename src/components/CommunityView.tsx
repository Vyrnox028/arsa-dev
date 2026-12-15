import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import {
  Users,
  MessageSquare,
  Sparkles,
  Send,
  Heart,
  MessageCircle,
  Plus,
  Check,
  Search,
  Smile,
  Image as ImageIcon,
  Compass,
  ArrowRight,
  Flame,
  Award
} from 'lucide-react';
import { mockCommunityGroups, mockChatConversations } from '../data/mockData';
import { generateProceduralAvatarSvg } from '../utils/proceduralArt';

export const CommunityView: React.FC = () => {
  const { currentUser, topArtists } = useArsa();

  const [activeSubTab, setActiveSubTab] = useState<'groups' | 'discussions'>('discussions');
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>(['g1', 'g2']);
  const [postContent, setPostContent] = useState('');
  const [discussions, setDiscussions] = useState([
    {
      id: 'd1',
      author: 'Aria Thorne',
      avatar: generateProceduralAvatarSvg('aria_thorne', 'Aria Thorne'),
      group: 'Calligraphy & Lettering',
      time: '20m ago',
      content: 'Quick question for Gothic Blackletter artists: What angle do you maintain for hairline flourishes — 45° or 55°? Practicing Fraktur majuscules today!',
      likes: 34,
      comments: 12,
      liked: false
    },
    {
      id: 'd2',
      author: 'Marcus Chen',
      avatar: generateProceduralAvatarSvg('marcus_chen', 'Marcus Chen'),
      group: 'Design & Graphics',
      time: '1h ago',
      content: 'Dropping a palette study today inspired by twilight gradients! Feel free to grab the HEX values: #FF6B8B, #845EC2, #D65DB1, #FF9671. What do you think of this balance?',
      likes: 52,
      comments: 18,
      liked: true
    },
    {
      id: 'd3',
      author: 'Elena Rostova',
      avatar: generateProceduralAvatarSvg('elena_rostova', 'Elena Rostova'),
      group: 'Concept Art & 3D',
      time: '3h ago',
      content: 'Day 14 of daily environment speedpainting! Remember: imperfect brush strokes beat blank canvases. Keep creating everyone! ✨',
      likes: 89,
      comments: 24,
      liked: true
    }
  ]);

  const safeJoinedGroupIds = Array.isArray(joinedGroupIds) ? joinedGroupIds : [];
  const safeMockCommunityGroups = Array.isArray(mockCommunityGroups) ? mockCommunityGroups : [];

  const handleToggleGroup = (groupId: string) => {
    soundEffects.playTap(1.1);
    if (safeJoinedGroupIds.includes(groupId)) {
      setJoinedGroupIds(safeJoinedGroupIds.filter(id => id !== groupId));
    } else {
      setJoinedGroupIds([...safeJoinedGroupIds, groupId]);
    }
  };

  const handleCreateDiscussion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContent.trim()) return;

    soundEffects.playSuccess();
    const newDisc = {
      id: `d-${Date.now()}`,
      author: currentUser?.displayName || 'Creator',
      avatar: currentUser?.avatarUrl || generateProceduralAvatarSvg('creator', currentUser?.displayName || 'Creator'),
      group: 'Calligraphy & Lettering',
      time: 'Just now',
      content: postContent.trim(),
      likes: 0,
      comments: 0,
      liked: false
    };

    setDiscussions([newDisc, ...discussions]);
    setPostContent('');
  };

  const handleLikeDiscussion = (id: string) => {
    setDiscussions(discussions.map(d => {
      if (d.id === id) {
        soundEffects.playPop(d.liked);
        return {
          ...d,
          likes: d.liked ? d.likes - 1 : d.likes + 1,
          liked: !d.liked
        };
      }
      return d;
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in pb-24">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-[#181335] to-[#0d152b] p-6 sm:p-8 border border-purple-500/25 shadow-2xl text-white">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-black uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            <span>Creative Guilds & Salons</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Artist Community & Salons ✨
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium">
            Connect with fellow calligraphy masters, digital painters, and craft guilds.
          </p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-indigo-500/20 pb-3">
        <button
          onClick={() => {
            soundEffects.playSwoosh();
            setActiveSubTab('discussions');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all tactile-btn ${
            activeSubTab === 'discussions'
              ? 'arsa-rainbow-btn text-white shadow-md font-black'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600'
          }`}
        >
          <span>Salon Discussions</span>
        </button>

        <button
          onClick={() => {
            soundEffects.playSwoosh();
            setActiveSubTab('groups');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all tactile-btn ${
            activeSubTab === 'groups'
              ? 'arsa-rainbow-btn text-white shadow-md font-black'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600'
          }`}
        >
          <span>Artist Guilds ({safeMockCommunityGroups.length})</span>
        </button>
      </div>

      {activeSubTab === 'discussions' ? (
        <div className="space-y-4">
          {/* Post composer */}
          <div className="arsa-card p-4 space-y-3">
            <div className="flex items-start gap-3">
              <img
                src={currentUser?.avatarUrl}
                alt={currentUser?.displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-300"
              />
              <div className="flex-1 space-y-2">
                <textarea
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Share a technique question, studio update, or ink recipe with the guild..."
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#141b30] text-xs text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-indigo-500/20 focus:outline-none focus:border-purple-400 resize-none"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Post to: Calligraphy & Lettering Guild</span>
                  <button
                    onClick={handleCreateDiscussion}
                    disabled={!postContent.trim()}
                    className="px-4 py-2 arsa-rainbow-btn text-white font-black text-xs rounded-xl shadow-md disabled:opacity-40 tactile-btn flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post to Salon</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Discussions List */}
          <div className="space-y-4">
            {discussions.map((d) => (
              <div key={d.id} className="arsa-card p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={d.avatar}
                      alt={d.author}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-300/60"
                    />
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{d.author}</h4>
                      <p className="text-[11px] text-slate-400">{d.group} • {d.time}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-indigo-500/20 text-purple-600 dark:text-purple-300 text-[10px] font-bold">
                    Salon
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {d.content}
                </p>

                <div className="flex items-center gap-4 pt-2 border-t border-slate-100 dark:border-indigo-500/10 text-xs">
                  <button
                    onClick={() => handleLikeDiscussion(d.id)}
                    className={`flex items-center gap-1.5 transition-colors tactile-btn ${
                      d.liked ? 'text-pink-600 font-bold' : 'text-slate-500 hover:text-pink-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${d.liked ? 'fill-pink-500 text-pink-500' : ''}`} />
                    <span>{d.likes}</span>
                  </button>

                  <button
                    onClick={() => {
                      soundEffects.playTap(1.0);
                      // Toggle comment viewer or open discussion detail
                    }}
                    className="flex items-center gap-1.5 text-slate-500 hover:text-purple-600 transition-colors tactile-btn cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{d.comments} Replies</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {safeMockCommunityGroups.map((group) => {
            const isJoined = safeJoinedGroupIds.includes(group.id);
            return (
              <div key={group.id} className="arsa-card p-5 space-y-3 border border-slate-200 dark:border-indigo-500/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg font-bold shadow-md">
                      {group.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">{group.name}</h4>
                      <p className="text-[11px] text-slate-400">{group.membersCount || 240} active artists</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{group.description}</p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-bold text-purple-600 dark:text-purple-300">
                    Active Creative Guild
                  </span>
                  <button
                    onClick={() => handleToggleGroup(group.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all tactile-btn ${
                      isJoined
                        ? 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                        : 'arsa-rainbow-btn text-white shadow-xs'
                    }`}
                  >
                    {isJoined ? 'Joined Guild' : '+ Join Guild'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
