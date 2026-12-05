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
 * storage). Keep it in sync with the site: if accounts, other analytics or the
 * newsletter are turned on, this page must change first.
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
          account, and we don&apos;t ask for names, emails or any other personal
          information.
        </p>
      }
      updated="December 2026"
    >
      <h2>What we collect</h2>
      <p>
        This website does not have accounts, and we don&apos;t collect personal
        information from visitors. We don&apos;t use advertising trackers.
      </p>
      <p>
        To learn which pages and games people use, we use Vercel Web Analytics.
        It doesn&apos;t use cookies and doesn&apos;t identify you or your child.
        It counts things like page visits, which site sent a visit, the type of
        device and country, and when a game is opened or finished. We see these
        as totals only. It never records names, emails, scores or anything typed
        into a game.
      </p>
      <p>
        Like any website, our hosting provider automatically processes basic
        technical information (such as IP address and browser type) so it can
        deliver pages and keep the site secure.
      </p>

      <h2>What&apos;s saved on your device</h2>
      <p>
        Some games remember progress (for example, a saved game, a name typed
        into a game, or a personal best) using your browser&apos;s local storage.
        This stays on your device and is never sent to us. You can clear it at
        any time from your browser settings.
      </p>

      <h2>High score boards</h2>
      <p>
        A few games have arcade-style high score boards. Saving a score is
        always a choice: a player who makes the top 10 can type three letters,
        like an arcade. We keep only those three letters, the score and when it
        was saved, and anyone can see them on the game&apos;s page and on the
        Arcade page. Please use initials, not a name. We take off any score with
        rude letters.
      </p>
      <p>
        To stop people flooding the boards, the site counts how many scores come
        from each internet address in an hour. It stores a scrambled code made
        from the address, never the address itself, and forgets it after an
        hour. The scores are kept with Upstash, a storage service that runs on
        our hosting provider&apos;s platform.
      </p>

      <h2>Other services</h2>
      <ul>
        <li>
          A few games load fonts from Google Fonts, which means your browser
          contacts Google&apos;s servers to download them.
        </li>
        <li>
          Upstash stores the high score boards described above.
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
        If we add features that handle personal information (such as accounts or
        a newsletter for parents), we will update this page before they go live.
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
