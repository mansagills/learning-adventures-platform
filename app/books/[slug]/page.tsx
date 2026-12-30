import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Container from '@/components/Container';
import BookCard from '@/components/books/BookCard';
import BookCover from '@/components/books/BookCover';
import GetEbookButton from '@/components/books/GetEbookButton';
import SamplePageViewer from '@/components/books/SamplePageViewer';
import ReadSampleButton from '@/components/books/ReadSampleButton';
import PlayableGameCard from '@/components/play/PlayableGameCard';
import { cn } from '@/lib/utils';
import { books, getBook, BOOKS_LIVE } from '@/lib/content/books';
import { getGame, type PlayableGame } from '@/lib/content/games';
import { getSubject } from '@/lib/content/subjects';
import { generateMetadata as seoMetadata } from '@/lib/seo';
import SiteIcon from '@/components/icons/SiteIcon';
import UiIcon from '@/components/icons/UiIcon';
import { getSampleEdition } from '@/lib/books/editions';
import { getFullEdition } from '@/lib/books/fullEdition';
import { booksAreOpen, readerIsOpen } from '@/lib/books/access';

interface BookPageProps {
  params: { slug: string };
}

// One page per book; any other slug is a 404. While the Books section is
// hidden (BOOKS_LIVE off), these pages are a preview and are made per
// request, so only browsers with preview access see them (lib/books/access).
export const dynamicParams = false;

export function generateStaticParams() {
  return books.map((book) => ({ slug: book.slug }));
}

export function generateMetadata({ params }: BookPageProps) {
  const book = getBook(params.slug);
  if (!book) return {};
  return {
    ...seoMetadata({
      title: `${book.title} | Interactive Ebook | Learning Adventures`,
      description: `${book.hook} A ${book.series} interactive ebook for ${book.ageRange.toLowerCase()}. Read a free sample.`,
      path: `/books/${book.slug}`,
    }),
    ...(BOOKS_LIVE ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function BookPage({ params }: BookPageProps) {
  const book = getBook(params.slug);
  if (!book) notFound();
  if (!(await booksAreOpen())) notFound();

  // Books with a reader edition open it; older books keep the picture
  // preview below.
  // In the local full-book preview the whole book opens instead.
  const edition =
    (await getFullEdition(book.slug)) ?? getSampleEdition(book.slug);
  const canRead = Boolean(edition) && (await readerIsOpen());

  const subject = getSubject(book.subject);
  const companionGames = book.companionGameSlugs
    .map(getGame)
    .filter((game): game is PlayableGame => Boolean(game));
  const otherBooks = books.filter((other) => other.slug !== book.slug);

  return (
    <div className="pb-20">
      <section
        className={cn('border-b-2 border-pg-border', subject?.theme.soft)}
      >
        <Container className="py-8 md:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-sm font-semibold text-ink-600"
          >
            <Link href="/books" className="hover:text-brand-600">
              Books
            </Link>
            <UiIcon name="chevron-right" size={14} />
            <span className="truncate text-ink-800" aria-current="page">
              {book.title}
            </span>
          </nav>

          <div className="mt-6 grid items-center gap-10 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr]">
            <BookCover
              book={book}
              sizes="300px"
              className="mx-auto w-56 -rotate-2 shadow-pop md:w-full"
            />
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-ink-600">
                {book.series}
              </p>
              <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight text-ink-900 md:text-5xl">
                {book.title}
              </h1>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full border-2 border-pg-border bg-pg-yellow px-3 py-1 text-ink-900">
                  {book.status === 'available'
                    ? 'Interactive ebook'
                    : 'Coming soon'}
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-ink-700 ring-1 ring-ink-200">
                  {book.ageRange}
                </span>
                {subject && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full bg-white py-1 pl-1.5 pr-3',
                      subject.theme.text
                    )}
                  >
                    <SiteIcon name={subject.icon} size={18} /> {subject.name}
                  </span>
                )}
              </div>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-700">
                {book.synopsis}
              </p>
              <p className="mt-4 text-sm text-ink-600">
                <span className="font-bold text-ink-800">Characters: </span>
                {book.characters.join(', ')}
              </p>
              <div className="mt-6 flex flex-wrap items-start gap-4">
                {canRead && edition && (
                  <ReadSampleButton
                    slug={book.slug}
                    mode={edition.mode}
                    pageIds={edition.pages.map((page) => page.id)}
                  />
                )}
                <GetEbookButton book={book} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="pt-12">
        <section aria-labelledby="free-sample" className="mx-auto max-w-4xl">
          <h2
            id="free-sample"
            className="font-display text-2xl font-bold text-ink-900 md:text-3xl"
          >
            {canRead && edition?.mode === 'full'
              ? 'Read the book'
              : 'Read a free sample'}
          </h2>
          {canRead && edition ? (
            <ReaderSampleCard
              slug={book.slug}
              mode={edition.mode}
              title={book.title}
              pageIds={edition.pages.map((page) => page.id)}
              picture={
                edition.pages[0].kind === 'cover'
                  ? edition.pages[0].picture
                  : undefined
              }
            />
          ) : (
            <>
              <p className="mb-6 mt-1 text-ink-600">
                Flip through the first pages. Swipe, tap the arrows, or use your
                keyboard&apos;s arrow keys.
              </p>
              <SamplePageViewer title={book.title} pages={book.samplePages} />
            </>
          )}
        </section>

        {companionGames.length > 0 && (
          <section className="mt-16" aria-labelledby="companion-games">
            <h2
              id="companion-games"
              className="font-display text-2xl font-bold text-ink-900 md:text-3xl"
            >
              Play the games from this story
            </h2>
            <p className="mt-1 text-ink-600">
              Free to play, no sign-up needed.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {companionGames.map((game) => (
                <PlayableGameCard key={game.slug} game={game} />
              ))}
            </div>
          </section>
        )}

        {otherBooks.length > 0 && (
          <section className="mt-16" aria-labelledby="more-books">
            <h2
              id="more-books"
              className="font-display text-2xl font-bold text-ink-900 md:text-3xl"
            >
              More interactive ebooks
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {otherBooks.map((other) => (
                <BookCard key={other.slug} book={other} layout="horizontal" />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}

/** The free sample section for a book that opens in the reader. */
function ReaderSampleCard({
  slug,
  mode,
  title,
  pageIds,
  picture,
}: {
  slug: string;
  mode: 'sample' | 'full';
  title: string;
  pageIds: string[];
  picture?: { src: string; alt: string; width: number; height: number };
}) {
  return (
    <div className="mt-6 grid items-center gap-6 overflow-hidden rounded-3xl border-2 border-pg-border bg-[#FBF6EC] p-5 shadow-pop md:grid-cols-[1.4fr_1fr] md:p-6">
      {picture && (
        <Image
          src={picture.src}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          unoptimized
          className="aspect-video w-full rounded-2xl border-2 border-pg-border object-cover"
        />
      )}
      <div>
        <p className="text-lg text-ink-700">
          {mode === 'full'
            ? `Open all of ${title}`
            : `Open the first pages of ${title}`}{' '}
          right here. Turn the pages, find clues in the pictures, and come back
          later to carry on where you stopped.
        </p>
        <ReadSampleButton
          slug={slug}
          mode={mode}
          pageIds={pageIds}
          className="mt-5"
        />
      </div>
    </div>
  );
}
