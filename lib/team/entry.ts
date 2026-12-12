import type { PlayableGame } from '@/lib/content/games';
import type { SubjectId } from '@/lib/content/subjects';

/** What the upload form collects about a game. */
export interface UploadDetails {
  title: string;
  subject: SubjectId;
  kind: 'game' | 'activity';
  grades: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  skills: string[];
  estimatedTime: string;
}

export const DIFFICULTY_TO_DB = {
  easy: 'BEGINNER',
  medium: 'INTERMEDIATE',
  hard: 'ADVANCED',
} as const;

export const DIFFICULTY_FROM_DB: Record<string, UploadDetails['difficulty']> = {
  BEGINNER: 'easy',
  INTERMEDIATE: 'medium',
  ADVANCED: 'hard',
};

/** Where a published upload's files go in the repo, under public/. */
export function publishedPaths(slug: string, pictureExt: string) {
  return {
    htmlPath: `/games/uploads/${slug}.html`,
    thumbnail: `/games/thumbnails/${slug}.${pictureExt}`,
  };
}

/**
 * The entry the Publish button adds to lib/content/uploaded-games.json. The
 * site marks every entry there as `sandboxed`, so it isn't stored here.
 */
export function buildGameEntry(
  slug: string,
  details: UploadDetails,
  pictureExt: string
): PlayableGame {
  return {
    slug,
    title: details.title,
    subject: details.subject,
    kind: details.kind,
    grades: details.grades,
    difficulty: details.difficulty,
    description: details.description,
    skills: details.skills,
    estimatedTime: details.estimatedTime,
    ...publishedPaths(slug, pictureExt),
  };
}
