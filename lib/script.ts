import type { AnalysisSource, ScriptSegment } from './types';

function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max, n)); }

export function buildScriptFromVideos(topic: string, videos: AnalysisSource[]): ScriptSegment[] {
  const titles = videos.map(v => v.title.toLowerCase());
  const commonWords = extractCommonKeywords(titles, 12);

  const segmentCount = clamp(Math.round(4 + Math.random() * 2), 4, 6);
  const totalSec = clamp(50 + Math.round(Math.random() * 25), 50, 90);
  const per = Math.floor(totalSec / (segmentCount + 2));

  const segments: ScriptSegment[] = [];
  const hook = `Aaj ke video mein: ${topic}. Trend mein chal rahe top videos ko dekh ke, yeh best points nikle?${commonWords.slice(0,4).join(', ')}.`;
  segments.push({ title: 'Hook', text: hook, durationSec: clamp(per, 6, 12) });

  const talkingPoints = generateTalkingPoints(topic, commonWords, segmentCount);
  for (let i = 0; i < talkingPoints.length; i++) {
    const tp = talkingPoints[i];
    segments.push({
      title: tp.title,
      text: tp.text,
      durationSec: clamp(per, 8, 14)
    });
  }

  const cta = 'Agar yeh madadgaar laga to Like, Share, aur Subscribe zaroor karein. Aapka topic niche comments me drop karein!';
  segments.push({ title: 'CTA', text: cta, durationSec: clamp(per, 6, 10) });

  return segments;
}

function extractCommonKeywords(titles: string[], topN: number): string[] {
  const stop = new Set(['the','a','an','to','for','in','and','of','on','with','is','are','vs','best','top','2024','2025','guide','how','make','your','you','from','that','it','ai']);
  const freq = new Map<string, number>();
  for (const t of titles) {
    const words = t.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    for (const w of words) {
      if (stop.has(w)) continue;
      freq.set(w, (freq.get(w) || 0) + 1);
    }
  }
  return Array.from(freq.entries()).sort((a,b) => b[1]-a[1]).slice(0, topN).map(([w]) => w);
}

function generateTalkingPoints(topic: string, keywords: string[], count: number) {
  const base = [
    'Big Picture', 'Key Tools', 'Quick Tips', 'Workflow', 'Mistakes to Avoid', 'Pro Strategy', 'Free Alternatives', 'Time Savers'
  ];
  const chosen = base.slice(0, count);
  return chosen.map((title, idx) => ({
    title: `${idx+1}. ${title}`,
    text: `\u2022 ${topic} ? focus on: ${keywords.slice(idx, idx+3).join(', ')}.\n\u2022 Practical step: apply one idea immediately.\n\u2022 Result: improve outcomes in minutes.`
  }));
}
