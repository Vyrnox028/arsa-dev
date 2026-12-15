import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { CATEGORY_LIST, CALLIGRAPHY_SUBCATEGORIES } from '../data/mockData';
import { ArtworkCategory, CalligraphySubcategory, BookPage, MoonPhaseAesthetic } from '../types';
import { MoonPhaseDisc } from './MoonPhaseFilterDropdown';
import { MOON_PHASE_OPTIONS } from '../utils/moonPhaseFilter';
import { soundEffects } from '../utils/audioEffects';
import {
  X,
  Upload,
  Image as ImageIcon,
  BookOpen,
  Plus,
  Trash2,
  HelpCircle,
  Sparkles,
  Check,
  Palette,
  Lightbulb
} from 'lucide-react';

interface CreateModalProps {
  onClose?: () => void;
}

export const CreateModal: React.FC<CreateModalProps> = ({ onClose }) => {
  const { addPost, addBook, isCreateModalOpen, setIsCreateModalOpen } = useArsa();

  const handleClose = () => {
    soundEffects.playTap(0.85);
    if (onClose) {
      onClose();
    }
    setIsCreateModalOpen(false);
  };

  const [createType, setCreateType] = useState<'artwork' | 'book'>('artwork');

  // Common Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ArtworkCategory>('Digital Art');
  const [calligraphySubcat, setCalligraphySubcat] = useState<CalligraphySubcategory>('Modern');
  const [moonPhase, setMoonPhase] = useState<MoonPhaseAesthetic | ''>('');
  const [tagsInput, setTagsInput] = useState('');
  const [titleError, setTitleError] = useState(false);

  // Artwork specific
  const [imageUrl, setImageUrl] = useState('');
  const [isFeedbackRequested, setIsFeedbackRequested] = useState(true);
  const [feedbackQuestion, setFeedbackQuestion] = useState('What can I improve in composition, color harmony, and stroke balance?');
  const [isForSale, setIsForSale] = useState(false);
  const [priceInCoins, setPriceInCoins] = useState<number>(30);
  const [commercialLicense, setCommercialLicense] = useState(true);

  // Book specific
  const [coverUrl, setCoverUrl] = useState('');
  const [pages, setPages] = useState<Omit<BookPage, 'id' | 'bookId'>[]>([
    {
      pageIndex: 0,
      imageUrl: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#070b1e"/><circle cx="400" cy="270" r="110" fill="#f7f3eb"/><circle cx="445" cy="252" r="96" fill="#070b1e"/><circle cx="400" cy="270" r="168" fill="none" stroke="#e2be68" stroke-width="2"/></svg>')}`,
      title: 'Plate 01',
      caption: 'Initial study plate'
    }
  ]);

  const presetImages = [
    `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#070b1e"/><circle cx="400" cy="270" r="120" fill="#f7f3eb"/><circle cx="448" cy="250" r="102" fill="#070b1e"/><ellipse cx="400" cy="280" rx="220" ry="70" fill="none" stroke="#e2be68" stroke-width="2" transform="rotate(-18 400 280)"/></svg>')}`,
    `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#0b1024"/><circle cx="400" cy="260" r="118" fill="none" stroke="#9fb4ff" stroke-width="3"/><circle cx="400" cy="260" r="96" fill="#f2d98d" opacity="0.88"/><polygon points="220,480 400,200 580,480" fill="none" stroke="#e8ecf5" stroke-width="2"/></svg>')}`,
    `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#170810"/><circle cx="380" cy="260" r="115" fill="#fdf2f5"/><circle cx="380" cy="260" r="150" fill="none" stroke="#f4a3b8" stroke-width="2" stroke-dasharray="8 8"/><path d="M120 440 Q400 260 680 440" fill="none" stroke="#f5cfa0" stroke-width="5"/></svg>')}`,
    `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#06130f"/><rect x="180" y="130" width="440" height="340" fill="none" stroke="#d8b765" stroke-width="2"/><circle cx="400" cy="270" r="92" fill="#eef6f1"/><circle cx="400" cy="270" r="136" fill="none" stroke="#6ee7b7" stroke-width="1.5"/></svg>')}`,
    `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#120d26"/><circle cx="400" cy="275" r="106" fill="#070b1e" stroke="#f2c96d" stroke-width="6"/><path d="M160 410 C320 180, 480 480, 640 240" fill="none" stroke="#f2c96d" stroke-width="6" stroke-linecap="round"/></svg>')}`
  ];

  const categoryChips = [
    { label: 'Drawings', emoji: '✏️', cat: 'Digital Art' as ArtworkCategory },
    { label: 'Story Writing', emoji: '📖', cat: 'Character Design' as ArtworkCategory },
    { label: 'Graphic Design', emoji: '💻', cat: 'Typography' as ArtworkCategory },
    { label: 'Animation', emoji: '🎬', cat: '3D Art' as ArtworkCategory },
    { label: 'Painting', emoji: '🎨', cat: 'Calligraphy' as ArtworkCategory },
    { label: 'Others', emoji: '🎁', cat: 'Digital Art' as ArtworkCategory }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'artwork' | 'cover' | number) => {
    const file = e.target.files?.[0];
    if (file) {
      soundEffects.playTap(1.2);
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (target === 'artwork') setImageUrl(result);
        else if (target === 'cover') setCoverUrl(result);
        else if (typeof target === 'number') {
          const updated = [...pages];
          updated[target].imageUrl = result;
          setPages(updated);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      soundEffects.playError();
      setTitleError(true);
      return;
    }
    setTitleError(false);

    soundEffects.playCelebration();

    const tags = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase().replace('#', ''))
      .filter(Boolean);

    if (createType === 'artwork') {
      const finalImage = imageUrl || presetImages[0];
      addPost({
        title: title.trim(),
        description: description.trim(),
        category,
        calligraphySubcategory: category === 'Calligraphy' ? calligraphySubcat : undefined,
        moonPhase: moonPhase || undefined,
        tags: tags.length > 0 ? tags : ['creativity', 'arsa', 'design'],
        imageUrl: finalImage,
        isFeedbackRequested,
        feedbackQuestion: isFeedbackRequested ? feedbackQuestion : undefined,
        isExpertReviewed: false,
        isForSale,
        priceInCoins: isForSale ? Math.max(5, priceInCoins || 30) : undefined,
        commercialLicense: isForSale ? commercialLicense : false,
        salesCount: 0
      });
    } else {
      const finalCover = coverUrl || presetImages[0];
      const bookPages: BookPage[] = pages.map((p, idx) => ({
        id: `bp_${Date.now()}_${idx}`,
        bookId: '',
        pageIndex: idx,
        imageUrl: p.imageUrl,
        title: p.title,
        caption: p.caption
      }));

      addBook({
        title: title.trim(),
        description: description.trim(),
        coverUrl: finalCover,
        category,
        tags: tags.length > 0 ? tags : ['artbook', 'collection'],
        pagesCount: bookPages.length,
        isPublished: true,
        pages: bookPages
      });
    }

    handleClose();
  };

  if (!isCreateModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#121728] border border-purple-200 dark:border-indigo-500/25 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-indigo-500/20 bg-slate-50/50 dark:bg-[#0B0F19]/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">Create Something ✨</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Turn your ideas into something amazing</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors tactile-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Create Type Switcher */}
        <div className="p-3 bg-slate-100/60 dark:bg-[#0B0F19]/50 border-b border-slate-100 dark:border-indigo-500/20 flex items-center gap-2 px-4">
          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              setCreateType('artwork');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all tactile-btn ${
              createType === 'artwork'
                ? 'arsa-rainbow-btn text-white shadow-xs font-black'
                : 'bg-white dark:bg-[#182038] text-slate-700 dark:text-slate-300 hover:text-purple-600'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Single Artwork / Post</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              setCreateType('book');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all tactile-btn ${
              createType === 'book'
                ? 'arsa-rainbow-btn text-white shadow-xs font-black'
                : 'bg-white dark:bg-[#182038] text-slate-700 dark:text-slate-300 hover:text-purple-600'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Art Book / Story Series</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Category Chips Selection */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-200">
              Select Creative Category *
            </label>
            <div className="flex flex-wrap gap-2">
              {categoryChips.map((chip, idx) => {
                const isSelected = category === chip.cat;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEffects.playTap(1.15);
                      setCategory(chip.cat);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all tactile-btn ${
                      isSelected
                        ? 'arsa-rainbow-btn text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-[#182038] text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    <span>{chip.emoji}</span>
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-200">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError && e.target.value.trim()) setTitleError(false);
              }}
              placeholder="e.g., Luminous Horizon & Golden Twilight"
              required
              className={`w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#182038] text-slate-800 dark:text-slate-100 rounded-xl border focus:outline-none ${
                titleError
                  ? 'border-rose-400 focus:border-rose-400'
                  : 'border-slate-200 dark:border-indigo-500/20 focus:border-purple-400'
              }`}
            />
            {titleError && (
              <p className="text-[11px] font-semibold text-rose-400">Please enter a title before publishing.</p>
            )}
          </div>

          {/* Image Upload Area */}
          <div className="space-y-2">
            <label className="font-bold text-slate-700 dark:text-slate-200">
              {createType === 'artwork' ? 'Artwork / Visual Asset *' : 'Cover Image *'}
            </label>

            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="w-full sm:w-44 h-32 bg-slate-50 dark:bg-[#182038] rounded-2xl border-2 border-dashed border-purple-200 dark:border-indigo-500/30 flex flex-col items-center justify-center relative overflow-hidden group">
                {(createType === 'artwork' ? imageUrl : coverUrl) ? (
                  <img
                    src={createType === 'artwork' ? imageUrl : coverUrl}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-3 text-slate-400">
                    <Upload className="w-6 h-6 mx-auto mb-1 text-purple-500" />
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">Click to Upload</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, createType === 'artwork' ? 'artwork' : 'cover')}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>

              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={createType === 'artwork' ? imageUrl : coverUrl}
                  onChange={(e) => createType === 'artwork' ? setImageUrl(e.target.value) : setCoverUrl(e.target.value)}
                  placeholder="Or paste an image URL (https://...)"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#182038] text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-indigo-500/20 focus:border-purple-400 focus:outline-none text-xs"
                />

                <p className="text-[10px] text-slate-400 font-medium">Or choose a preset preview:</p>
                <div className="flex gap-2">
                  {presetImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEffects.playTap(1.1);
                        createType === 'artwork' ? setImageUrl(img) : setCoverUrl(img);
                      }}
                      className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 dark:border-indigo-500/20 hover:border-purple-400 focus:border-purple-500 tactile-btn"
                    >
                      <img src={img} alt="preset" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Description / Story Text */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-200">
              Description / Story Text
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Tell the story behind this piece, materials or software used, and inspiration..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#182038] text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-indigo-500/20 focus:border-purple-400 focus:outline-none resize-none"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-200">Tags (comma separated)</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="sketch, calligraphy, watercolor, character, landscape"
              className="w-full px-3.5 py-2 bg-slate-50 dark:bg-[#182038] text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-indigo-500/20 focus:border-purple-400 focus:outline-none"
            />
          </div>

          {/* Optional Moon Phase Aesthetic Selector */}
          {createType === 'artwork' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="font-bold text-slate-700 dark:text-[#e8ecf5]">
                  Moon Phase Aesthetic (Optional)
                </label>
                <span className="text-[11px] text-[#7f8cae]">
                  {moonPhase ? 'Tagged manually' : 'Auto-matched if unset'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playTap(0.95);
                    setMoonPhase('');
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all tactile-btn whitespace-nowrap ${
                    moonPhase === ''
                      ? 'bg-[#9fb4ff]/18 border-[#9fb4ff]/55 text-[#e8ecf5]'
                      : 'bg-[#0b1020] border-[#e8ecf5]/14 text-[#b4bfd8] hover:text-[#e8ecf5]'
                  }`}
                >
                  <MoonPhaseDisc phase="all" size={15} />
                  <span>Auto</span>
                </button>

                {MOON_PHASE_OPTIONS.filter((opt) => opt.id !== 'all').map((opt) => {
                  const phaseId = opt.id as MoonPhaseAesthetic;
                  const isSelected = moonPhase === phaseId;
                  return (
                    <button
                      key={phaseId}
                      type="button"
                      onClick={() => {
                        soundEffects.playTap(1.1);
                        setMoonPhase(phaseId);
                      }}
                      title={opt.subtitle}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all tactile-btn whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#9fb4ff]/20 border-[#9fb4ff]/65 text-[#e8ecf5] shadow-[0_0_16px_-4px_rgba(159,180,255,0.45)]'
                          : 'bg-[#0b1020] border-[#e8ecf5]/14 text-[#b4bfd8] hover:text-[#e8ecf5]'
                      }`}
                    >
                      <MoonPhaseDisc phase={phaseId} size={15} />
                      <span>{opt.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Feedback Request Box */}
          <div className="p-3.5 rounded-2xl bg-purple-50/50 dark:bg-[#182038] border border-purple-200 dark:border-indigo-500/20 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-purple-600" />
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Request Peer Feedback?</span>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Reviewers earn +4 Arsa Coins per 10 critiques</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isFeedbackRequested}
                onChange={(e) => {
                  soundEffects.playTap(1.0);
                  setIsFeedbackRequested(e.target.checked);
                }}
                className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
              />
            </div>
            {isFeedbackRequested && (
              <input
                type="text"
                value={feedbackQuestion}
                onChange={(e) => setFeedbackQuestion(e.target.value)}
                placeholder="What specific aspect would you like advice on?"
                className="w-full px-3 py-1.5 bg-white dark:bg-[#121728] text-slate-800 dark:text-slate-100 rounded-xl border border-purple-200 dark:border-indigo-500/20 focus:outline-none"
              />
            )}
          </div>

          {/* Sell Artwork in Arsa Marketplace (Earn Coins) */}
          {createType === 'artwork' && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-400/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base animate-coin-sparkle">🪙</span>
                  <div>
                    <span className="font-extrabold text-slate-900 dark:text-white">List for Sale in Arsa Marketplace</span>
                    <p className="text-[10px] text-amber-700 dark:text-amber-300">Earn coins when collectors unlock your original creation</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isForSale}
                  onChange={(e) => {
                    soundEffects.playTap(1.0);
                    setIsForSale(e.target.checked);
                  }}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </div>

              {isForSale && (
                <div className="space-y-2.5 pt-1 border-t border-amber-400/20">
                  <div className="flex items-center justify-between gap-3">
                    <label className="font-bold text-slate-800 dark:text-slate-200">Price in Arsa Coins:</label>
                    <div className="flex items-center gap-1.5">
                      {[15, 30, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            soundEffects.playTap(1.2);
                            setPriceInCoins(preset);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all tactile-btn ${
                            priceInCoins === preset
                              ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                              : 'bg-white dark:bg-[#182038] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {preset} 🪙
                        </button>
                      ))}
                      <input
                        type="number"
                        min="5"
                        max="1000"
                        value={priceInCoins}
                        onChange={(e) => setPriceInCoins(Math.max(5, parseInt(e.target.value) || 5))}
                        className="w-16 px-2 py-1 bg-white dark:bg-[#182038] text-slate-800 dark:text-slate-100 rounded-lg border border-amber-300 dark:border-indigo-500/30 text-center font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                    <span>Include Commercial Usage License</span>
                    <input
                      type="checkbox"
                      checked={commercialLicense}
                      onChange={(e) => setCommercialLicense(e.target.checked)}
                      className="w-3.5 h-3.5 accent-amber-500 rounded"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tips for a Great Post */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#101526] border border-slate-200 dark:border-indigo-500/15 flex items-start gap-2.5 text-slate-500 dark:text-slate-400">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <span className="font-bold text-slate-700 dark:text-slate-300">Creator Tip:</span> High-contrast images and detailed descriptions receive 3x more comments and critiques from the ARSA community!
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 arsa-rainbow-btn text-white font-black text-sm rounded-2xl shadow-md transition-all active:scale-95 tactile-btn"
            >
              Publish {createType === 'artwork' ? 'Creation' : 'Art Book'} ✨
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

