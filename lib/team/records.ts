import type { UploadedContent } from '@prisma/client';
import { subjects, type SubjectId } from '@/lib/content/subjects';
import { DIFFICULTY_FROM_DB, type UploadDetails } from './entry';
import { extensionOf } from './checks';
import type { TeamMember } from './members';

/** What the upload page shows about one upload. */
export interface UploadSummary {
  id: string;
  slug: string;
  title: string;
  subject: string;
  kind: 'game' | 'activity';
  grades: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  warnings: string[];
  pictureUrl: string | null;
  uploadedBy: string;
  createdAt: string;
  publishPrUrl: string | null;
}

export function toSummary(
  record: UploadedContent & {
    uploader?: { name: string | null; email: string } | null;
  }
): UploadSummary {
  return {
    id: record.id,
    slug: record.contentId,
    title: record.title,
    subject: record.subject,
    kind: record.type === 'LESSON' ? 'activity' : 'game',
    grades: record.gradeLevel[0] ?? '',
    status: record.publishStatus,
    warnings: record.checkWarnings,
    pictureUrl: record.thumbnailUrl,
    uploadedBy: record.uploader?.name || record.uploader?.email || '',
    createdAt: record.createdAt.toISOString(),
    publishPrUrl: record.publishPrUrl,
  };
}

/** The form details back out of a stored upload, for publishing. */
export function detailsOf(record: UploadedContent): UploadDetails {
  return {
    title: record.title,
    subject: record.subject as SubjectId,
    kind: record.type === 'LESSON' ? 'activity' : 'game',
    grades: record.gradeLevel[0] ?? '',
    difficulty: DIFFICULTY_FROM_DB[record.difficulty] ?? 'medium',
    description: record.description,
    skills: record.skills,
    estimatedTime: record.estimatedTime,
  };
}

/** The card picture's extension, from its stored address. */
export function pictureExtOf(record: UploadedContent): string {
  const url = record.thumbnailUrl ?? '';
  const ext = extensionOf(url.split('?')[0]);
  return ext === 'jpeg' ? 'jpg' : ext || 'jpg';
}

/** May this team member see (and play) this upload? */
export function maySee(member: TeamMember, record: UploadedContent): boolean {
  return member.role === 'ADMIN' || record.uploadedBy === member.id;
}

export const SUBJECT_IDS = subjects.map((subject) => subject.id) as SubjectId[];
