import Link from 'next/link';
import Container from '@/components/Container';
import CrewCard from '@/components/rift-crew/CrewCard';
import SiteIcon, { type IconName } from '@/components/icons/SiteIcon';
import UiIcon from '@/components/icons/UiIcon';
import { BOOKS_LIVE } from '@/lib/content/books';
import { getGame } from '@/lib/content/games';
import { crewMentors, crewStudents } from '@/lib/content/riftCrew';
import { generateMetadata as seoMetadata } from '@/lib/seo';

export const metadata = seoMetadata({
  title: 'Meet the Rift Crew | Learning Adventures',
  description:
    'The story behind our games: what rifts are, how Professor Moon brought the Rift Crew together, and why every game is a rift. Meet all six students and the Spark Bots.',
  path: '/rift-crew',
});

/**
 * The story page: a short intro to rifts and the Rift Crew, and the "Meet the
 * Crew" cards. The story follows the lore in docs/lore/ (the-rift-gate.md and
 * factions/the-rift-crew.md); the cards come from lib/content/riftCrew.ts.
 */

const button =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 border-pg-border bg-pg-violet px-7 py-3.5 text-lg font-bold text-white shadow-pop transition-all duration-200 ease-bounce hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40';

// Games named in "Every game is a rift", linked when they are on the site
const exampleRifts = [
  { slug: 'pizza-fraction-frenzy', text: 'a feast in ancient Rome' },
  { slug: 'ocean-depth-diver', text: 'the bottom of the ocean' },
  { slug: 'rock-cycle-racing', text: 'a race through a volcano' },
  { slug: 'body-system-heroes', text: 'a tiny ship inside the human body' },
];

function StoryHeading({
  id,
  icon,
  children,
}: {
  id: string;
  icon: IconName;
  children: string;
}) {
  return (
    <h2
      id={id}
      className="flex items-center gap-3 font-display text-2xl font-bold text-ink-900 md:text-3xl"
    >
      <SiteIcon name={icon} size={40} />
      {children}
    </h2>
  );
}

const finders = [
  [
    'Imani',
    'spotted the shimmer, because she notices what everyone else walks past.',
  ],
  ['Kenji', 'heard it humming before anyone saw it.'],
  ['Leo', 'sat right down and drew it.'],
  ['Priya', 'wanted to test it (carefully).'],
  ['Ayasha', 'marked the spot on her map so they could find it again.'],
  [
    'Tobi',
    'asked the question nobody else had asked yet: “But why is it here?”',
  ],
];

