"use client";

import { useCallback, useMemo, useRef, useState } from 'react';
import type { AnalysisResponse, ScriptSegment } from '@/lib/types';
import { renderAndRecord } from '@/lib/video/canvasRenderer';

export default function Page() {
  const [topic, setTopic] = useState('AI Tools for Students');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const totalDuration = useMemo(() => {
    if (!analysis) return 0;
    return analysis.script.reduce((sum, s) => sum + s.durationSec, 0);
  }, [analysis]);

  const onAnalyze = useCallback(async () => {
    setError(null);
    setVideoUrl(null);
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', { method: 'POST', body: JSON.stringify({ topic }) });
      if (!res.ok) throw new Error('Failed to analyze');
      const data: AnalysisResponse = await res.json();
      setAnalysis(data);
    } catch (e: any) {
      setError(e?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [topic]);

  const onGenerate = useCallback(async () => {
    if (!analysis) return;
    setError(null);
    setVideoUrl(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = await renderAndRecord(canvas, analysis.script, {
        width: 1280,
        height: 720,
        fps: 30
      });
      setVideoUrl(url);
    } catch (e: any) {
      setError(e?.message || 'Failed to generate video');
    }
  }, [analysis]);

  return (
    <div className="container">
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>YouTube Agent ? Auto Video Maker</h1>
      <p className="small" style={{ marginBottom: 20 }}>Describe your topic. I?ll study top videos and generate a slideshow video with captions.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <label className="label">Topic or Description</label>
        <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Best AI tools for students in 2025" />
        <div className="row" style={{ marginTop: 12 }}>
          <button className="primary" onClick={onAnalyze} disabled={loading}>{loading ? 'Analyzing?' : 'Analyze Topic'}</button>
          {analysis && (
            <>
              <button className="secondary" onClick={onGenerate}>Generate Video</button>
              <span className="badge">~{Math.round(totalDuration)}s</span>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: '#703a3a', background: '#1b1214' }}>
          <strong style={{ color: '#ff9b9b' }}>Error:</strong> {error}
        </div>
      )}

      <div className="grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Script</h3>
          {!analysis && <p className="small">Run analysis to generate an outline and script.</p>}
          {analysis && (
            <div>
              <p className="small" style={{ marginTop: 0 }}>
                Hook, 3-6 segments, and CTA synthesized from top results.
              </p>
              <pre>{analysis.script.map((s, i) => `${i + 1}. (${s.durationSec}s) ${s.title}\n${s.text}\n`).join('\n')}</pre>
              <hr />
              <h4 style={{ margin: 0 }}>Sources</h4>
              <ul>
                {analysis.sources.slice(0, 6).map((s, i) => (
                  <li key={i} className="small">
                    <a href={s.url} target="_blank" rel="noreferrer" style={{ color: '#9ec3ff' }}>{s.title}</a> ? {s.views?.toLocaleString?.() ?? '?'} views
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Video Preview & Export</h3>
          <canvas ref={canvasRef} width={1280} height={720} style={{ width: '100%', background: '#0c0f23', borderRadius: 8 }} />
          <p className="small">The canvas will render slides during export. Result is a .webm file.</p>
          {videoUrl && (
            <div className="row">
              <a className="primary" href={videoUrl} download={`video-${Date.now()}.webm`}>Download Video</a>
              <video src={videoUrl} controls style={{ width: '100%' }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
