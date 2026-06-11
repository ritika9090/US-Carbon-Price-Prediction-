import React, { useState, useEffect } from "react";
import { ScenarioInputs, ForecastResponse } from "./types";
import CarbonTrendChart from "./components/CarbonTrendChart";
import FootprintSimulator from "./components/FootprintSimulator";
import USPolicyDirectory from "./components/USPolicyDirectory";
import MarketAnalystChat from "./components/MarketAnalystChat";
import InfluenceFactors from "./components/InfluenceFactors";
import USReliabilityMap from "./components/USReliabilityMap";
import { 
  Building2, 
  TrendingUp, 
  Settings2, 
  FileText, 
  RotateCcw, 
  HelpCircle, 
  ShieldAlert, 
  Map, 
  Globe2, 
  CheckCircle2, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight,
  Calculator,
  Grid,
  Sliders,
  Cpu,
  Compass,
  History as HistoryIcon
} from "lucide-react";

// Baseline US Market Spot Indicators
const MARKET_SPOTS = [
  { id: "CCA" as const, ticker: "CCA Spot (California)", price: 41.50, change: 1.25, trend: "up", range: "$35.00 - $48.00" },
  { id: "WCA" as const, ticker: "WCA Spot (Washington)", price: 36.20, change: -0.85, trend: "down", range: "$28.00 - $63.00" },
  { id: "RGGI" as const, ticker: "RGGI Index (Northeast)", price: 18.90, change: 2.45, trend: "up", range: "$13.00 - $22.00" },
  { id: "VCM" as const, ticker: "VCM Premium Forestry", price: 8.50, change: 0.55, trend: "up", range: "$5.00 - $14.00" }
];

