'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { UploadSummary } from '@/lib/team/records';

interface Props {
  initialUploads: UploadSummary[];
  subjects: { id: string; name: string }[];
}

const STATUS_LABEL: Record<UploadSummary['status'], string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived',
};

const inputClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2';

/** The upload form and the list of uploads. */
export default function UploadManager({ initialUploads, subjects }: Props) {
  const [uploads, setUploads] = useState(initialUploads);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<UploadSummary['status']>('DRAFT');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/team/uploads', {
        method: 'POST',
        body: new FormData(formElement),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'The upload didn’t work. Try again.');
        return;
      }
      setUploads((current) => [data.upload as UploadSummary, ...current]);
      setTab('DRAFT');
      formElement.reset();
    } catch {
      setError('The upload didn’t work. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  const shown = uploads.filter((upload) => upload.status === tab);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[22rem_1fr]">
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-lg border border-gray-200 bg-white p-5"
      >
        <h2 className="text-lg font-bold text-gray-900">Upload a game</h2>
        <label className="block text-sm font-medium text-gray-800">
          Game file (one .html file, under 3 MB)
          <input
            name="game"
            type="file"
            accept=".html,.htm,text/html"
            required
            className="mt-1 block w-full text-sm"
          />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          Card picture (a screenshot: .jpg, .png or .webp, under 1 MB, wide like
          1280 by 800)
          <input
            name="picture"
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            required
            className="mt-1 block w-full text-sm"
          />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          Title
          <input name="title" required maxLength={80} className={inputClass} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium text-gray-800">
            Subject
            <select
              name="subject"
              required
              className={inputClass}
              defaultValue=""
            >
              <option value="" disabled>
                Pick one
              </option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-800">
            Kind
            <select name="kind" className={inputClass} defaultValue="game">
              <option value="game">Game</option>
              <option value="activity">Activity</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-800">
            Grades
            <input
              name="grades"
              required
              placeholder="2–4"
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium text-gray-800">
            Difficulty
            <select
              name="difficulty"
              className={inputClass}
              defaultValue="medium"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>
        <label className="block text-sm font-medium text-gray-800">
          Description (what children do and learn)
          <textarea
            name="description"
            required
            rows={3}
            maxLength={500}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          Skills (separated by commas)
          <input
            name="skills"
            placeholder="Fractions, Comparing numbers"
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          How long it takes
          <input
            name="estimatedTime"
            required
            placeholder="10–15 mins"
            className={inputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
        >
          {busy ? 'Uploading…' : 'Upload as a draft'}
        </button>
      </form>

      <section>
        <div role="tablist" className="flex gap-2">
          {(['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={tab === status}
              onClick={() => setTab(status)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                tab === status
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white text-gray-700 border border-gray-300'
              }`}
            >
              {STATUS_LABEL[status]} (
              {uploads.filter((u) => u.status === status).length})
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="mt-6 text-gray-600">Nothing here yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {shown.map((upload) => (
              <li
                key={upload.id}
                className="overflow-hidden rounded-lg border border-gray-200 bg-white"
              >
                {upload.pictureUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={upload.pictureUrl}
                    alt=""
                    className="aspect-[16/10] w-full object-cover"
                  />
                )}
                <div className="p-4">
                  <h3 className="font-bold text-gray-900">{upload.title}</h3>
                  <p className="text-sm text-gray-600">
                    {upload.subject}, grades {upload.grades}
                    {upload.uploadedBy ? `, by ${upload.uploadedBy}` : ''}
                  </p>
                  {upload.warnings.length > 0 && (
                    <p className="mt-2 text-sm font-medium text-amber-800">
                      {upload.warnings.length === 1
                        ? '1 thing to check'
                        : `${upload.warnings.length} things to check`}
                    </p>
                  )}
                  <Link
                    href={`/team/uploads/${upload.id}`}
                    className="mt-3 inline-block font-semibold text-indigo-700 underline"
                  >
                    {upload.status === 'DRAFT' ? 'Play and review' : 'Open'}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
