'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { CrewMember } from '@/lib/content/riftCrew';

/** "Imani Hart" -> "Imani", "Professor Grace Moon" -> "Professor Moon" */
function shortName(name: string) {
  const parts = name.split(' ');
  return parts[0] === 'Professor'
    ? `Professor ${parts[parts.length - 1]}`
    : parts[0];
}

/**
 * One "Meet the Crew" card. The whole card is a button (a disclosure): click,
 * tap, Enter or Space shows the character's description over the card, and
 * again hides it. Screen readers hear the name, the role and whether the card
 * is open (aria-expanded); the hidden side is `invisible`, so it is skipped
 * until it is shown.
 */
export default function CrewCard({ member }: { member: CrewMember }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const short = shortName(member.name);

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl border-2 border-pg-border bg-white shadow-pop',
        'transition-all duration-200 ease-bounce motion-reduce:transition-none',
        'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover'
      )}
    >
      {/* Front: picture, name and role */}
      <div
        className="relative aspect-square"
        style={{ backgroundColor: `${member.color}26` }}
      >
        <Image
          src={member.image}
          alt={member.alt}
          fill
          sizes="(min-width: 1280px) 290px, (min-width: 640px) 45vw, 90vw"
          className="object-contain p-4 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-1 flex-col border-t-2 border-pg-border p-4">
        <h3 className="font-display text-xl font-bold leading-snug text-ink-900">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className={cn(
              'text-left focus:outline-none',
              // Stretch the button over the whole card so any tap opens it
              "after:absolute after:inset-0 after:z-20 after:rounded-[22px] after:content-['']",
              'focus-visible:after:ring-4 focus-visible:after:ring-inset focus-visible:after:ring-pg-violet/60'
            )}
          >
            {member.name}
            <span className="sr-only">, {member.role}</span>
          </button>
        </h3>
        <p
          className="mt-1 flex items-center gap-2 text-sm font-bold text-ink-600"
          aria-hidden="true"
        >
          <span
            className="h-3 w-3 shrink-0 rounded-full border-2 border-pg-border"
            style={{ backgroundColor: member.color }}
          />
          {member.role}
        </p>
        <p
          className="mt-auto pt-3 text-sm font-bold text-brand-600"
          aria-hidden="true"
        >
          Tap to meet {short}
        </p>
      </div>

      {/* Back: the description, shown over the card when it is open */}
      <div
        id={panelId}
        className={cn(
          'absolute inset-0 z-10 flex flex-col bg-white p-5 pt-4',
          'transition-all duration-300 ease-out motion-reduce:transition-none',
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-3 opacity-0'
        )}
        style={{ borderTop: `12px solid ${member.color}` }}
      >
        <p
          className="font-display text-lg font-bold leading-snug text-ink-900"
          aria-hidden="true"
        >
          {member.name}
        </p>
        <p className="mt-2 text-[15px] leading-6 text-ink-700">
          {member.description}
        </p>
        {member.line && (
          <p className="mt-3 font-display font-bold leading-snug text-ink-900">
            <span className="sr-only">{short} always says: </span>
            &ldquo;{member.line}&rdquo;
          </p>
        )}
        {member.speaks && (
          <p className="mt-3 text-sm font-bold text-ink-600">
            Talks in: {member.speaks.toLowerCase()}
          </p>
        )}
        <p
          className="mt-auto pt-3 text-sm font-bold text-brand-600"
          aria-hidden="true"
        >
          Tap to flip back
        </p>
      </div>
    </article>
  );
}
