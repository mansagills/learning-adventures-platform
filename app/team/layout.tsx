import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Team uploads',
  robots: { index: false, follow: false },
};

/** The private team area. Nothing on the public site links here. */
export default function TeamLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-[70vh] bg-gray-50 py-10">{children}</div>;
}
