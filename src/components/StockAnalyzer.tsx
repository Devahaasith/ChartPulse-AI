import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UploadCloud, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Search, 
  BrainCircuit, 
  Target, 
  Layers,
  AlertCircle,
  BarChart3,
  ChevronRight,
  RefreshCw,
  History,
  Copy,
  Split,
  X
} from 'lucide-react';
import { analyzeStockChart } from '../services/gemini';
import { AnalysisResult } from '../types';

export default function StockAnalyzer() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<string[]>([]);
  const [symbol, setSymbol] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<{ data: string; mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setPreview(reader.result as string);
        setImageData({ data: base64, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!imageData && !symbol) {
      setError("Please upload a chart or enter a stock symbol.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeStockChart(imageData || undefined, symbol || undefined);
      const enrichedData = {
        ...data,
        id: Math.random().toString(36).substring(7),
        timestamp: Date.now()
      };
      setResult(enrichedData);
      setHistory(prev => [enrichedData, ...prev].slice(0, 5));
    } catch (err) {
      setError("Failed to analyze chart. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleComparison = (id: string) => {
    setSelectedForComparison(prev => {
      if (prev.includes(id)) return prev.filter(i => i !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedResults = history.filter(h => selectedForComparison.includes(h.id));

  const getPredictionColor = (p: string) => {
    switch (p) {
      case 'bullish': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30';
      case 'bearish': return 'text-rose-500 bg-rose-500/10 border-rose-500/30';
      default: return 'text-amber-500 bg-amber-500/10 border-amber-500/30';
    }
  };

  const getPredictionIcon = (p: string) => {
    switch (p) {
      case 'bullish': return <TrendingUp className="w-6 h-6" />;
      case 'bearish': return <TrendingDown className="w-6 h-6" />;
      default: return <Minus className="w-6 h-6" />;
    }
  };

  const AnalysisCard = ({ res, isSmall = false }: { res: AnalysisResult, isSmall?: boolean }) => (
    <div className={`space-y-8 ${isSmall ? 'scale-95' : ''}`}>
      {/* Hero Prediction */}
      <div className={`flex flex-col ${isSmall ? 'gap-4' : 'lg:flex-row lg:items-end lg:gap-8'} justify-between items-start`}>
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest italic">Prediction Strategy</p>
          <h2 className={`${isSmall ? 'text-5xl' : 'text-giant'} uppercase ${
            res.prediction === 'bullish' ? 'text-emerald-500 shadow-[0_0_60px_rgba(16,185,129,0.1)]' : 
            res.prediction === 'bearish' ? 'text-rose-500 shadow-[0_0_60px_rgba(244,63,94,0.1)]' : 
            'text-amber-500'
          }`}>
            {res.prediction === 'bullish' ? 'UP' : res.prediction === 'bearish' ? 'DOWN' : 'SIDE'}
          </h2>
        </div>
        <div className={`flex flex-col ${isSmall ? 'items-start' : 'items-end'} gap-2 text-right`}>
          <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest">Confidence Rating</p>
          <div className={`${isSmall ? 'text-4xl' : 'text-6xl'} font-black font-mono italic text-white tracking-tighter`}>
            {res.confidence}%
          </div>
          <div className="w-full lg:w-48 h-2 bg-zinc-900 flex items-center">
            <div className={`h-full ${res.prediction === 'bullish' ? 'bg-emerald-500' : res.prediction === 'bearish' ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${res.confidence}%` }}></div>
          </div>
        </div>
      </div>

      {/* Summary Block */}
      <div className="p-6 border-l-4 border-white bg-zinc-900/40 relative overflow-hidden group">
         <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-4 italic">Analysis Intelligence {res.symbol}</p>
         <p className={`${isSmall ? 'text-lg' : 'text-2xl'} font-semibold leading-tight text-white`}>
           {res.summary}
         </p>
      </div>

      {/* Details Grid */}
      <div className={`grid grid-cols-1 ${isSmall ? '' : 'md:grid-cols-2'} gap-8`}>
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b grid-line pb-2">
            <h3 className="text-xs font-black uppercase tracking-widest font-mono">Diagnosis</h3>
            <div className="w-1 h-1 bg-white"></div>
          </div>
          <div className="space-y-2">
            {res.technicalDetails.labels.map((label, idx) => (
              <div key={idx} className="flex items-center justify-between group">
                <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">{label}</span>
                <span className="text-[10px] text-white font-mono font-bold">{res.technicalDetails.values[idx]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between border-b grid-line pb-2">
            <h3 className="text-xs font-black uppercase tracking-widest font-mono">Boundaries</h3>
            <div className="w-1 h-1 bg-white"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-[9px] text-emerald-500 uppercase font-bold tracking-widest">Support</p>
              {res.keyLevels.support.map((val, i) => (
                <div key={i} className="text-[10px] font-mono text-zinc-300 border border-zinc-800 p-1">
                  {val}
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <p className="text-[9px] text-rose-500 uppercase font-bold tracking-widest">Resistance</p>
              {res.keyLevels.resistance.map((val, i) => (
                <div key={i} className="text-[10px] font-mono text-zinc-300 border border-zinc-800 p-1">
                  {val}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Trend Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4 border-y grid-line">
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest italic">Expected Duration</p>
          <p className="text-sm font-bold text-white uppercase tracking-tight">{res.expectedDuration}</p>
        </div>
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest italic">Reversal Warning Markers</p>
          <div className="flex flex-wrap gap-2">
            {res.reversalIndicators.map((indicator, idx) => (
              <span key={idx} className="text-[9px] px-2 py-0.5 border border-rose-500/30 bg-rose-500/5 text-rose-500 uppercase font-bold tracking-wider">
                {indicator}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendation Terminal */}
      <div className="border border-zinc-800 p-6 group hover:border-white transition-colors duration-500 cursor-default">
        <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-[0.5em] mb-2 group-hover:text-white">Instruction</p>
        <div className={`${isSmall ? 'text-2xl' : 'text-4xl'} font-black uppercase tracking-tighter text-white flex items-center justify-between group-hover:italic transition-all`}>
          {res.recommendation}
          {!isSmall && <ChevronRight className="w-8 h-8" />}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5] font-sans selection:bg-emerald-500/30 selection:text-emerald-200 border-[12px] border-[#18181B]">
      {/* Grid Background Pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-20" 
           style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '100px 100px' }}></div>
      
      <div className="relative z-10 p-8 flex flex-col min-h-[calc(100vh-24px)]">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b grid-line pb-6 mb-8">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 font-bold">ChartPulse Protocol v4.02</p>
            <h1 className="text-4xl font-black tracking-tight uppercase">CHARTPULSE<span className="text-zinc-600">.AI</span></h1>
          </div>
          <div className="mt-4 md:mt-0 md:text-right">
            <div className="font-mono text-xs text-zinc-400 uppercase tracking-widest">MARKET STATUS: ACTIVE</div>
            <div className="text-xl font-bold font-mono tracking-tighter">{symbol ? `TICKER: ${symbol.toUpperCase()}` : 'TERMINAL READY'}</div>
          </div>
        </header>

        <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Controls Column */}
          <div className="lg:col-span-4 flex flex-col space-y-8">
            <section className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Input Source</p>
                <div className="h-1 w-12 bg-white"></div>
              </div>

              <div className="space-y-4">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-none p-10 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${preview ? 'border-white bg-white/5' : 'border-zinc-800 hover:border-zinc-500 bg-black'}`}
                >
                  {preview ? (
                    <img src={preview} alt="Preview" className="w-full max-h-48 object-contain" />
                  ) : (
                    <>
                      <UploadCloud className="w-10 h-10 text-zinc-700" />
                      <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Drop Chart Fragment</p>
                    </>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                </div>

                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                  <input 
                    type="text" 
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    placeholder="SCAN TICKER..."
                    className="w-full bg-black border border-zinc-800 rounded-none py-4 pl-12 pr-4 text-sm font-mono focus:outline-none focus:border-white transition-all text-white uppercase placeholder:text-zinc-700"
                  />
                </div>

                <button 
                  onClick={runAnalysis}
                  disabled={loading}
                  className="w-full py-6 border-2 border-white hover:bg-white hover:text-black transition-colors duration-300 uppercase text-xs font-black tracking-[0.5em] disabled:border-zinc-800 disabled:text-zinc-800 disabled:hover:bg-transparent"
                >
                  {loading ? (
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    "Initialize Analysis"
                  )}
                </button>
              </div>
            </section>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 p-4 text-rose-500 text-[10px] font-mono uppercase tracking-widest flex items-center gap-3">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <section className="border-t grid-line pt-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest flex items-center gap-2">
                  <History className="w-3 h-3" /> Recent Session
                </p>
                {history.length > 1 && (
                  <button 
                    onClick={() => setComparisonMode(!comparisonMode)}
                    className={`text-[9px] uppercase font-bold tracking-widest px-2 py-1 border transition-colors ${comparisonMode ? 'bg-white text-black border-white' : 'text-zinc-500 border-zinc-800 hover:border-zinc-500'}`}
                  >
                    {comparisonMode ? 'Exit Compare' : 'Compare Mode'}
                  </button>
                )}
              </div>
              
              <div className="space-y-2">
                {history.map((h, i) => (
                  <div 
                    key={h.id}
                    onClick={() => {
                      if (comparisonMode) {
                        toggleComparison(h.id);
                      } else {
                        setResult(h);
                      }
                    }}
                    className={`p-3 border cursor-pointer transition-all flex items-center justify-between group ${
                      (comparisonMode && selectedForComparison.includes(h.id)) ? 'border-white bg-white/5' : 
                      (!comparisonMode && result?.id === h.id) ? 'border-zinc-400 bg-zinc-900' : 'border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-1 h-8 ${h.prediction === 'bullish' ? 'bg-emerald-500' : h.prediction === 'bearish' ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                      <div>
                        <p className="text-xs font-black text-white">{h.symbol}</p>
                        <p className="text-[9px] text-zinc-500 font-mono italic">
                          {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    {comparisonMode ? (
                      <div className={`w-4 h-4 border flex items-center justify-center ${selectedForComparison.includes(h.id) ? 'bg-white' : 'border-zinc-700'}`}>
                        {selectedForComparison.includes(h.id) && <X className="w-3 h-3 text-black" />}
                      </div>
                    ) : (
                      <ChevronRight className={`w-3 h-3 text-zinc-700 group-hover:text-white transition-colors ${result?.id === h.id ? 'text-white' : ''}`} />
                    )}
                  </div>
                ))}
                {history.length === 0 && (
                  <p className="text-[9px] text-zinc-700 uppercase font-bold italic py-4">No data cached in current session.</p>
                )}
              </div>
            </section>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8 border-l grid-line pl-0 lg:pl-12">
            <AnimatePresence mode="wait">
              {comparisonMode && selectedForComparison.length > 0 ? (
                <motion.div 
                  key="comparison"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-12"
                >
                  <div className="flex items-center justify-between border-b grid-line pb-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-[0.3em]">Module: Parallel Analysis</p>
                      <h2 className="text-2xl font-black uppercase tracking-tight">Technical Comparison</h2>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[9px] text-zinc-600 uppercase font-mono">Sample Size</p>
                        <p className="text-xl font-bold font-mono">{comparedResults.length} / 2</p>
                      </div>
                      <button 
                        onClick={() => { setComparisonMode(false); setSelectedForComparison([]); }}
                        className="p-2 border border-zinc-800 hover:border-white transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {comparedResults.length < 2 ? (
                    <div className="h-64 border border-dashed border-zinc-800 flex flex-col items-center justify-center text-center p-8">
                       <Split className="w-10 h-10 text-zinc-800 mb-4" />
                       <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest">Select another node from history to initialize split-view</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 divide-x grid-line">
                      {comparedResults.map(res => (
                        <div key={res.id} className="first:pr-0 md:first:pr-6 last:pl-0 md:last:pl-6">
                           <AnalysisCard res={res} isSmall />
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <>
                  {!result && !loading && (
                    <motion.div 
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-8 py-20"
                    >
                      <div className="text-giant text-zinc-900 select-none">WAITING</div>
                      <p className="text-zinc-600 text-[10px] uppercase font-mono tracking-[0.3em] max-w-sm">
                        Feed chart data or ticker symbols to engage the predictive engine and generate technical insights.
                      </p>
                    </motion.div>
                  )}

                  {loading && (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-8 py-20"
                    >
                      <div className="text-giant text-white animate-pulse uppercase">SCANNING</div>
                      <div className="flex gap-2">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="w-2 h-2 bg-white animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
                        ))}
                      </div>
                      <p className="text-zinc-500 text-[10px] uppercase font-mono tracking-[0.3em]">
                        Decrypting patterns / Identifying trendlines / Calculating RSI...
                      </p>
                    </motion.div>
                  )}

                  {result && !loading && (
                    <motion.div 
                      key="result"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-12 pb-12"
                    >
                      <AnalysisCard res={result} />

                      <div className="flex justify-center gap-4 pt-8">
                         <button 
                          onClick={() => {
                            setResult(null);
                            setPreview(null);
                            setImageData(null);
                            setSymbol('');
                          }}
                          className="px-8 py-2 border border-zinc-800 text-zinc-600 hover:text-white hover:border-zinc-400 transition-all text-[10px] font-mono uppercase tracking-[0.4em]"
                         >
                           Reset Session
                         </button>
                         {history.length > 1 && (
                           <button 
                            onClick={() => {
                              setComparisonMode(true);
                              setSelectedForComparison([result.id]);
                            }}
                            className="px-8 py-2 border border-zinc-800 text-zinc-600 hover:text-emerald-500 hover:border-emerald-500/50 transition-all text-[10px] font-mono uppercase tracking-[0.4em] flex items-center gap-2"
                           >
                             <Split className="w-3 h-3" /> Compare
                           </button>
                         )}
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </AnimatePresence>
          </div>
        </main>

        <footer className="mt-auto flex flex-col md:flex-row justify-between items-center text-[10px] text-zinc-600 font-medium pt-8 border-t grid-line gap-4">
          <p className="uppercase tracking-widest italic">CHARTPULSE TERMINAL // REAL-TIME DATA PIPELINE ACTIVE</p>
          <div className="flex flex-wrap justify-center gap-8 uppercase font-bold tracking-widest">
            <span>Latency: 14ms</span>
            <span className="text-emerald-500">Encrypted</span>
            <span>User: Dad_Investor_01</span>
          </div>
        </footer>
      </div>
    </div>
  );

}
