import Link from 'next/link';
import ContentPage from '@/components/ContentPage';
import { siteConfig } from '@/lib/siteConfig';
import { generateMetadata as seoMetadata } from '@/lib/seo';

export const metadata = seoMetadata({
  title: 'Privacy | Learning Adventures',
  description:
    'How Learning Adventures handles information. Kids can play without an account or any personal information.',
  path: '/privacy',
});

/**
 * Privacy policy, written from how the v1 site actually works (no accounts,
 * anonymous cookie-free Vercel Web Analytics, progress kept in browser
 * storage, and a newsletter for grown-ups run by Kit). Keep it in sync with
 * the site: if accounts or other analytics are turned on, or the newsletter
 * form asks for more, this page must change first.
 */
export default function PrivacyPage() {
  const { contactEmail } = siteConfig.links;

  return (
    <ContentPage
      eyebrow="Privacy"
      title="Privacy policy"
      intro={
        <p>
          The short version: kids can play every game on this site without an
          account, and we never ask children for names, emails or any other
          personal information. The only thing we collect is a grown-up&apos;s
          name and email, if they choose to sign up for our newsletter.
        </p>
      }
      updated="December 2026"
    >
      <h2>What we collect</h2>
      <p>
        This website does not have accounts, and we don&apos;t use advertising
        trackers. Apart from the newsletter below, we don&apos;t collect
        personal information from visitors.
      </p>
      <p>
        To learn which pages and games people use, we use Vercel Web Analytics.
        It doesn&apos;t use cookies and doesn&apos;t identify you or your child.
        It counts things like page visits, which site sent a visit, the type of
        device and country, when a game is opened or finished, and when someone
        signs up for the newsletter. We see these as totals only. It never
        records names, emails, scores or anything typed into a game.
      </p>
      <p>
        Like any website, our hosting provider automatically processes basic
        technical information (such as IP address and browser type) so it can
        deliver pages and keep the site secure.
      </p>

      <h2>Our newsletter</h2>
      <p>
        Parents, guardians and educators who are 18 or older can sign up for our
        newsletter on the <Link href="/newsletter">newsletter page</Link> or
        at the bottom of our <Link href="/">homepage</Link>. If you do, we
        collect:
      </p>
      <ul>
        <li>your first name, and your last name if you give it</li>
        <li>your email address</li>
        <li>whether you&apos;re a parent or an educator</li>
      </ul>
      <p>
        We use this only to send you the newsletter and updates about Learning
        Adventures. The sign-up form never asks for a child&apos;s name, age or
        email.
      </p>
      <p>
        Your details are kept by Kit (kit.com), the email service that sends our
        newsletter, under its own privacy policy. You&apos;re only added once
        you click the link in the confirmation email we send. Every email has a
        one-click unsubscribe link, and you can ask us to delete your details at
        any time by emailing us. We never sell your email address.
      </p>

      <h2>What&apos;s saved on your device</h2>
      <p>
        Some games remember progress (for example, a saved game, a name typed
        into a game, or a high score) using your browser&apos;s local storage.
        This stays on your device and is never sent to us. You can clear it at
        any time from your browser settings.
      </p>

      <h2>Other services</h2>
      <ul>
        <li>
          A few games load fonts from Google Fonts, which means your browser
          contacts Google&apos;s servers to download them.
        </li>
        <li>
          Our hosting provider, Vercel, runs the website and the analytics
          described above under its own privacy policy.
        </li>
      </ul>

      <h2>Children&apos;s privacy</h2>
      <p>
        Learning Adventures is made for children, mostly in grades K–5. We
        don&apos;t knowingly collect personal information from children. If you
        believe a child has shared personal information with us, please contact
        us and we will delete it.
      </p>

      <h2>Changes</h2>
      <p>
        If we add features that handle more personal information (such as
        accounts), we will update this page before they go live.
      </p>

      <h2>Contact</h2>
      <p>
        {contactEmail ? (
          <>
            Questions about privacy? Email{' '}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
          </>
        ) : (
          'Contact details will be added here.'
        )}
      </p>
    </ContentPage>
  );
}
