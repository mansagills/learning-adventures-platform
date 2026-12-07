import Link from 'next/link';
import ContentPage from '@/components/ContentPage';
import { games, getGamesBySubject } from '@/lib/content/games';
import { subjects } from '@/lib/content/subjects';
import { siteConfig } from '@/lib/siteConfig';
import { generateMetadata as seoMetadata } from '@/lib/seo';

export const metadata = seoMetadata({
  title: 'For Teachers | Learning Adventures',
  description:
    'Free math, science and history games for the classroom. No accounts, no ads and no chat. Share a link and students start playing.',
  path: '/teachers',
});

/**
 * A page for teachers: how to use the games in class and every game listed by
 * subject with its grades and time. The game lists are built from
 * lib/content/games.ts, so new games show up here on their own.
 */
export default function TeachersPage() {
  const { contactEmail } = siteConfig.links;
  // Only subjects that have games right now
  const subjectsWithGames = subjects
    .map((subject) => ({ subject, list: getGamesBySubject(subject.id) }))
    .filter(({ list }) => list.length > 0);

  return (
    <ContentPage
      eyebrow="For teachers"
      title="Free games for your classroom"
      intro={
        <p>
          {games.length} free games for math, science and history. Most are for
          grades K–5, and a few go up to grade 7. Students don&apos;t need an
          account, an email or a password. Share a link and they start playing.
        </p>
      }
    >
      <h2>Why it works in class</h2>
      <ul>
        <li>
          <strong>Nothing to set up.</strong> No accounts, no class codes and
          nothing to install. Games run in the web browser on Chromebooks,
          laptops and tablets.
        </li>
        <li>
          <strong>Safe for kids.</strong> No ads, no chat and no strangers. We
          don&apos;t collect students&apos; personal information (see our{' '}
          <Link href="/privacy">privacy policy</Link>).
        </li>
        <li>
          <strong>Real skills.</strong> Each game teaches one area, like
          fractions, the water cycle or fossils, with questions built into how
          you play.
        </li>
        <li>
          <strong>Fits a lesson.</strong> Each game lists its grades and how
          long it takes, below and on its own page.
        </li>
      </ul>

      <h2>How to use it with students</h2>
      <ul>
        <li>
          <strong>Share one game.</strong> Open the game and copy the address
          from your browser. Post it in your class page or learning platform,
          and students go straight to that game.
        </li>
        <li>
          <strong>Play it together.</strong> Show a game on the board with the
          Full screen button and let the class call out the answers.
        </li>
        <li>
          <strong>Use it as a station or early finisher activity.</strong> Many
          games save progress in the browser, so a student can pick up where
          they left off on the same device.
        </li>
      </ul>

      <h2>Games by subject</h2>
      {subjectsWithGames.map(({ subject, list }) => (
        <div key={subject.id}>
          <h3 className="mt-6 font-display text-xl font-bold text-ink-900">
            <Link href={`/subjects/${subject.id}`}>{subject.name}</Link>
          </h3>
          <ul className="mt-2">
            {list.map((game) => (
              <li key={game.slug}>
                <Link href={`/games/${game.slug}`}>{game.title}</Link>: grades{' '}
                {game.grades}, {game.estimatedTime}.
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Tell us what you need</h2>
      <p>
        {contactEmail ? (
          <>
            Have an idea for a game, or a topic your class needs? Email{' '}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. We read every
            message.
          </>
        ) : (
          'Contact details will be added here.'
        )}
      </p>
    </ContentPage>
  );
}
