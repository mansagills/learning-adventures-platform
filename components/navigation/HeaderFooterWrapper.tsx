'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import type { SubjectId } from '@/lib/content/subjects';

interface Props {
  /** Subjects that have games right now (from lib/content/games.ts) */
  liveSubjectIds: SubjectId[];
}

// Routes that render full screen, without the site header and footer
const CHROMELESS_ROUTES = ['/login', '/demo/play', '/dev/campus-sandbox'];
// The book reader (/books/<slug>/read) is full screen too.
const CHROMELESS_PATTERNS = [/^\/books\/[^/]+\/read\/?$/];

function isChromelessPath(pathname: string): boolean {
  return (
    CHROMELESS_ROUTES.some((route) => pathname === route) ||
    CHROMELESS_PATTERNS.some((pattern) => pattern.test(pathname))
  );
}

export default function HeaderFooterWrapper({ liveSubjectIds }: Props) {
  const pathname = usePathname();
  const isChromeless = isChromelessPath(pathname);

  if (isChromeless) return null;

  return (
    <>
      <Header liveSubjectIds={liveSubjectIds} />
    </>
  );
}

export function FooterWrapper({ liveSubjectIds }: Props) {
  const pathname = usePathname();
  const isChromeless = isChromelessPath(pathname);

  if (isChromeless) return null;

  return <Footer liveSubjectIds={liveSubjectIds} />;
}
