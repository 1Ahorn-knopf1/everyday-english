/** Minimal GitHub "contents" API client for storing JSON files in the user's own private repository. */
export interface Repo { owner: string; repo: string; token: string }

const b64encode = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const b64decode = (s: string) => {
  const bin = atob(s.replace(/\n/g, ''));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

export class GitHubError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function call(r: Repo, path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(r.owner)}/${encodeURIComponent(r.repo)}/contents/${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${r.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.headers ?? {})
    },
    cache: 'no-store'
  });
  return res;
}

/** Read a JSON file. Returns null when it does not exist yet. Large files come through the raw media type. */
export async function readJson<T>(r: Repo, path: string): Promise<{ data: T; sha: string } | null> {
  const res = await call(r, path);
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError(res.status, await res.text());
  const meta = await res.json() as { sha: string; content?: string; encoding?: string };
  let text: string;
  if (meta.content && meta.encoding === 'base64') text = b64decode(meta.content);
  else {
    const raw = await call(r, path, { headers: { Accept: 'application/vnd.github.raw+json' } });
    if (!raw.ok) throw new GitHubError(raw.status, await raw.text());
    text = await raw.text();
  }
  return { data: JSON.parse(text) as T, sha: meta.sha };
}

/** Create or replace a JSON file. Pass the sha you last read to avoid overwriting someone else's change. */
export async function writeJson(r: Repo, path: string, data: unknown, sha: string | undefined, message: string): Promise<string> {
  const res = await call(r, path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content: b64encode(JSON.stringify(data)), ...(sha ? { sha } : {}) })
  });
  if (!res.ok) throw new GitHubError(res.status, await res.text());
  const out = await res.json() as { content: { sha: string } };
  return out.content.sha;
}

/** Check the token can see the repository, and that the repository is private. */
export async function checkRepo(r: Repo): Promise<{ ok: boolean; private?: boolean; message?: string }> {
  const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(r.owner)}/${encodeURIComponent(r.repo)}`, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${r.token}` }, cache: 'no-store'
  });
  if (!res.ok) return { ok: false, message: res.status === 404 ? 'リポジトリが見つかりません（名前かトークンの権限を確認してください）' : res.status === 401 ? 'トークンが正しくありません' : `エラー ${res.status}` };
  const j = await res.json() as { private: boolean };
  return { ok: true, private: j.private };
}
