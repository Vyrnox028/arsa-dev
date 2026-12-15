import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { CALLIGRAPHY_SUBCATEGORIES } from '../data/mockData';
import { CalligraphySubcategory, Post, ArtBook } from '../types';
import { ArtworkCard } from './ArtworkCard';
import { CalligraphyStudioModal } from './CalligraphyStudioModal';
import { soundEffects } from '../utils/audioEffects';
import {
  Feather,
  BookOpen,
  PlusCircle,
  Sparkles,
  Palette,
  Layers,
  ArrowRight,
  Flame,
  Award
} from 'lucide-react';

interface CalligraphySectionProps {
  onOpenPostDetail: (post: Post) => void;
  onOpenBookReader: (book: ArtBook) => void;
}

export const CalligraphySection: React.FC<CalligraphySectionProps> = ({
  onOpenPostDetail,
  onOpenBookReader
}) => {
  const { posts, books, setIsCreateModalOpen } = useArsa();
  const [selectedSubcat, setSelectedSubcat] = useState<CalligraphySubcategory | 'All'>('All');
  const [activeCalligraphyTab, setActiveCalligraphyTab] = useState<'artworks' | 'books'>('artworks');
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);

  // Filter posts
  const calligraphyPosts = (posts || []).filter(p => {
    const isCalligraphy = p.category === 'Calligraphy' || (p.tags || []).some(t => t?.toLowerCase().includes('calligraphy'));
    if (!isCalligraphy) return false;
    if (selectedSubcat !== 'All') {
      return p.calligraphySubcategory === selectedSubcat || (p.tags || []).some(t => t?.toLowerCase().includes(selectedSubcat.toLowerCase()));
    }
    return true;
  });

  // Filter books
  const calligraphyBooks = (books || []).filter(b => b.category === 'Calligraphy' || (b.tags || []).some(t => t?.toLowerCase().includes('calligraphy')));

  return (
    <div className="space-y-6 animate-fade-in pb-24">
      {/* Banner / Interactive Studio Hero */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-[#191533] to-[#0d1326] p-6 sm:p-8 border border-purple-500/25 shadow-2xl text-white">
        {/* Glow ambient background circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/15 border border-pink-400/30 text-pink-300 text-xs font-black uppercase tracking-wider">
            <Feather className="w-3.5 h-3.5 text-pink-400" />
            <span>Master Penmanship & Ink Studio</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            The Sanctuary of Calligraphy, Blackletter & Gold Leaf ✨
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
            Practice strokes in our interactive tactile ASMR Calligraphy Studio, explore classical Arabic Naskh, Gothic Fraktur, and sell handcrafted plates for Arsa Coins.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                soundEffects.playCoinChime();
                setIsStudioOpen(true);
              }}
              className="px-5 py-2.5 arsa-rainbow-btn text-white text-xs font-black rounded-2xl shadow-xl flex items-center gap-2 tactile-btn active:scale-95 transition-all"
            >
              <Feather className="w-4 h-4" />
              <span>Open Calligraphy Studio & Canvas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                soundEffects.playTap(1.0);
                setIsCreateModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 tactile-btn transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Upload Work</span>
            </button>
          </div>
        </div>

        {/* Decorative background calligraphy watermarks */}
        <div className="absolute right-6 -bottom-4 opacity-10 pointer-events-none select-none font-serif text-9xl font-black text-purple-300">
          خط
        </div>
      </div>

      {/* Subcategory Pills */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" />
            <span>Calligraphy Disciplines</span>
          </p>
          <span className="text-[11px] text-slate-400 font-medium">
            {calligraphyPosts.length} Masterpieces
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              setSelectedSubcat('All');
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all tactile-btn ${
              selectedSubcat === 'All'
                ? 'arsa-rainbow-btn text-white shadow-md font-black'
                : 'bg-white dark:bg-[#13192B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-indigo-500/20 hover:border-purple-300'
            }`}
          >
            All Disciplines
          </button>
          {CALLIGRAPHY_SUBCATEGORIES.map((subcat) => (
            <button
              key={subcat}
              onClick={() => {
                soundEffects.playTap(1.1);
                setSelectedSubcat(subcat);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all tactile-btn ${
                selectedSubcat === subcat
                  ? 'arsa-rainbow-btn text-white shadow-md font-black'
                  : 'bg-white dark:bg-[#13192B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-indigo-500/20 hover:border-purple-300'
              }`}
            >
              {subcat}
            </button>
          ))}
        </div>
      </div>

      {/* View Mode Toggle: Artworks vs Calligraphy Books */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-indigo-500/20 pb-3">
        <button
          onClick={() => {
            soundEffects.playSwoosh();
            setActiveCalligraphyTab('artworks');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all tactile-btn ${
            activeCalligraphyTab === 'artworks'
              ? 'arsa-rainbow-btn text-white shadow-md font-black'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600'
          }`}
        >
          <Feather className="w-4 h-4" />
          <span>Calligraphy Works ({calligraphyPosts.length})</span>
        </button>

        <button
          onClick={() => {
            soundEffects.playSwoosh();
            setActiveCalligraphyTab('books');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all tactile-btn ${
            activeCalligraphyTab === 'books'
              ? 'arsa-rainbow-btn text-white shadow-md font-black'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Lettering Study Books ({calligraphyBooks.length})</span>
        </button>
      </div>

      {/* Grid Content */}
      {activeCalligraphyTab === 'artworks' ? (
        calligraphyPosts.length === 0 ? (
          <div className="py-12 text-center arsa-card p-6 space-y-3">
            <Feather className="w-10 h-10 text-purple-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Calligraphy Artworks in "{selectedSubcat}"</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Launch our studio to draw the first piece in this discipline!
            </p>
            <button
              onClick={() => setIsStudioOpen(true)}
              className="px-4 py-2 arsa-rainbow-btn text-white text-xs font-bold rounded-xl shadow-md"
            >
              Launch Calligraphy Studio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {calligraphyPosts.map((post) => (
              <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
            ))}
          </div>
        )
      ) : (
        calligraphyBooks.length === 0 ? (
          <div className="py-12 text-center arsa-card p-6 space-y-2">
            <BookOpen className="w-10 h-10 text-purple-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Calligraphy Study Books Yet</h3>
            <p className="text-xs text-slate-400">
              Combine your lettering studies into an Art Book today.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {calligraphyBooks.map((book) => (
              <div
                key={book.id}
                onClick={() => {
                  soundEffects.playPaperFlip();
                  onOpenBookReader(book);
                }}
                className="arsa-card overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border border-slate-200 dark:border-indigo-500/20"
              >
                <div className="relative aspect-4/3 overflow-hidden bg-slate-900">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/80 text-[10px] font-bold uppercase backdrop-blur-xs">
                      {book.category}
                    </span>
                    <h3 className="font-display font-black text-sm mt-1 truncate">{book.title}</h3>
                    <p className="text-[11px] text-slate-300">{book.pagesCount} Pages • by @{book.authorUsername}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Calligraphy Studio Modal Component */}
      <CalligraphyStudioModal isOpen={isStudioOpen} onClose={() => setIsStudioOpen(false)} />
    </div>
  );
};
