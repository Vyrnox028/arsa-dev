import { Post, SavedSearchRule } from '../types';
import { matchesMoonPhase } from './moonPhaseFilter';

export function matchesSavedSearch(post: Post, rule: SavedSearchRule): boolean {
  if (!rule.alertsEnabled) return false;

  if (rule.category && rule.category !== 'All' && post.category !== rule.category) {
    return false;
  }

  if (rule.moonPhase && rule.moonPhase !== 'all' && !matchesMoonPhase(post, rule.moonPhase)) {
    return false;
  }

  if (typeof rule.maxCoins === 'number' && rule.maxCoins > 0) {
    if (!post.isForSale || (post.priceInCoins ?? 0) > rule.maxCoins) {
      return false;
    }
  }

  if (rule.query && rule.query.trim()) {
    const q = rule.query.trim().toLowerCase();
    const haystack = [
      post.title,
      post.description,
      post.authorUsername,
      post.authorDisplayName,
      post.category,
      ...(post.tags || [])
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(q)) {
      return false;
    }
  }

  return true;
}
