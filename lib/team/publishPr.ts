/**
 * The Publish button: opens a pull request on GitHub that adds an uploaded
 * game to the site. The pull request adds three things:
 *
 *   public/games/uploads/<slug>.html       the game
 *   public/games/thumbnails/<slug>.<ext>   its card picture
 *   lib/content/uploaded-games.json        its entry in the game list
 *
 * The usual checks run on it, and the game goes live when it merges. Needs
 * GITHUB_PUBLISH_TOKEN (a fine-grained token for this one repository, with
 * Contents and Pull requests set to read and write).
 */
import type { PlayableGame } from '@/lib/content/games';

const API = 'https://api.github.com';
const JSON_PATH = 'lib/content/uploaded-games.json';

export function publishRepo(): string {
  return (
    process.env.GITHUB_PUBLISH_REPO || 'mansagills/learning-adventures-platform'
  );
}

async function github<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = process.env.GITHUB_PUBLISH_TOKEN;
  if (!token) throw new Error('GITHUB_PUBLISH_TOKEN is not set in Vercel.');
  const res = await fetch(`${API}/repos/${publishRepo()}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `GitHub ${init.method ?? 'GET'} ${path}: ${res.status} ${text.slice(0, 200)}`
    );
  }
  return (await res.json()) as T;
}

async function blobFromUrl(url: string): Promise<string> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Couldn't read ${url}: ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const blob = await github<{ sha: string }>('/git/blobs', {
    method: 'POST',
    body: JSON.stringify({
      content: bytes.toString('base64'),
      encoding: 'base64',
    }),
  });
  return blob.sha;
}

export interface PublishInput {
  entry: PlayableGame;
  gameUrl: string;
  pictureUrl: string;
}

/** Opens the pull request and returns its address. */
export async function openPublishPr({
  entry,
  gameUrl,
  pictureUrl,
}: PublishInput): Promise<string> {
  const base = 'main';
  const ref = await github<{ object: { sha: string } }>(
    `/git/ref/heads/${base}`
  );
  const baseSha = ref.object.sha;
  const baseCommit = await github<{ tree: { sha: string } }>(
    `/git/commits/${baseSha}`
  );

  // The game list as it is on main, plus this game.
  const current = await github<{ content: string }>(
    `/contents/${JSON_PATH}?ref=${baseSha}`
  );
  const list = JSON.parse(
    Buffer.from(current.content, 'base64').toString('utf8')
  ) as PlayableGame[];
  if (list.some((game) => game.slug === entry.slug)) {
    throw new Error(`${entry.slug} is already in the game list.`);
  }
  list.push(entry);
  const listJson = `${JSON.stringify(list, null, 2)}\n`;

  const [gameSha, pictureSha] = await Promise.all([
    blobFromUrl(gameUrl),
    blobFromUrl(pictureUrl),
  ]);

  const tree = await github<{ sha: string }>('/git/trees', {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseCommit.tree.sha,
      tree: [
        {
          path: `public${entry.htmlPath}`,
          mode: '100644',
          type: 'blob',
          sha: gameSha,
        },
        {
          path: `public${entry.thumbnail}`,
          mode: '100644',
          type: 'blob',
          sha: pictureSha,
        },
        { path: JSON_PATH, mode: '100644', type: 'blob', content: listJson },
      ],
    }),
  });

  const commit = await github<{ sha: string }>('/git/commits', {
    method: 'POST',
    body: JSON.stringify({
      message: `Publish uploaded game: ${entry.title}`,
      tree: tree.sha,
      parents: [baseSha],
    }),
  });

  const branch = `upload/${entry.slug}-${Date.now()}`;
  await github('/git/refs', {
    method: 'POST',
    body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
  });

  const pr = await github<{ html_url: string }>('/pulls', {
    method: 'POST',
    body: JSON.stringify({
      title: `Publish uploaded game: ${entry.title}`,
      head: branch,
      base,
      body: [
        `**Before:** ${entry.title} was a draft on the team upload page.`,
        '',
        `**After:** it's listed on the site at \`/games/${entry.slug}\` (${entry.subject}, grades ${entry.grades}) and plays in a locked frame, like every uploaded game.`,
        '',
        'Opened by the Publish button on the team upload page. It adds the game file, its card picture and its entry in `lib/content/uploaded-games.json`. Merging puts it live.',
      ].join('\n'),
    }),
  });
  return pr.html_url;
}
