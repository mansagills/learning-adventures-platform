import Image from 'next/image';
import Link from 'next/link';
import Container from '@/components/Container';
import { cn } from '@/lib/utils';
import {
  games,
  getFeaturedGames,
  getHomeFeaturedGames,
  liveSubjects,
} from '@/lib/content/games';
import PlayableGameCard from '@/components/play/PlayableGameCard';
import { getSubject, subjects } from '@/lib/content/subjects';
import GameRow from './GameRow';
import HomeFaq from './HomeFaq';
import HomeNewsletter from './HomeNewsletter';
import SiteIcon from '@/components/icons/SiteIcon';
import UiIcon from '@/components/icons/UiIcon';

/**
 * Columns for the "Pick a subject" tiles, by how many subjects have games.
 * Written out in full so Tailwind can find the class names.
 */
const SUBJECT_GRID_COLUMNS: Record<number, string> = {
  2: 'max-w-2xl',
  3: 'max-w-4xl md:grid-cols-3',
  4: 'max-w-5xl md:grid-cols-4',
};

/** Subjects with enough games for a row of their own */
const ROW_MIN_GAMES = 3;

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 border-pg-border px-7 py-3.5 text-lg font-bold shadow-pop transition-all duration-200 ease-bounce hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40';

export default function HomePage() {
  const countFor = (id: string) => games.filter((g) => g.subject === id).length;
  const rowSubjects = subjects.filter((s) => countFor(s.id) >= ROW_MIN_GAMES);
  const otherGames = games.filter((g) =>
    subjects.some((s) => s.id === g.subject && countFor(s.id) < ROW_MIN_GAMES)
  );
  const [spotlight, ...moreFeatured] = getHomeFeaturedGames();
  const spotlightSubject = spotlight && getSubject(spotlight.subject);
  // The homepage's top picture: the first featured game's own spotlight
  // picture if it has one, otherwise its card screenshot (640 x 400). The
  // Featured games card below always shows the game's card screenshot.
  const spotlightImage =
    spotlight &&
    (spotlight.spotlightImage ?? {
      src: spotlight.thumbnail,
      width: 640,
      height: 400,
      alt: `A look at ${spotlight.title}, one of our free games`,
    });

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b-2 border-pg-border bg-background pb-20 pt-14 md:pt-20">
        <div className="absolute inset-0 bg-dot-grid opacity-40" aria-hidden />
        <div
          className="absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-pg-violet/20 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -bottom-20 right-0 h-[360px] w-[360px] rounded-full bg-pg-mint/20 blur-3xl"
          aria-hidden
        />

        <Container className="relative">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full border-2 border-pg-border bg-white px-4 py-2 text-sm font-bold uppercase tracking-wide text-ink-800 shadow-pop">
                <SiteIcon name="sparkle" size={22} />
                Free learning games · Grades K–5 and up
              </p>
              <h1 className="mt-6 font-display text-5xl font-extrabold leading-tight text-ink-900 md:text-6xl lg:text-7xl">
                Play.{' '}
                <span className="relative inline-block">
                  <span className="relative z-10 text-pg-violet">Learn.</span>
                  <svg
                    className="absolute -bottom-2 left-0 h-4 w-full"
                    viewBox="0 0 200 12"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M2 6C20 2 40 10 60 6C80 2 100 10 120 6C140 2 160 10 180 6C190 4 198 6 198 6"
                      stroke="#F472B6"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                Explore.
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-xl leading-relaxed text-ink-700 lg:mx-0">
                Colorful mini-games for math, science and history. No sign-up
                needed.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
                <Link
                  href="/games"
                  className={cn(primaryButton, 'bg-pg-violet text-white')}
                >
                  <SiteIcon name="controller" size={30} /> Play a game
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              {spotlightImage && (
                <div className="rotate-1 rounded-3xl border-2 border-pg-border bg-white p-2 shadow-pop transition-transform duration-300 hover:rotate-0">
                  <Image
                    src={spotlightImage.src}
                    alt={spotlightImage.alt}
                    width={spotlightImage.width}
                    height={spotlightImage.height}
                    className="h-auto w-full rounded-2xl"
                    priority
                  />
                </div>
              )}
              {/* Leads to the Rift Crew story; the picture above shows the crew. */}
              <div className="mt-6 flex justify-center">
                <Link
                  href="/rift-crew"
                  className={cn(primaryButton, 'bg-white text-ink-900')}
                >
                  <SiteIcon name="high-five" size={30} /> Meet the Rift Crew
                </Link>
              </div>
              <span className="absolute -left-3 -top-4 rotate-[-6deg] rounded-2xl border-2 border-pg-border bg-pg-yellow px-3 py-2 text-sm font-extrabold text-ink-900 shadow-pop md:-left-6">
                {games.length} free games
              </span>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Subject grid ─────────────────────────────────────────────── */}
      <section className="py-16 md:py-20" aria-labelledby="subjects-heading">
        <Container>
          <h2
            id="subjects-heading"
            className="text-center font-display text-3xl font-extrabold text-ink-900 md:text-4xl"
          >
            Pick a subject
          </h2>
          <p className="mt-2 text-center text-lg text-ink-600">
            Each one is packed with games you can play right now, and more
            subjects are on the way.
          </p>
          <div
            className={cn(
              'mx-auto mt-10 grid grid-cols-2 gap-4',
              SUBJECT_GRID_COLUMNS[liveSubjects.length] ??
                'md:grid-cols-3 lg:grid-cols-5'
            )}
          >
            {liveSubjects.map((subject, index) => {
              const count = countFor(subject.id);
              return (
                <Link
                  key={subject.id}
                  href={`/subjects/${subject.id}`}
                  className={cn(
                    'group relative flex flex-col items-center overflow-hidden rounded-[2rem] border-2 border-pg-border px-3 pb-5 pt-6 text-center shadow-pop transition-all duration-200 ease-bounce hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40 sm:px-4 md:px-6 md:pb-7 md:pt-8',
                    subject.theme.card,
                    // Center an odd last card on the 2-column phone layout, at the same
                    // width as the others; from md up it fills its column like the rest
                    liveSubjects.length % 2 === 1 &&
                      index === liveSubjects.length - 1 &&
                      'col-span-2 w-[calc(50%-0.5rem)] justify-self-center md:col-span-1 md:w-auto md:justify-self-stretch'
                  )}
                >
                  {/* Soft light behind the icon, so it pops off the color */}
                  <span
                    className="pointer-events-none absolute left-1/2 top-2 h-40 w-40 -translate-x-1/2 rounded-full bg-white/20 blur-2xl md:h-52 md:w-52"
                    aria-hidden
                  />
                  <SiteIcon
                    name="sparkle"
                    size={28}
                    className="absolute left-3 top-3 opacity-90 md:left-4 md:top-4"
                  />
                  <span className="relative transition-transform duration-200 ease-bounce group-hover:-rotate-6 group-hover:scale-110">
                    <SiteIcon
                      name={subject.icon}
                      size={112}
                      className="h-20 w-20 drop-shadow-[0_4px_0_rgba(15,23,42,0.25)] sm:h-24 sm:w-24 md:h-28 md:w-28"
                    />
                  </span>
                  <span className="relative mt-3 font-display text-2xl font-extrabold leading-none text-white min-[360px]:text-3xl [text-shadow:0_3px_0_rgba(15,23,42,0.35)] md:text-4xl">
                    {subject.name}
                  </span>
                  {/* Yellow swash under the name */}
                  <svg
                    viewBox="0 0 120 14"
                    className="relative mt-1 h-3 w-24 md:h-3.5 md:w-32"
                    fill="none"
                    aria-hidden
                    focusable="false"
                  >
                    <path
                      d="M4 9.5C30 3.5 72 2.5 116 6.5"
                      stroke="#FBBF24"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    className={cn(
                      'relative mt-3 rounded-full border-2 border-pg-border bg-white px-3 py-0.5 text-xs font-bold md:text-sm',
                      subject.theme.cardChipText
                    )}
                  >
                    {count === 0 ? 'Coming soon' : `${count} to play`}
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── Featured games (order: homeFeaturedSlugs in games.ts) ──── */}
      {spotlight && (
        <section className="pb-16 md:pb-20" aria-labelledby="featured-heading">
          <Container>
            <h2
              id="featured-heading"
              className="flex items-center justify-center gap-2 text-center font-display text-3xl font-extrabold text-ink-900 md:text-4xl"
            >
              <SiteIcon name="sparkle" size={36} /> Featured games
            </h2>
            <p className="mt-2 text-center text-lg text-ink-600">
              Our newest and biggest adventures, picked for you.
            </p>

            <article className="mt-10 grid overflow-hidden rounded-[2rem] border-2 border-pg-border bg-white shadow-pop lg:grid-cols-[3fr_2fr]">
              <Link
                href={`/games/${spotlight.slug}`}
                className="group relative block border-b-2 border-pg-border lg:border-b-0 lg:border-r-2"
                aria-label={`Play ${spotlight.title}`}
              >
                <Image
                  src={spotlight.thumbnail}
                  alt=""
                  width={640}
                  height={400}
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute left-4 top-4 inline-flex rotate-[-3deg] items-center gap-1.5 rounded-2xl border-2 border-pg-border bg-pg-yellow px-3 py-1.5 text-sm font-extrabold text-ink-900 shadow-pop">
                  <SiteIcon name="sparkle" size={20} /> Featured
                </span>
              </Link>
              <div className="flex flex-col p-6 md:p-8">
                {spotlightSubject && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 self-start rounded-full py-1 pl-1 pr-3 text-sm font-bold',
                      spotlightSubject.theme.soft,
                      spotlightSubject.theme.text
                    )}
                  >
                    <SiteIcon name={spotlightSubject.icon} size={22} />
                    {spotlightSubject.name}
                  </span>
                )}
                <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight text-ink-900 md:text-3xl">
                  {spotlight.title}
                </h3>
                <p className="mt-3 text-lg text-ink-700">
                  {spotlight.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills">
                  {spotlight.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border-2 border-pg-border bg-brand-50 px-3 py-0.5 text-sm font-semibold text-ink-800"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-medium text-ink-600">
                  <span className="inline-flex items-center gap-1">
                    <UiIcon name="grad-cap" size={16} />
                    Grades {spotlight.grades}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UiIcon name="clock" size={16} />
                    {spotlight.estimatedTime}
                  </span>
                </div>
                <div className="mt-auto pt-6">
                  <Link
                    href={`/games/${spotlight.slug}`}
                    className={cn(primaryButton, 'bg-pg-violet text-white')}
                  >
                    <SiteIcon name="controller" size={30} /> Play now
                  </Link>
                </div>
              </div>
            </article>

            {moreFeatured.length > 0 && (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {moreFeatured.map((game) => (
                  <PlayableGameCard key={game.slug} game={game} showSubject />
                ))}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* ── Featured game rows ───────────────────────────────────────── */}
      <section
        className="border-y-2 border-pg-border bg-white py-16 md:py-20"
        aria-labelledby="games-heading"
      >
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="games-heading"
                className="font-display text-3xl font-extrabold text-ink-900 md:text-4xl"
              >
                Jump into a game
              </h2>
              <p className="mt-2 text-lg text-ink-600">
                Quick to start, fun to replay, and every one teaches a real
                skill.
              </p>
            </div>
            <Link
              href="/games"
              className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-700"
            >
              Browse all {games.length} <UiIcon name="arrow-right" size={18} />
            </Link>
          </div>
          <div className="space-y-12">
            {rowSubjects.map((subject) => (
              <GameRow
                key={subject.id}
                title={`${subject.name} games`}
                icon={subject.icon}
                href={`/subjects/${subject.id}`}
                games={getFeaturedGames(subject.id, 10)}
              />
            ))}
            {otherGames.length > 0 && (
              <GameRow
                title="Reading, history and more"
                icon="compass"
                href="/games"
                games={otherGames}
                showSubject
              />
            )}
          </div>
        </Container>
      </section>

      {/* ── For parents ──────────────────────────────────────────────── */}
      <section
        className="border-y-2 border-pg-border bg-brand-50 py-16 md:py-20"
        aria-labelledby="parents-heading"
      >
        <Container>
          <h2
            id="parents-heading"
            className="text-center font-display text-3xl font-extrabold text-ink-900 md:text-4xl"
          >
            Made for kids. Easy for parents.
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: 'ticket' as const,
                title: 'Free to play',
                text: `All ${games.length} games and activities are free, with no trials or paywalls.`,
                color: 'bg-coral-50',
              },
              {
                icon: 'bolt' as const,
                title: 'No sign-up',
                text: 'No accounts, passwords or personal details. Just press play.',
                color: 'bg-brand-50',
              },
              {
                icon: 'shield' as const,
                title: 'No chat, no ads',
                text: 'Nothing to click away to and no strangers to talk to.',
                color: 'bg-grass-50',
              },
              {
                icon: 'sparkle' as const,
                title: 'Real skills',
                text: 'Fractions, times tables, planets, ecosystems, fossils and more for grades K–5 and up.',
                color: 'bg-sunshine-50',
              },
            ].map(({ icon, title, text, color }) => (
              <div
                key={title}
                className="rounded-3xl border-2 border-pg-border bg-white p-6 shadow-pop"
              >
                <span
                  className={cn(
                    'flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-pg-border',
                    color
                  )}
                >
                  <SiteIcon name={icon} size={40} />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-ink-900">
                  {title}
                </h3>
                <p className="mt-2 text-ink-600">{text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <HomeFaq />

      {/* ── Newsletter sign-up (hidden until sign-ups are open) ─────── */}
      <HomeNewsletter />
    </>
  );
}
