'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Props {
  id: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  canPublish: boolean;
  publishPrUrl: string | null;
}

/** Publish, archive and restore buttons for one upload. */
export default function UploadActions({
  id,
  status,
  canPublish,
  publishPrUrl,
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function call(path: string, body?: object) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          [data.error, data.details].filter(Boolean).join(' ') ||
            'That didn’t work.'
        );
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 rounded-lg border border-gray-200 bg-white p-5">
      {status === 'DRAFT' && (
        <div className="flex flex-wrap items-center gap-3">
          {canPublish && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(
                    'Open a pull request that adds this game to the site? It goes live when the pull request merges.'
                  )
                ) {
                  void call(`/api/team/uploads/${id}/publish`);
                }
              }}
              className="rounded-md bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              {busy ? 'Working…' : 'Publish'}
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void call(`/api/team/uploads/${id}/archive`)}
            className="rounded-md border border-gray-300 px-4 py-2 font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
          >
            Archive
          </button>
          {!canPublish && (
            <p className="text-sm text-gray-600">
              The owner reviews and publishes drafts.
            </p>
          )}
        </div>
      )}
      {status === 'ARCHIVED' && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void call(`/api/team/uploads/${id}/archive`, { restore: true })
          }
          className="rounded-md border border-gray-300 px-4 py-2 font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
        >
          Make it a draft again
        </button>
      )}
      {status === 'PUBLISHED' && (
        <p className="text-gray-800">
          Published.{' '}
          {publishPrUrl ? (
            <>
              It goes live when its{' '}
              <a
                href={publishPrUrl}
                className="font-semibold text-indigo-700 underline"
                target="_blank"
                rel="noreferrer"
              >
                pull request
              </a>{' '}
              merges.
            </>
          ) : null}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
