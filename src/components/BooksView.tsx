import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { ArtBook } from '../types';
import { BookOpen, Heart, MessageCircle, PlusCircle, Search, Star, Moon } from 'lucide-react';

interface BooksViewProps {
  onOpenBookReader: (book: ArtBook) => void;
}

export const BooksView: React.FC<BooksViewProps> = ({ onOpenBookReader }) => {
  const { books, searchQuery, setIsCreateModalOpen } = useArsa();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Calligraphy', 'Design Systems', '3D Modeling', 'Typography'];

  const safeBooks = Array.isArray(books) ? books : [];
  const filteredBooks = safeBooks.filter((book) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = book.title.toLowerCase().includes(q);
      const matchDesc = book.description?.toLowerCase().includes(q);
      const matchAuthor = book.authorUsername.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAuthor) return false;
    }

    if (selectedCategory !== 'All' && book.category !== selectedCategory) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header Banner */}
      <div className="bg-[#121728] rounded-[36px] p-6 sm:p-10 border border-indigo-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl moon-glow">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-sky-300 text-xs font-black uppercase tracking-widest">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Lunar Digital Monographs</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl leading-[0.95] text-white">
            Art Books & <span className="bg-gradient-to-r from-slate-100 via-indigo-200 to-sky-300 bg-clip-text text-transparent">Monographs</span>
          </h1>

          <p className="text-slate-300/80 text-xs sm:text-sm max-w-lg leading-relaxed">
            Flip through high-resolution multi-page portfolio books, calligraphy guides, and process breakdown monographs bathed in moonlight.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-gradient-to-r from-slate-100 via-indigo-200 to-sky-300 hover:from-white hover:to-sky-200 text-slate-950 font-black px-6 py-3.5 rounded-full text-xs uppercase tracking-wider shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span>Publish Art Book</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-indigo-500 to-sky-400 text-slate-950 shadow-md shadow-indigo-500/30'
                : 'bg-[#121728] text-slate-300/70 hover:text-white border border-indigo-500/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredBooks.map((book) => (
          <div
            key={book.id}
            onClick={() => onOpenBookReader(book)}
            className="bg-[#121728] border border-indigo-500/20 hover:border-sky-300/50 rounded-[32px] overflow-hidden transition-all duration-300 shadow-xl hover:shadow-2xl group cursor-pointer flex flex-col justify-between moon-glass-hover"
          >
            <div className="relative aspect-[3/4] bg-slate-950 overflow-hidden">
              <img
                src={book.coverUrl}
                alt={book.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090C15] via-[#090C15]/20 to-transparent opacity-90" />

              <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md text-sky-300 px-3 py-1 rounded-full text-[10px] font-black uppercase border border-indigo-500/30">
                {book.pagesCount} Pages
              </div>

              <div className="absolute bottom-4 left-4 right-4 space-y-1">
                <span className="text-[10px] text-sky-300 font-black uppercase tracking-widest block">
                  @{book.authorUsername}
                </span>
                <h3 className="font-display text-xl text-white group-hover:text-sky-300 transition-colors leading-snug">
                  {book.title}
                </h3>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-300/70 line-clamp-2 leading-relaxed">
                {book.description}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-indigo-500/10">
                <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                  <span className="flex items-center gap-1 text-sky-300">
                    <Heart className="w-4 h-4 text-sky-300 fill-sky-300" /> {book.likesCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 text-slate-400" /> {book.commentsCount}
                  </span>
                </div>

                <span className="bg-slate-100 text-slate-950 font-black text-[10px] uppercase px-4 py-1.5 rounded-full group-hover:bg-sky-300 transition-colors">
                  Read Book
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