export default function RiftCrewPage() {
  return (
    <div className="pb-20">
      <section className="border-b-2 border-pg-border bg-sunshine-50">
        <Container size="sm" className="py-12 text-center md:py-16">
          <p className="font-bold uppercase tracking-wider text-sunshine-700">
            The story
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-ink-900 md:text-5xl">
            Meet the Rift Crew
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-700">
            Six friends, one professor, three robots and a crack of golden light
            that can take you anywhere.
          </p>
        </Container>
      </section>

      <Container size="sm" className="pt-12">
        <article className="space-y-12 text-lg leading-relaxed text-ink-700 [&_p+p]:mt-4">
          <section aria-labelledby="what-is-a-rift">
            <StoryHeading id="what-is-a-rift" icon="sparkle">
              What is a rift?
            </StoryHeading>
            <div className="mt-4">
              <p>
                A rift is a thin crack of golden light that hangs in the air,
                like a crack in a window. Tiny sparks drift off its edges. Look
                through it and you might see another time, like a Missouri farm
                more than 150 years ago, or another world entirely. Sometimes
                you can even smell what&apos;s on the other side.
              </p>
            </div>
          </section>

          <section aria-labelledby="why-rifts-open">
            <StoryHeading id="why-rifts-open" icon="magnifier">
              Why do rifts open?
            </StoryHeading>
            <div className="mt-4">
              <p>
                Rifts don&apos;t open by accident. A rift opens when the Academy
                needs a lesson it doesn&apos;t have yet. When every bean plant
                in the school greenhouse started drooping and nobody knew why, a
                rift opened right by the potting bench. On the other side was a
                boy named George Washington Carver, who knew exactly what plants
                need.
              </p>
              <p>
                A rift stays open until someone steps through, learns the lesson
                and brings it home. Then it closes. As Professor Moon likes to
                say, &ldquo;A rift is a question. Go and find the answer.&rdquo;
              </p>
            </div>
          </section>

          <section aria-labelledby="how-the-crew-began">
            <StoryHeading id="how-the-crew-began" icon="campus">
              How the Rift Crew came together
            </StoryHeading>
            <div className="mt-4">
              <p>
                For years, Professor Grace Moon watched for rifts from her
                workshop at the top of the Academy&apos;s clock tower. Her
                robots, the Spark Bots, helped her keep watch, and she built a
                brass machine called the Rift Gate to carry travelers through a
                rift and back. But a rift needs more than a machine. It needs
                people who are curious enough to go.
              </p>
              <p>
                Then one afternoon, a rift opened in the middle of campus. Six
                students found it first, each in their own way.
              </p>
              <ul className="mt-4 space-y-2">
                {finders.map(([name, text]) => (
                  <li key={name} className="flex gap-3">
                    <SiteIcon name="sparkle" size={22} className="mt-1.5" />
                    <span>
                      <strong className="text-ink-900">{name}</strong> {text}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4">
                S.P.A.R.K., the professor&apos;s oldest robot, rolled up behind
                them and beeped. &ldquo;Logged. Probably nothing.&rdquo; It
                paused. &ldquo;Definitely something.&rdquo;
              </p>
              <p>
                Professor Moon was right behind it. She looked at the six of
                them, smiled and said, &ldquo;I think you&apos;d better come up
                to the tower.&rdquo;
              </p>
              <p>
                That was the first day of the Rift Crew. Professor Moon gave
                each of them a Rift Suit in their own bold color, with a brass
                badge that glows gold when the way home is open. The Gate can
                carry three students and one Spark Bot at a time, so for every
                rift she picks the three it needs most. The other three stay
                behind to mind the Gate.
              </p>
            </div>
          </section>

          <section
            aria-labelledby="every-game-is-a-rift"
            className="rounded-3xl border-2 border-pg-border bg-brand-50 p-6 shadow-pop md:p-8"
          >
            <StoryHeading id="every-game-is-a-rift" icon="controller">
              Every game is a rift
            </StoryHeading>
            <div className="mt-4">
              <p>
                Here&apos;s the secret: you&apos;re part of the crew too. Every
                game on Learning Adventures is a rift. Each time you press play,
                you step through one, into{' '}
                {exampleRifts.map((rift, index) => {
                  const game = getGame(rift.slug);
                  const sep =
                    index === exampleRifts.length - 1
                      ? ''
                      : index === exampleRifts.length - 2
                        ? ' or '
                        : ', ';
                  return (
                    <span key={rift.slug}>
                      {game ? (
                        <Link
                          href={`/games/${game.slug}`}
                          className="font-semibold text-brand-600 hover:underline"
                        >
                          {rift.text}
                        </Link>
                      ) : (
                        rift.text
                      )}
                      {sep}
                    </span>
                  );
                })}
                . Learn what&apos;s on the other side, bring the answer home,
                and that rift closes.
              </p>
            </div>
            <Link href="/games" className={`${button} mt-6`}>
              Pick a rift to open
              <UiIcon name="arrow-right" />
            </Link>
          </section>
        </article>
      </Container>

      <Container className="pt-16">
        <section aria-labelledby="meet-the-crew">
          <div className="text-center">
            <h2
              id="meet-the-crew"
              className="font-display text-3xl font-extrabold text-ink-900 md:text-4xl"
            >
              Meet the Crew
            </h2>
            <p className="mt-3 text-lg text-ink-700">
              Tap a card to meet each member of the crew.
            </p>
          </div>

          <h3 className="mt-10 font-display text-2xl font-bold text-ink-900">
            The six students
          </h3>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {crewStudents.map((member) => (
              <li key={member.slug}>
                <CrewCard member={member} />
              </li>
            ))}
          </ul>

          <h3 className="mt-14 font-display text-2xl font-bold text-ink-900">
            Professor Moon and the Spark Bots
          </h3>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {crewMentors.map((member) => (
              <li key={member.slug}>
                <CrewCard member={member} />
              </li>
            ))}
          </ul>

          {BOOKS_LIVE && (
            <p className="mt-12 text-center text-lg text-ink-700">
              Follow the crew through their adventures in{' '}
              <Link
                href="/books"
                className="font-semibold text-brand-600 hover:underline"
              >
                our interactive ebooks
              </Link>
              .
            </p>
          )}
        </section>
      </Container>
    </div>
  );
}
