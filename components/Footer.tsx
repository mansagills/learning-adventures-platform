import Link from 'next/link';
import Container from './Container';
import { subjects, type SubjectId } from '@/lib/content/subjects';
import { siteConfig } from '@/lib/siteConfig';
import BrandLogo from '@/components/icons/BrandLogo';

function footerColumns(liveSubjectIds: SubjectId[]) {
  return [
    {
      title: 'Play',
      links: [
        { href: '/games', label: 'All games' },
        ...subjects
          .filter((subject) => liveSubjectIds.includes(subject.id))
          .map((subject) => ({
            href: `/subjects/${subject.id}`,
            label: subject.name,
          })),
      ],
    },
    {
      title: 'About',
      links: [
        { href: '/about', label: 'About us' },
        { href: '/rift-crew', label: 'Meet the Rift Crew' },
        { href: '/teachers', label: 'For teachers' },
        { href: '/blog', label: 'Blog' },
        { href: '/newsletter', label: 'Newsletter' },
        { href: '/privacy', label: 'Privacy' },
        { href: '/terms', label: 'Terms' },
      ],
    },
  ];
}

export default function Footer({
  liveSubjectIds,
}: {
  /** Subjects that have games right now; the others stay out of the footer */
  liveSubjectIds: SubjectId[];
}) {
  const columns = footerColumns(liveSubjectIds);
  const { contactEmail } = siteConfig.links;

  return (
    <footer className="bg-ink-900 text-white">
      <Container>
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="mb-4 flex items-center gap-3 font-display text-xl font-bold"
            >
              <BrandLogo size={64} />
              <span>Learning Adventures</span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-300">
              Free learning games for kids in grades K–5 and up.
            </p>
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="mt-4 inline-block text-sm text-gray-300 underline-offset-2 hover:text-white hover:underline"
              >
                {contactEmail}
              </a>
            )}
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="mb-4 text-lg font-semibold">{column.title}</h2>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-300 transition-colors duration-250 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-t border-gray-700 py-6 text-sm text-gray-400">
          © {new Date().getFullYear()} Learning Adventures. All rights
          reserved.
        </div>
      </Container>
    </footer>
  );
}
