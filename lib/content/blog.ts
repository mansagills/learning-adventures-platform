/**
 * Blog posts for parents and kids.
 *
 * Each post has an entry here (title, date, summary) and its text in
 * `content/blog/<slug>.md`, written in Markdown so it can be edited without
 * touching code. Pages, the sitemap and the content test are built from this
 * list.
 *
 * To add a post: add an entry below, create `content/blog/<slug>.md`, and run
 * `npm test`. Posts with `status: 'draft'` stay off the site until they are
 * switched to `'published'`.
 */

import type { IconName } from '@/components/icons/art';

export interface BlogPost {
  /** Used in the URL: /blog/<slug> */
  slug: string;
  title: string;
  /** One or two sentences for the post card and search results */
  excerpt: string;
  /** Publish date as YYYY-MM-DD */
  publishedAt: string;
  author: string;
  /** Sticker shown on the post card and at the top of the post */
  icon: IconName;
  status: 'published' | 'draft';
}

export const posts: BlogPost[] = [
  {
    slug: 'meet-learning-adventures',
    title: 'Meet Learning Adventures: Games, Stories and Smarter Screen Time',
    excerpt:
      "Learning Adventures makes free, story-driven math, science and history games for kids. Here's who we are, who we build for, and what this blog will cover.",
    publishedAt: '2026-12-02',
    author: 'The Learning Adventures Team',
    icon: 'high-five',
    status: 'published',
  },
  {
    slug: 'free-multiplication-games',
    title: 'Free Multiplication Games That Make Times Tables Click',
    excerpt:
      'Free multiplication games for grades 3-5, plus simple ways to practice the tricky 6s, 7s, 8s and 9s facts. Play in the browser with no sign-up.',
    publishedAt: '2026-12-10',
    author: 'The Learning Adventures Team',
    icon: 'math',
    status: 'published',
  },
];

/** Posts visitors can see, newest first. */
export const publishedPosts: BlogPost[] = posts
  .filter((post) => post.status === 'published')
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export function getPost(slug: string): BlogPost | undefined {
  return publishedPosts.find((post) => post.slug === slug);
}

/** "September 27, 2026". Read as UTC so the day never shifts by time zone. */
export function formatPostDate(publishedAt: string): string {
  return new Date(`${publishedAt}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
