import type { AnalysisSource } from './types';

const PIPED_INSTANCES = [
  'https://piped.video',
  'https://pipedapi.kavin.rocks',
  'https://piped.video',
  'https://piped.yt',
  'https://piped.projectsegfau.lt'
];

async function tryFetch(urls: string[]): Promise<Response> {
  let lastErr: any;
  for (const url of urls) {
    try {
      const res = await fetch(url, { next: { revalidate: 60 } });
      if (res.ok) return res;
      lastErr = new Error(`${res.status} ${res.statusText}`);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('All endpoints failed');
}

export async function searchTopVideos(query: string): Promise<AnalysisSource[]> {
  const searchUrls = PIPED_INSTANCES.map((base) => `${base}/api/v1/search?q=${encodeURIComponent(query)}&region=IN`);
  const res = await tryFetch(searchUrls);
  const json = await res.json();
  const items = Array.isArray(json) ? json : [];

  const normalized: AnalysisSource[] = items
    .filter((it: any) => it.type === 'video')
    .slice(0, 12)
    .map((it: any) => ({
      url: `https://www.youtube.com/watch?v=${it.videoId}`,
      title: String(it.title || ''),
      views: Number(it.views) || undefined,
      durationSec: Number(it.duration) || undefined
    }));

  // Sort by views desc as a heuristic
  normalized.sort((a, b) => (b.views || 0) - (a.views || 0));
  return normalized;
}
