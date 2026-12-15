import React, { useState, useEffect } from 'react';
import { ArtBook, BookPage } from '../types';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Bookmark,
  BookOpen,
  Sparkles,
  Maximize2
} from 'lucide-react';

interface BookReaderModalProps {
  book: ArtBook;
  onClose?: () => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({ book, onClose }) => {
  const {
    currentUser,
    likedBookIds,
    savedBookIds,
    toggleLikeBook,
    toggleSaveBook,
    setViewingUserUid
  } = useArsa();

  const isLiked = likedBookIds.includes(book.id);
  const isSaved = savedBookIds.includes(book.id);

  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const pages: BookPage[] = book.pages && book.pages.length > 0 ? book.pages : [
    {
      id: 'p_cover',
      bookId: book.id,
      pageIndex: 0,
      imageUrl: book.coverUrl,
      title: 'Cover Art',
      caption: book.description
    }
  ];

  const currentPage = pages[Math.min(activePageIndex, pages.length - 1)];

  const handleNextPage = () => {
    if (activePageIndex < pages.length - 1) {
      soundEffects.playPaperFlip();
      setActivePageIndex(activePageIndex + 1);
    }
  };

  const handlePrevPage = () => {
    if (activePageIndex > 0) {
      soundEffects.playPaperFlip();
      setActivePageIndex(activePageIndex - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        handleNextPage();
      } else if (e.key === 'ArrowLeft') {
        handlePrevPage();
      } else if (e.key === 'Escape') {
        soundEffects.playTap(0.8);
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePageIndex, pages.length]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-white dark:bg-[#121728] border border-purple-300/40 dark:border-indigo-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-indigo-500/20 bg-slate-50/90 dark:bg-[#121728]/95 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl arsa-rainbow-btn flex items-center justify-center text-white shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-black text-sm sm:text-base text-slate-900 dark:text-white">{book.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span>By</span>
                <button
                  onClick={() => {
                    soundEffects.playTap(1.0);
                    onClose?.();
                    setViewingUserUid(book.authorId);
                  }}
                  className="text-purple-600 dark:text-purple-300 font-bold hover:underline"
                >
                  @{book.authorUsername}
                </button>
                <span>• Page {activePageIndex + 1} of {pages.length}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEffects.playPop(isLiked);
                toggleLikeBook(book.id);
              }}
              className={`p-2 rounded-xl border transition-all tactile-btn ${
                isLiked
                  ? 'bg-pink-50 border-pink-200 text-pink-600 dark:bg-pink-950/40 dark:border-pink-800'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-indigo-500/20 text-slate-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
            </button>
            <button
              onClick={() => {
                soundEffects.playBookmark(!isSaved);
                toggleSaveBook(book.id);
              }}
              className={`p-2 rounded-xl border transition-all tactile-btn ${
                isSaved
                  ? 'bg-purple-50 border-purple-200 text-purple-600 dark:bg-purple-950/40 dark:border-purple-800'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-indigo-500/20 text-slate-500'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-purple-600 text-purple-600' : ''}`} />
            </button>
            <button
              onClick={() => {
                soundEffects.playTap(0.85);
                onClose?.();
              }}
              className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full transition-all tactile-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Stage: Book Page Image Viewer */}
        <div className="flex-1 bg-slate-950 flex items-center justify-center relative min-h-[380px] p-4 select-none">
          {/* Previous Page Arrow */}
          <button
            onClick={handlePrevPage}
            disabled={activePageIndex === 0}
            className="absolute left-4 z-20 p-3 bg-white/90 dark:bg-[#121728]/90 hover:bg-white text-slate-900 dark:text-white disabled:opacity-20 rounded-full shadow-2xl transition-all tactile-btn"
            title="Previous Page (←)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Active Page Image */}
          <div className="relative max-h-[62vh] w-full flex items-center justify-center">
            <img
              key={currentPage.id || activePageIndex}
              src={currentPage.imageUrl}
              alt={currentPage.title || `Page ${activePageIndex + 1}`}
              referrerPolicy="no-referrer"
              className="max-h-[62vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl transition-all duration-300 transform scale-100"
            />
          </div>

          {/* Next Page Arrow */}
          <button
            onClick={handleNextPage}
            disabled={activePageIndex === pages.length - 1}
            className="absolute right-4 z-20 p-3 bg-white/90 dark:bg-[#121728]/90 hover:bg-white text-slate-900 dark:text-white disabled:opacity-20 rounded-full shadow-2xl transition-all tactile-btn"
            title="Next Page (→)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom Page Description & Page Rail */}
        <div className="p-4 border-t border-slate-100 dark:border-indigo-500/20 bg-slate-50 dark:bg-[#101525] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <h4 className="font-display font-black text-xs sm:text-sm text-slate-900 dark:text-white">
              {currentPage.title || `Plate #${activePageIndex + 1}`}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {currentPage.caption || book.description}
            </p>
          </div>

          {/* Thumbnail Dots Navigation */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-xs py-1">
            {pages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  soundEffects.playPaperFlip();
                  setActivePageIndex(idx);
                }}
                className={`h-2 rounded-full transition-all tactile-btn ${
                  activePageIndex === idx ? 'w-6 bg-purple-600' : 'w-2 bg-slate-300 dark:bg-slate-700'
                }`}
                title={`Jump to page ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
