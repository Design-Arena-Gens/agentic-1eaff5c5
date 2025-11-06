import { NextRequest } from 'next/server';
import { searchTopVideos } from '@/lib/piped';
import { buildScriptFromVideos } from '@/lib/script';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topic = String(body?.topic || '').slice(0, 200);
    if (!topic) {
      return new Response(JSON.stringify({ error: 'Missing topic' }), { status: 400 });
    }

    const videos = await searchTopVideos(topic);
    const script = buildScriptFromVideos(topic, videos);

    return new Response(
      JSON.stringify({
        topic,
        sources: videos,
        script
      }),
      { headers: { 'content-type': 'application/json' } }
    );
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Failed' }), { status: 500 });
  }
}
