-- The tables the team upload area needs, applied to the Learning Adventures
-- Supabase project on 2026-12-12. Generated from prisma/schema.prisma with
-- `prisma migrate diff`. The other account-platform tables are added later
-- with `npm run db:push` when accounts come back.
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'TEACHER', 'PARENT', 'STUDENT', 'UPLOADER');
CREATE TYPE "SubscriptionTier" AS ENUM ('FREE', 'PREMIUM');
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
CREATE TYPE "ContentType" AS ENUM ('GAME', 'LESSON', 'VIDEO', 'QUIZ', 'PROJECT');
CREATE TYPE "StorageType" AS ENUM ('LOCAL', 'BLOB', 'EXTERNAL');
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "supabaseId" TEXT,
  "name" TEXT,
  "email" TEXT NOT NULL,
  "image" TEXT,
  "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
  "gradeLevel" TEXT,
  "subjects" TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "hasCompletedOnboarding" BOOLEAN NOT NULL DEFAULT false,
  "isVerifiedAdult" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Course" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "gradeLevel" TEXT[],
  "difficulty" "Difficulty" NOT NULL DEFAULT 'BEGINNER',
  "isPremium" BOOLEAN NOT NULL DEFAULT false,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "thumbnailUrl" TEXT,
  "estimatedMinutes" INTEGER NOT NULL,
  "totalXP" INTEGER NOT NULL DEFAULT 0,
  "prerequisiteCourseIds" TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UploadedContent" (
  "id" TEXT NOT NULL,
  "contentId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "type" "ContentType" NOT NULL,
  "subject" TEXT NOT NULL,
  "gradeLevel" TEXT[],
  "difficulty" "Difficulty" NOT NULL,
  "skills" TEXT[],
  "estimatedTime" TEXT NOT NULL,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "storageType" "StorageType" NOT NULL,
  "filePath" TEXT NOT NULL,
  "fileSize" INTEGER NOT NULL,
  "mimeType" TEXT NOT NULL,
  "thumbnailUrl" TEXT,
  "checkWarnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "publishPrUrl" TEXT,
  "subscriptionTier" "SubscriptionTier" NOT NULL DEFAULT 'FREE',
  "isPremium" BOOLEAN NOT NULL DEFAULT false,
  "publishStatus" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
  "publishedAt" TIMESTAMP(3),
  "publishedBy" TEXT,
  "uploadedBy" TEXT NOT NULL,
  "courseId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "UploadedContent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_supabaseId_key" ON "User"("supabaseId");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Course_slug_key" ON "Course"("slug");
CREATE INDEX "Course_subject_isPremium_isPublished_idx" ON "Course"("subject", "isPremium", "isPublished");
CREATE UNIQUE INDEX "UploadedContent_contentId_key" ON "UploadedContent"("contentId");
CREATE INDEX "UploadedContent_publishStatus_type_subject_idx" ON "UploadedContent"("publishStatus", "type", "subject");
CREATE INDEX "UploadedContent_contentId_idx" ON "UploadedContent"("contentId");

ALTER TABLE "UploadedContent" ADD CONSTRAINT "UploadedContent_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "UploadedContent" ADD CONSTRAINT "UploadedContent_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Lock these tables from Supabase's public API. The site reaches them only
-- through Prisma's server-side connection, which row level security doesn't
-- limit, so nothing needs the browser key.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Course" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UploadedContent" ENABLE ROW LEVEL SECURITY;
