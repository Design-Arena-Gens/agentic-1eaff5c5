import type { ScriptSegment } from '@/lib/types';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, lineHeight: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    const width = ctx.measureText(test).width;
    if (width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.map((l) => l.replace(/\\n/g, '\n')).flatMap((l) => l.split('\n'));
}

export async function renderAndRecord(
  canvas: HTMLCanvasElement,
  segments: ScriptSegment[],
  opts: { width: number; height: number; fps: number }
): Promise<string> {
  const { width, height, fps } = opts;
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D not supported');

  // Prepare recording
  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
  const done = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
  recorder.start();

  // Render loop per segment
  let now = 0;
  const bgGradients = [
    ['#0f102a', '#1d114a'],
    ['#0f1a2e', '#0e2c4f'],
    ['#121826', '#23314f'],
    ['#1a1b2e', '#3a1f5c']
  ];

  const renderSegment = async (seg: ScriptSegment, index: number) => {
    const durationMs = seg.durationSec * 1000;
    const start = performance.now();
    const [c1, c2] = bgGradients[index % bgGradients.length];

    const drawFrame = () => {
      const t = performance.now();
      const elapsed = t - start;
      const p = Math.min(1, elapsed / durationMs);

      // background
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      // animated overlay
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      const bars = 6;
      for (let i = 0; i < bars; i++) {
        const w = width / bars;
        const x = i * w + Math.sin((now + i * 200) / 700) * 10;
        ctx.fillRect(x, 0, w * 0.8, height);
      }

      // title
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 48px system-ui, -apple-system, Segoe UI, Roboto';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 6;
      ctx.fillText(seg.title, 64, 64);

      // text
      ctx.font = '400 30px system-ui, -apple-system, Segoe UI, Roboto';
      ctx.shadowBlur = 0;
      const lines = wrapLines(ctx as any, seg.text, width - 128, 40);
      const top = 140;
      let y = top;
      for (const line of lines) {
        ctx.fillStyle = '#e8ecff';
        ctx.fillText(line, 64, y);
        y += 44;
      }

      // progress bar
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(64, height - 40, width - 128, 8);
      ctx.fillStyle = '#9bb0ff';
      ctx.fillRect(64, height - 40, (width - 128) * p, 8);

      now += 16;
      if (elapsed < durationMs) {
        requestAnimationFrame(drawFrame);
      }
    };

    await new Promise<void>((resolve) => {
      const raf = () => {
        const elapsed = performance.now() - start;
        if (elapsed >= durationMs) return resolve();
        requestAnimationFrame(raf);
      };
      drawFrame();
      raf();
    });
  };

  for (let i = 0; i < segments.length; i++) {
    // Small 250ms fade between segments
    await renderSegment(segments[i], i);
    await new Promise((r) => setTimeout(r, 250));
  }

  recorder.stop();
  await done;
  const blob = new Blob(chunks, { type: 'video/webm' });
  return URL.createObjectURL(blob);
}
