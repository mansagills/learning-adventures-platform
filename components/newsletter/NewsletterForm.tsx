'use client';

import { useId, useState, type FormEvent } from 'react';
import { cn } from '@/lib/utils';
import SiteIcon from '@/components/icons/SiteIcon';
import { trackEvent } from '@/lib/siteAnalytics';

interface NewsletterFormProps {
  /**
   * 'live' sends the sign-up to /api/newsletter. 'preview' only shows what
   * happens, and sends nothing (used until the email service is connected).
   */
  mode: 'live' | 'preview';
  className?: string;
}

type FormState =
  | { step: 'idle' }
  | { step: 'sending' }
  | { step: 'done' }
  | { step: 'error'; message: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'mt-1 w-full rounded-2xl border-2 border-pg-border bg-white px-4 py-3 text-base font-medium text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-4 focus:ring-pg-violet/30';

type Audience = 'parent' | 'educator';

const audiences: { value: Audience; label: string }[] = [
  { value: 'parent', label: 'A parent or guardian' },
  { value: 'educator', label: 'A teacher or educator' },
];

/**
 * Sign-up form for grown-ups: first name, optional last name, email, whether
 * they're a parent or an educator (each gets its own Kit tag), and a required
 * "I'm 18 or older" checkbox. It never asks about children.
 */
export default function NewsletterForm({
  mode,
  className,
}: NewsletterFormProps) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [audience, setAudience] = useState<Audience | ''>('');
  const [isAdult, setIsAdult] = useState(false);
  // A field real people never see. Bots that fill in every box fill this one
  // too, so those sign-ups can be ignored.
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<FormState>({ step: 'idle' });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!firstName.trim()) {
      setState({ step: 'error', message: 'Please enter your first name.' });
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setState({
        step: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    if (!audience) {
      setState({
        step: 'error',
        message: 'Please choose whether you are a parent or an educator.',
      });
      return;
    }
    if (!isAdult) {
      setState({
        step: 'error',
        message:
          'Please confirm you are 18 or older. Our newsletter is for grown-ups only.',
      });
      return;
    }

    setState({ step: 'sending' });

    if (website || mode === 'preview') {
      // Preview (or a bot): show the thank-you message, send nothing.
      await new Promise((resolve) => setTimeout(resolve, 500));
      setState({ step: 'done' });
      return;
    }

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          audience,
          isAdult,
          website,
        }),
      });
      if (response.status === 400) {
        // The server found something to fix and says what.
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setState({
          step: 'error',
          message: data?.error || 'Please check the form and try again.',
        });
        return;
      }
      if (!response.ok) throw new Error(`Sign-up failed (${response.status})`);
      // Counts that a sign-up happened and on which page; never the email.
      trackEvent({
        name: 'Newsletter Sign-up',
        data: { page: window.location.pathname },
      });
      setState({ step: 'done' });
    } catch {
      setState({
        step: 'error',
        message:
          'Sorry, something went wrong and you were not signed up. Please try again in a minute.',
      });
    }
  }

  if (state.step === 'done') {
    return (
      <div
        role="status"
        className={cn(
          'rounded-3xl border-2 border-pg-border bg-white p-6 text-center shadow-pop md:p-8',
          className
        )}
      >
        <SiteIcon name="envelope" size={64} />
        <h2 className="mt-3 font-display text-2xl font-bold text-ink-900">
          Almost done! Check your inbox.
        </h2>
        <p className="mt-2 text-ink-700">
          We sent a message to <strong>{email.trim()}</strong>. Click the link
          inside to confirm your sign-up. If you don&apos;t see it in a few
          minutes, check your spam or promotions folder.
        </p>
        {mode === 'preview' && (
          <p className="mt-4 text-sm font-semibold text-sunshine-700">
            Preview only: nothing was sent.
          </p>
        )}
      </div>
    );
  }

  const sending = state.step === 'sending';
  const errorId = `${id}-error`;

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-describedby={state.step === 'error' ? errorId : undefined}
      className={cn(
        'rounded-3xl border-2 border-pg-border bg-white p-6 shadow-pop md:p-8',
        className
      )}
    >
      <div className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="font-bold text-ink-900">First name</span>
            <input
              type="text"
              name="firstName"
              autoComplete="given-name"
              required
              maxLength={50}
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="font-bold text-ink-900">
              Last name{' '}
              <span className="font-medium text-ink-600">(optional)</span>
            </span>
            <input
              type="text"
              name="lastName"
              autoComplete="family-name"
              maxLength={50}
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <label className="block">
          <span className="font-bold text-ink-900">Email address</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </label>

        {/* Hidden from people and screen readers; see `website` above. */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </div>

        <fieldset>
          <legend className="font-bold text-ink-900">
            I&apos;m signing up as
          </legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {audiences.map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 font-semibold text-ink-900 transition-colors',
                  audience === option.value
                    ? 'border-pg-violet bg-pg-violet/10'
                    : 'border-pg-border bg-white hover:bg-ink-50'
                )}
              >
                <input
                  type="radio"
                  name="audience"
                  value={option.value}
                  required
                  checked={audience === option.value}
                  onChange={() => setAudience(option.value)}
                  className="h-5 w-5 shrink-0 accent-pg-violet"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="isAdult"
            required
            checked={isAdult}
            onChange={(event) => setIsAdult(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 rounded border-2 border-pg-border accent-pg-violet"
          />
          <span className="text-ink-700">
            I&apos;m 18 or older, and I&apos;d like email updates from Learning
            Adventures.
          </span>
        </label>

        {state.step === 'error' && (
          <p
            id={errorId}
            role="alert"
            className="rounded-2xl border-2 border-coral-600 bg-coral-50 px-4 py-3 text-sm font-semibold text-coral-700"
          >
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-pg-border bg-pg-violet px-6 py-3 text-lg font-bold text-white shadow-pop transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus:ring-4 focus:ring-pg-violet/30 disabled:cursor-wait disabled:opacity-70"
        >
          <SiteIcon name="envelope" size={28} />
          {sending ? 'Signing you up…' : 'Sign me up'}
        </button>

        <p className="text-center text-sm text-ink-600">
          About once a month. Unsubscribe any time with one click.
        </p>
      </div>
    </form>
  );
}
