import Link from 'next/link';
import Container from '@/components/Container';
import NewsletterForm from '@/components/newsletter/NewsletterForm';
import { getNewsletterStatus } from '@/lib/newsletter';
import SiteIcon, { type IconName } from '@/components/icons/SiteIcon';

const perks: { icon: IconName; text: string }[] = [
  { icon: 'controller', text: 'New games as soon as they go live' },
  { icon: 'sparkle', text: 'Easy ways to make learning fun at home' },
  { icon: 'books', text: 'Classroom ideas for educators' },
];

/**
 * Newsletter sign-up at the bottom of the homepage. It uses the same form as
 * the /newsletter page, so sign-ups get the same Kit tags, confirmation email
 * and analytics event. Server-only: it hides itself on the live site until
 * sign-ups are open, just like the "Get updates" box.
 */
export default function HomeNewsletter() {
  const status = getNewsletterStatus();
  if (status === 'coming-soon') return null;

  return (
    <section
      className="border-t-2 border-pg-border bg-brand-50 py-16 md:py-20"
      aria-labelledby="newsletter-heading"
    >
      <Container>
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div className="text-center md:text-left">
            <SiteIcon name="envelope" size={72} />
            <p className="mt-4 font-bold uppercase tracking-wider text-brand-600">
              For parents and educators
            </p>
            <h2
              id="newsletter-heading"
              className="mt-2 font-display text-3xl font-extrabold text-ink-900 md:text-4xl"
            >
              Get learning adventures in your inbox
            </h2>
            <p className="mt-4 text-lg text-ink-700">
              About once a month, we share what&apos;s new on the site,
              what&apos;s coming next, and simple ideas to keep kids curious.
              Kids never need to sign up to play.
            </p>
            <ul className="mx-auto mt-6 inline-grid gap-3 text-left md:mx-0">
              {perks.map((perk) => (
                <li
                  key={perk.text}
                  className="flex items-center gap-3 font-semibold text-ink-800"
                >
                  <SiteIcon name={perk.icon} size={36} className="shrink-0" />
                  {perk.text}
                </li>
              ))}
            </ul>
          </div>

          <div>
            {status === 'preview' && (
              <p
                role="note"
                className="mb-4 rounded-2xl border-2 border-dashed border-sunshine-600 bg-sunshine-50 p-4 text-sm font-semibold text-sunshine-700"
              >
                Preview: the email service isn&apos;t connected here, so this
                form doesn&apos;t send anything.
              </p>
            )}
            <NewsletterForm mode={status} />
            <p className="mt-4 text-center text-sm text-ink-600">
              See how we handle your information in our{' '}
              <Link
                href="/privacy"
                className="font-semibold text-brand-600 hover:underline"
              >
                privacy policy
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