export default function App() {
  const [activeMarket, setActiveMarket] = useState<"CCA" | "WCA" | "RGGI" | "VCM">("CCA");
  
  // Model selection states
  const [selectedModel, setSelectedModel] = useState<"gemini" | "arima" | "lstm">("gemini");
  
  // Custom model parameters
  const [arimaP, setArimaP] = useState<number>(3); // Autoregressive order (range 1-5)
  const [arimaD, setArimaD] = useState<number>(1); // Integration / Differencing degree (range 0-2)
  const [lstmComplexity, setLstmComplexity] = useState<number>(64); // Neural Cell depth (range 32-128)
  const [lstmEpochs, setLstmEpochs] = useState<number>(150); // Gradient training epochs (range 50-300)
  
  // Forecast Custom simulation configurations
  const [scenario, setScenario] = useState<ScenarioInputs>({
    policyStringency: "benchmark",
    economicGrowth: "benchmark",
    cleanTechAdoption: "standard",
    federalTaxPolicy: "none"
  });

  const [forecastResult, setForecastResult] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Simple Markdown Parser for the AI Output Narrative
  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="text-[#0D9488] font-bold">{part}</strong>;
      }
      return part;
    });
  };

  const renderMarkdownText = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        return (
          <li key={idx} className="ml-4 list-disc text-[#4A4C50] my-1 leading-relaxed text-xs">
            {parseBoldText(trimmed.substring(2))}
          </li>
        );
      }
      if (trimmed.startsWith("### ")) {
        return (
          <h4 key={idx} className="text-[#1A1C1E] font-bold text-xs mt-3 mb-1.5 flex items-center gap-1.5 border-b border-[#DDE2E5] pb-1">
            {parseBoldText(trimmed.substring(4))}
          </h4>
        );
      }
      if (trimmed.startsWith("## ")) {
        return (
          <h3 key={idx} className="text-[#1A1C1E] font-bold text-sm mt-4 mb-2">
            {parseBoldText(trimmed.substring(3))}
          </h3>
        );
      }
      if (trimmed) {
        return (
          <p key={idx} className="text-[#4A4C50] leading-relaxed mb-2 text-xs">
            {parseBoldText(trimmed)}
          </p>
        );
      }
      return <div key={idx} className="h-1.5" />;
    });
  };

  // Run the API call for carbon price simulation forecast
  const simulateAI_Forecast = async (options = scenario) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/forecast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(options)
      });
      if (!response.ok) {
        throw new Error("Unable to obtain custom forecasting results.");
      }
      const data = await response.json();
      setForecastResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage("The forecasting model is temporarily unavailable. Local indices will remain operational.");
    } finally {
      setIsLoading(false);
    }
  };

  // Load benchmark forecast on Mount to populate the dashboard nicely
  useEffect(() => {
    simulateAI_Forecast();
  }, []);

  const handleScenarioChange = (key: keyof ScenarioInputs, value: any) => {
    setScenario(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const resetToBaseline = () => {
    const baseline: ScenarioInputs = {
      policyStringency: "benchmark",
      economicGrowth: "benchmark",
      cleanTechAdoption: "standard",
      federalTaxPolicy: "none"
    };
    setScenario(baseline);
    simulateAI_Forecast(baseline);
  };

  return (
    <div className="bg-[#F1F3F5] min-h-screen text-[#1A1C1E] font-sans flex flex-col antialiased selection:bg-[#0D9488] selection:text-white" id="root-viewport">
      
      {/* Header and top banner, elegant Swiss corporate aesthetics */}
      <header className="border-b border-[#DDE2E5] bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#0D9488] rounded flex items-center justify-center">
              <Globe2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight uppercase text-[#1A1C1E]">
                Carbon<span className="text-[#0D9488]">Predict</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded text-[#0D9488] bg-[#CCFBF1] border border-[#99F6E4] ml-2">
                  Forecast Engine v1.8
                </span>
              </span>
              <p className="text-[#6B7280] text-xs font-semibold mt-0.5 uppercase tracking-wide">
                Interactive compliance simulation & voluntary carbon markets advisor for the United States
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="text-right">
              <span className="text-[#6B7280] block font-bold uppercase text-[10px]">Analysis Environment</span>
              <span className="text-[#10B981] font-mono font-bold flex items-center justify-end gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981] inline-block animate-pulse"></span>
                Standard Baseline Models Active
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Real-time Ticker / Clickable selectors for the underlying focus-market */}
      <section className="bg-white border-b border-[#DDE2E5] p-2 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 py-1">
            {MARKET_SPOTS.map((market) => (
              <button
                key={market.id}
                id={`ticker-${market.id}`}
                onClick={() => setActiveMarket(market.id)}
                className={`flex items-center justify-between p-2.5 rounded-lg border transition-all text-left cursor-pointer ${
                  activeMarket === market.id
                    ? "bg-[#CCFBF1]/20 border-[#0D9488] border-2 shadow-sm text-[#1A1C1E]"
                    : "bg-[#F1F3F5] border-[#DDE2E5] text-[#4A4C50] hover:bg-[#E2E8F0]"
                }`}
              >
                <div>
                  <span className="font-mono text-[10px] font-bold block text-[#6B7280] uppercase tracking-wider">{market.ticker}</span>
                  <strong className="text-base text-[#1A1C1E] font-mono tracking-tight mt-0.5 block">
                    ${market.price.toFixed(2)}
                  </strong>
                </div>
                <div className="text-right">
                  <span className="text-[10px] leading-none block text-[#6B7280] font-bold uppercase">2026 Spot</span>
                  <span className={`inline-flex items-center text-xs font-bold leading-none mt-1 font-mono ${
                    market.trend === "up" ? "text-[#10B981]" : "text-[#0891b2]"
                  }`}>
                    {market.trend === "up" ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                    {market.change > 0 ? "+" : ""}{market.change.toFixed(2)}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Alerts / Error Messages */}
        {errorMessage && (
          <div className="bg-[#FFF5F5] border border-[#FEB2B2] text-[#C53030] text-xs p-3.5 rounded-lg flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Top Split Frame: Left is interactive historical chart, Right is Simulation controls & AI results */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column 1 & 2: Primary Visualizers & Chart */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-[#DDE2E5] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4 border-b border-[#DDE2E5] pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#0D9488]" />
                  <h2 className="text-lg font-bold text-[#1A1C1E] uppercase tracking-tight">US Carbon Price Projection & Historicals</h2>
                </div>
                <div className="flex items-center gap-1.5 bg-[#F1F3F5] p-1 rounded border border-[#DDE2E5]">
                  {["CCA", "WCA", "RGGI", "VCM"].map((tag) => (
                    <button
                      key={tag}
                      id={`market-tab-${tag}`}
                      onClick={() => setActiveMarket(tag as any)}
                      className={`px-3 py-1 text-xs font-bold rounded cursor-pointer transition-all ${
                        activeMarket === tag
                          ? "bg-[#0D9488] text-white shadow-sm"
                          : "text-[#4A4C50] hover:text-[#1A1C1E] hover:bg-[#E2E8F0]"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Central Trend Chart Component */}
              <CarbonTrendChart 
                activeMarket={activeMarket} 
                forecastData={forecastResult} 
                selectedModel={selectedModel}
                arimaP={arimaP}
                arimaD={arimaD}
                lstmComplexity={lstmComplexity}
                lstmEpochs={lstmEpochs}
              />
            </div>

            {/* Prediction Engine Model Selector & Parameter Controls */}
            <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="prediction-engine-selector-card">
              <div className="flex items-center gap-2 mb-3.5 border-b border-[#DDE2E5] pb-2.5">
                <Cpu className="w-5 h-5 text-[#0D9488]" />
                <div>
                  <h3 className="text-sm font-extrabold text-[#1A1C1E] uppercase tracking-tight">Prediction Model Calibration Board</h3>
                  <p className="text-[10px] text-[#6B7280] font-bold uppercase">Select prediction engines and adjust local parameter structures</p>
                </div>
              </div>

              {/* Model Choice Segment Tabs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-4">
                <button
                  id="model-select-gemini"
                  onClick={() => setSelectedModel("gemini")}
                  className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                    selectedModel === "gemini"
                      ? "bg-[#CCFBF1]/20 border-[#0D9488] border-2 shadow-sm text-[#1A1C1E]"
                      : "bg-[#F8FAFB] border-[#DDE2E5] text-[#4A4C50] hover:bg-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-tight">
                    <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
                    Gemini AI Macro
                  </div>
                  <p className="text-[10px] text-[#6B7280] mt-1 leading-snug">
                    Scenario-driven macro regression via generative deep neural intelligence.
                  </p>
                </button>

                <button
                  id="model-select-arima"
                  onClick={() => setSelectedModel("arima")}
                  className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                    selectedModel === "arima"
                      ? "bg-[#CCFBF1]/20 border-[#0D9488] border-2 shadow-sm text-[#1A1C1E]"
                      : "bg-[#F8FAFB] border-[#DDE2E5] text-[#4A4C50] hover:bg-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-tight">
                    <Sliders className="w-3.5 h-3.5 text-blue-600" />
                    ARIMA Time-Series
                  </div>
                  <p className="text-[10px] text-[#6B7280] mt-1 leading-snug">
                    Autoregressive integrated moving averages for linear trends and drift.
                  </p>
                </button>

                <button
                  id="model-select-lstm"
                  onClick={() => setSelectedModel("lstm")}
                  className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                    selectedModel === "lstm"
                      ? "bg-[#CCFBF1]/20 border-[#0D9488] border-2 shadow-sm text-[#1A1C1E]"
                      : "bg-[#F8FAFB] border-[#DDE2E5] text-[#4A4C50] hover:bg-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-tight">
                    <HistoryIcon className="w-3.5 h-3.5 text-violet-600" />
                    LSTM Neural Net
                  </div>
                  <p className="text-[10px] text-[#6B7280] mt-1 leading-snug">
                    Long Short-Term Memory network capturing non-linear fluctuations.
                  </p>
                </button>
              </div>

              {/* Parameter Adjuster Sliders Slates */}
              <div className="bg-[#F8FAFB] border border-[#DDE2E5] rounded-xl p-4">
                {selectedModel === "gemini" && (
                  <div className="text-xs text-[#4A4C50] leading-relaxed flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <strong>Deep Generative ML Model Active:</strong> Projections update dynamically matching policies of state bounds. 
                      <p className="mt-1.5 text-[11px] text-[#6B7280]">
                        Use the <strong>AI Macro Simulator</strong> panel in the sidebar to adjust climatic stringency, GDP growth, or federal taxes, then hit "Compute Forecast" to push outputs directly onto this trend.
                      </p>
                    </div>
                  </div>
                )}

                {selectedModel === "arima" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1A1C1E] uppercase tracking-tight">ARIMA Parameter Controls</span>
                      <span className="bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">
                        Statistical Engine
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Parameter p */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] uppercase font-extrabold text-[#4A4C50]" htmlFor="slider-arima-p">
                            Autoregressive Lag (p)
                          </label>
                          <span className="text-xs font-bold font-mono text-[#0D9488] bg-white px-1.5 py-0.2 rounded border border-[#DDE2E5]">
                            {arimaP}
                          </span>
                        </div>
                        <input
                          type="range"
                          id="slider-arima-p"
                          min="1"
                          max="5"
                          step="1"
                          value={arimaP}
                          onChange={(e) => setArimaP(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#0D9488]"
                        />
                        <p className="text-[9px] text-[#6B7280] mt-1">
                          Higher values increase the forecast dependency on recent historical momentum bounds.
                        </p>
                      </div>

                      {/* Parameter d */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] uppercase font-extrabold text-[#4A4C50]" htmlFor="slider-arima-d">
                            Differencing Index (d)
                          </label>
                          <span className="text-xs font-bold font-mono text-[#0D9488] bg-white px-1.5 py-0.2 rounded border border-[#DDE2E5]">
                            {arimaD}
                          </span>
                        </div>
                        <input
                          type="range"
                          id="slider-arima-d"
                          min="0"
                          max="2"
                          step="1"
                          value={arimaD}
                          onChange={(e) => setArimaD(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#0D9488]"
                        />
                        <p className="text-[9px] text-[#6B7280] mt-1">
                          Controls structural stationarity. Higher values add a progressive linear upward drift.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedModel === "lstm" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1A1C1E] uppercase tracking-tight">LSTM Neural Network Calibration</span>
                      <span className="bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">
                        Recurrent Net (RNN)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Parameter Complexity */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] uppercase font-extrabold text-[#4A4C50]" htmlFor="slider-lstm-cells">
                            Hidden Complexity (Cells)
                          </label>
                          <span className="text-xs font-bold font-mono text-[#0D9488] bg-white px-1.5 py-0.2 rounded border border-[#DDE2E5]">
                            {lstmComplexity} Units
                          </span>
                        </div>
                        <input
                          type="range"
                          id="slider-lstm-cells"
                          min="32"
                          max="128"
                          step="16"
                          value={lstmComplexity}
                          onChange={(e) => setLstmComplexity(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#0D9488]"
                        />
                        <p className="text-[9px] text-[#6B7280] mt-1">
                          Adjusts the depth of memory cells. More cells resolve highly complex non-linear oscillations.
                        </p>
                      </div>

                      {/* Parameter Epochs */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] uppercase font-extrabold text-[#4A4C50]" htmlFor="slider-lstm-epochs">
                            Backpropagation Epochs
                          </label>
                          <span className="text-xs font-bold font-mono text-[#0D9488] bg-white px-1.5 py-0.2 rounded border border-[#DDE2E5]">
                            {lstmEpochs} Loop Runs
                          </span>
                        </div>
                        <input
                          type="range"
                          id="slider-lstm-epochs"
                          min="50"
                          max="300"
                          step="25"
                          value={lstmEpochs}
                          onChange={(e) => setLstmEpochs(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#0D9488]"
                        />
                        <p className="text-[9px] text-[#6B7280] mt-1">
                          Optimizes weights. Higher numbers increase overall calibration confidence and trend alignment.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive US Reliability Map Assessment */}
            <USReliabilityMap />

            {/* Key US Market Influencing Factors */}
            <InfluenceFactors />

            {/* Footprint liability calculator */}
            <FootprintSimulator forecastData={forecastResult} />

            {/* US Regional Policy Directory Sheet */}
            <USPolicyDirectory />
          </div>

          {/* Column 3: Forecast Simulator controller, AI Results & Live advisor chat sidebar */}
          <div className="space-y-6">
            
            {/* Simulation parameters controller card */}
            <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="simulation-controller">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Settings2 className="w-5 h-5 text-[#0D9488]" />
                  <h2 className="text-base font-bold text-[#1A1C1E] uppercase tracking-tight">AI Macro Simulator</h2>
                </div>
                <button
                  id="btn-reset-scenario"
                  onClick={resetToBaseline}
                  className="text-[11px] text-[#4A4C50] hover:bg-[#E2E8F0] flex items-center gap-1 bg-[#F1F3F5] px-2.5 py-1 rounded border border-[#DDE2E5] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <p className="text-[#6B7280] text-xs font-medium mb-4">
                Manipulate regional climatic variables, clean tech innovations, and federal policies to forecast pricing transitions.
              </p>

              {/* Options selectors */}
              <div className="space-y-4">
                
                {/* Parameter 1 */}
                <div>
                  <label className="block text-[#4A4C50] text-[10px] uppercase font-bold mb-1.5" htmlFor="select-policy">
                    Direct Policy Constraint
                  </label>
                  <select
                    id="select-policy"
                    value={scenario.policyStringency}
                    onChange={(e) => handleScenarioChange("policyStringency", e.target.value)}
                    className="w-full bg-white border border-[#DDE2E5] rounded-lg p-2.5 text-[#1A1C1E] text-xs focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
                  >
                    <option value="lax">Lax (Loose caps, excess supply)</option>
                    <option value="benchmark">Benchmark (Gradual ratcheting)</option>
                    <option value="high">High Stringency (Rapid tightening)</option>
                  </select>
                </div>

                {/* Parameter 2 */}
                <div>
                  <label className="block text-[#4A4C50] text-[10px] uppercase font-bold mb-1.5" htmlFor="select-growth">
                    Economic & Energy Growth
                  </label>
                  <select
                    id="select-growth"
                    value={scenario.economicGrowth}
                    onChange={(e) => handleScenarioChange("economicGrowth", e.target.value)}
                    className="w-full bg-white border border-[#DDE2E5] rounded-lg p-2.5 text-[#1A1C1E] text-xs focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
                  >
                    <option value="recession">Recession (Weak industrial demand)</option>
                    <option value="benchmark">Benchmark (Stable 2.2% GDP)</option>
                    <option value="high">High Growth (Intensified fuel usage)</option>
                  </select>
                </div>

                {/* Parameter 3 */}
                <div>
                  <label className="block text-[#4A4C50] text-[10px] uppercase font-bold mb-1.5" htmlFor="select-tech">
                    Clean Tech Transition Speed
                  </label>
                  <select
                    id="select-tech"
                    value={scenario.cleanTechAdoption}
                    onChange={(e) => handleScenarioChange("cleanTechAdoption", e.target.value)}
                    className="w-full bg-white border border-[#DDE2E5] rounded-lg p-2.5 text-[#1A1C1E] text-xs focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
                  >
                    <option value="fossil">Fossil Reliance (Delayed transition)</option>
                    <option value="standard">Standard (Moderate grid progression)</option>
                    <option value="disruptive">Disruptive (SMRs, direct air capture)</option>
                  </select>
                </div>

                {/* Parameter 4 */}
                <div>
                  <label className="block text-[#4A4C50] text-[10px] uppercase font-bold mb-1.5" htmlFor="select-federal">
                    Federal Policy Overlay
                  </label>
                  <select
                    id="select-federal"
                    value={scenario.federalTaxPolicy}
                    onChange={(e) => handleScenarioChange("federalTaxPolicy", e.target.value)}
                    className="w-full bg-white border border-[#DDE2E5] rounded-lg p-2.5 text-[#1A1C1E] text-xs focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
                  >
                    <option value="none">No Federal Intervention</option>
                    <option value="subsidy">Carbon Removal Subsidies (45Q update)</option>
                    <option value="tax">National Carbon Fee Benchmark ($25/t floor)</option>
                  </select>
                </div>

                {/* Simulation trigger */}
                <button
                  id="btn-trigger-forecast"
                  disabled={isLoading}
                  onClick={() => simulateAI_Forecast()}
                  className="w-full bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-40 text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-colors mt-4"
                >
                  {isLoading ? (
                    <span>Integrating Climate Parameters...</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#99F6E4]" />
                      <span>Compute Dynamic AI Forecast</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Simulated Output Report card */}
            {forecastResult && (
              <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="ai-report-card">
                <div className="flex items-center gap-2.5 mb-3.5">
                  <FileText className="w-5 h-5 text-[#0D9488]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#1A1C1E] uppercase tracking-tight">AI Macro Policy Report</h3>
                    <span className="text-[10px] text-[#0D9488] font-bold uppercase font-mono tracking-wider block mt-0.5">
                      Confidence Index: {forecastResult.confidence}
                    </span>
                  </div>
                </div>

                <div className="bg-[#F1F3F5] p-3.5 border border-[#DDE2E5] rounded-lg text-xs space-y-3.5">
                  <div>
                    <span className="text-[#6B7280] text-[10px] uppercase font-bold block">Primary Pricing Pivot</span>
                    <p className="text-[#1A1C1E] font-bold mt-0.5">{forecastResult.primaryDriver}</p>
                  </div>

                  <div className="text-[#4A4C50] leading-relaxed border-t border-[#DDE2E5] pt-2.5 text-xs">
                    {renderMarkdownText(forecastResult.narrative)}
                  </div>

                  <div className="text-[10px] text-[#6B7280] italic leading-snug border-t border-[#DDE2E5] pt-2 font-mono">
                    {forecastResult.disclaimer}
                  </div>
                </div>
              </div>
            )}

            {/* Market advisor chat panel */}
            <MarketAnalystChat />

          </div>
        </div>
      </main>

      {/* Footer and documentation anchors */}
      <footer className="bg-white border-t border-[#DDE2E5] py-6 text-xs text-[#6B7280] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p>
            US Carbon price database includes historical allowances corresponding strictly to CA Air Resources Board (ARB), Washington Ecology Department, and RGGI Inc. auction clearing values.
          </p>
          <p>© 2026 ClimateMacro Trading Systems Inc. All climate prediction parameters are simulated via advanced AI reasoning models.</p>
        </div>
      </footer>
    </div>
  );
}
