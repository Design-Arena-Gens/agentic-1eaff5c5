export type PipedSearchItem = {
  url: string; // /watch?v=ID
  title: string;
  thumbnail: string;
  uploaderName?: string;
  uploaded?: number;
  duration?: number; // seconds
  views?: number;
};

export type AnalysisSource = {
  url: string;
  title: string;
  views?: number;
  durationSec?: number;
};

export type ScriptSegment = {
  title: string;
  text: string;
  durationSec: number;
};

export type AnalysisResponse = {
  topic: string;
  sources: AnalysisSource[];
  script: ScriptSegment[];
};
