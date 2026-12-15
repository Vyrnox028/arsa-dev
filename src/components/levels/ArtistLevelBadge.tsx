import React from 'react';
import { motion } from 'motion/react';
import { ARTIST_LEVELS, getArtistLevelInfo } from '../../data/mockData';

interface ArtistLevelBadgeProps {
  levelNumber?: number;
  xp?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showTitle?: boolean;
  showIcon?: boolean;
  className?: string;
  onClick?: () => void;
}

export const ArtistLevelBadge: React.FC<ArtistLevelBadgeProps> = ({
  levelNumber,
  xp,
  size = 'md',
  showTitle = true,
  showIcon = true,
  className = '',
  onClick
}) => {
  let level = ARTIST_LEVELS[0];
  if (typeof xp === 'number') {
    level = getArtistLevelInfo(xp).currentLevel;
  } else if (typeof levelNumber === 'number') {
    level = ARTIST_LEVELS.find(l => l.level === levelNumber) || ARTIST_LEVELS[0];
  }

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px] gap-1',
    sm: 'px-2 py-0.5 text-xs gap-1.5',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm gap-2'
  };

  if (onClick) {
    return (
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={`tactile-btn inline-flex items-center font-medium rounded-full border shadow-sm transition-all duration-200 cursor-pointer hover:shadow-md ${
          level.badgeColor
        } ${sizeClasses[size]} ${className}`}
        title={`Level ${level.level}: ${level.title} (${level.minXp} - ${level.maxXp} XP)`}
      >
        {showIcon && <span>{level.icon}</span>}
        <span className="font-semibold tracking-wide">Lv.{level.level}</span>
        {showTitle && <span className="font-normal opacity-90 truncate max-w-[120px]">{level.title}</span>}
      </motion.button>
    );
  }

  return (
    <div
      className={`inline-flex items-center font-medium rounded-full border shadow-sm transition-all duration-200 select-none ${
        level.badgeColor
      } ${sizeClasses[size]} ${className}`}
      title={`Level ${level.level}: ${level.title} (${level.minXp} - ${level.maxXp} XP)`}
    >
      {showIcon && <span>{level.icon}</span>}
      <span className="font-semibold tracking-wide">Lv.{level.level}</span>
      {showTitle && <span className="font-normal opacity-90 truncate max-w-[120px]">{level.title}</span>}
    </div>
  );
};
