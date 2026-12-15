import test from 'node:test';
import assert from 'node:assert/strict';
import type { Post } from '../src/types.ts';
import {
  resolvePostMoonPhase,
  matchesMoonPhase,
  countPostsByMoonPhase
} from '../src/utils/moonPhaseFilter.ts';

function makePost(overrides: Partial<Post>): Post {
  return {
    id: 'p_1',
    authorId: 'u_1',
    authorUsername: 'artist',
    authorDisplayName: 'Artist',
    authorAvatar: '',
    title: 'Untitled',
    description: '',
    category: 'Digital Art',
    tags: [],
    imageUrl: '',
    likesCount: 0,
    commentsCount: 0,
    savesCount: 0,
    isFeedbackRequested: false,
    isExpertReviewed: false,
    createdAt: '2026-12-09T00:00:00Z',
    ...overrides
  };
}

test('explicit post.moonPhase overrides keyword inference', () => {
  const post = makePost({
    title: 'Sunset Serenity',
    tags: ['sunset', 'clouds'],
    moonPhase: 'eclipse'
  });

  assert.equal(resolvePostMoonPhase(post), 'eclipse');
  assert.equal(matchesMoonPhase(post, 'eclipse'), true);
  assert.equal(matchesMoonPhase(post, 'full'), false);
  assert.equal(matchesMoonPhase(post, 'all'), true);
});

test('untagged posts resolve deterministically via keywords and category fallback', () => {
  const calligraphyPost = makePost({
    title: 'Silver Ink Study',
    category: 'Calligraphy',
    tags: ['ink', 'naskh']
  });
  const kineticPost = makePost({
    title: 'Kinetic Neon Loop',
    category: 'Animation',
    tags: ['scifi', 'futuristic']
  });
  const horizonPost = makePost({
    title: 'Golden Horizon Dreamscape',
    category: 'Painting',
    tags: ['landscape', 'clouds']
  });
  const minimalPost = makePost({
    title: 'Quiet Obsidian Silhouette',
    category: 'Drawing',
    tags: ['minimal', 'graphite']
  });

  assert.equal(resolvePostMoonPhase(calligraphyPost), 'crescent');
  assert.equal(resolvePostMoonPhase(kineticPost), 'eclipse');
  assert.equal(resolvePostMoonPhase(horizonPost), 'full');
  assert.equal(resolvePostMoonPhase(minimalPost), 'new');
});

test('countPostsByMoonPhase aggregates accurate counts across all four phases', () => {
  const sample: Post[] = [
    makePost({ id: '1', moonPhase: 'new' }),
    makePost({ id: '2', moonPhase: 'crescent' }),
    makePost({ id: '3', moonPhase: 'full' }),
    makePost({ id: '4', moonPhase: 'eclipse' }),
    makePost({ id: '5', title: 'Minimal Noir Study', tags: ['noir', 'obsidian'] })
  ];

  const counts = countPostsByMoonPhase(sample);
  assert.equal(counts.all, 5);
  assert.equal(counts.new, 2);
  assert.equal(counts.crescent, 1);
  assert.equal(counts.full, 1);
  assert.equal(counts.eclipse, 1);
});
