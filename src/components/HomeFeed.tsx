import React from 'react';
import { Post } from '../types';
import { AdaptiveHomeFeed } from '../features/feed/AdaptiveHomeFeed';

interface HomeFeedProps {
  onOpenPostDetail: (post: Post) => void;
}

export const HomeFeed: React.FC<HomeFeedProps> = ({ onOpenPostDetail }) => {
  return <AdaptiveHomeFeed onOpenPostDetail={onOpenPostDetail} />;
};
