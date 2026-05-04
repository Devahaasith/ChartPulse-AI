export interface AnalysisResult {
  id: string;
  timestamp: number;
  symbol: string;
  prediction: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  summary: string;
  technicalDetails: {
    labels: string[];
    values: string[];
  };
  recommendation: string;
  keyLevels: {
    support: string[];
    resistance: string[];
  };
  expectedDuration: string;
  reversalIndicators: string[];
}

export interface ChartInfo {
  name: string;
  lastPrice: string;
  change: string;
  changePercent: string;
}
