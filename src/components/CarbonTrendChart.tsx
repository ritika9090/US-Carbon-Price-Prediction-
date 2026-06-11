import React, { useState, useRef } from "react";
import { ForecastResponse } from "../types";
import { HISTORICAL_WEEKLY_SERIES, WeeklyPricePoint } from "../data/historicalPrices";
import { 
  History as HistoryIcon, 
  Orbit, 
  Sparkles, 
  TrendingUp, 
  Info,
  Sliders,
  Database
} from "lucide-react";

interface ChartProps {
  activeMarket: "CCA" | "WCA" | "RGGI" | "VCM";
  forecastData: ForecastResponse | null;
  selectedModel: "gemini" | "arima" | "lstm";
  // ARIMA parameters
  arimaP: number; // 1-5
  arimaD: number; // 0-2
  // LSTM parameters
  lstmComplexity: number; // 32-128
  lstmEpochs: number; // 50-300
}

// Fixed 7-year baseline historical anchors (2020 - 2026) for the Projections View
const DEFAULTS_HISTORICAL_ANNUAL: Record<string, { year: number; price: number }[]> = {
  CCA: [
    { year: 2020, price: 17.80 },
    { year: 2021, price: 21.20 },
    { year: 2022, price: 28.50 },
    { year: 2023, price: 33.40 },
    { year: 2024, price: 39.50 },
    { year: 2025, price: 42.20 },
    { year: 2026, price: 41.50 }
  ],
  WCA: [
    { year: 2020, price: 22.00 },
    { year: 2021, price: 24.50 },
    { year: 2022, price: 31.00 },
    { year: 2023, price: 58.30 },
    { year: 2024, price: 32.40 },
    { year: 2025, price: 34.80 },
    { year: 2026, price: 36.20 }
  ],
  RGGI: [
    { year: 2020, price: 6.80 },
    { year: 2021, price: 9.30 },
    { year: 2022, price: 13.50 },
    { year: 2023, price: 14.20 },
    { year: 2024, price: 16.80 },
    { year: 2025, price: 18.50 },
    { year: 2026, price: 18.90 }
  ],
  VCM: [
    { year: 2020, price: 3.80 },
    { year: 2021, price: 5.20 },
    { year: 2022, price: 8.90 },
    { year: 2023, price: 7.40 },
    { year: 2024, price: 6.80 },
    { year: 2025, price: 7.90 },
    { year: 2026, price: 8.50 }
  ]
};

const MARKET_COLORS = {
  CCA: { line: "#0D9488", bg: "rgba(13,148,136,0.06)", dot: "#067468", accent: "#0D9488", textClass: "text-[#0D9488]" },
  WCA: { line: "#0891b2", bg: "rgba(8,145,178,0.06)", dot: "#0e7490", accent: "#0891b2", textClass: "text-[#0891b2]" },
  RGGI: { line: "#7c3aed", bg: "rgba(124,58,237,0.06)", dot: "#6d28d9", accent: "#7c3aed", textClass: "text-[#7c3aed]" },
  VCM: { line: "#d97706", bg: "rgba(217,119,6,0.06)", dot: "#b45309", accent: "#d97706", textClass: "text-[#d97706]" }
};

export default function CarbonTrendChart({
  activeMarket,
  forecastData,
  selectedModel,
  arimaP,
  arimaD,
  lstmComplexity,
  lstmEpochs
}: ChartProps) {
  // Chart View Tab: "projection" (2020-2030 overlay) vs "historical" (Past 5 years weekly time series)
  const [viewTab, setViewTab] = useState<"projection" | "historical">("projection");
  const [hoveredPoint, setHoveredPoint] = useState<{ year: number; price: number; isForecast: boolean } | null>(null);

  // Snapping cursor state for 5-Year dense weekly historical close
  const [snapWeeklyIdx, setSnapWeeklyIdx] = useState<number | null>(null);
  const svgWeeklyRef = useRef<SVGSVGElement | null>(null);

  const colors = MARKET_COLORS[activeMarket];

  // 1) RESOLVE PROJECTIONS MODE VALUES BASED ON USER'S SELECTOR & PARAMETERS
  const historyAnnual = DEFAULTS_HISTROLLER();
  function DEFAULTS_HISTROLLER() {
    return DEFAULTS_HISTORICAL_ANNUAL[activeMarket];
  }
  const currentActualPrice = historyAnnual[historyAnnual.length - 1].price;

  let futurePoints: { year: number; price: number }[] = [];

  if (selectedModel === "gemini") {
    // A. Gemini AI Mode (comes from server post simulation triggers or fallbacks)
    if (forecastData && forecastData.prices[activeMarket]) {
      const serverMarket = forecastData.prices[activeMarket];
      futurePoints.push({ year: 2026, price: serverMarket["2026"] });
      futurePoints.push({ year: 2027, price: serverMarket["2027"] });
      futurePoints.push({ year: 2028, price: serverMarket["2028"] });
      futurePoints.push({ year: 2030, price: serverMarket["2030"] });
    } else {
      // Rule-based proxy for Gemini
      const rate = activeMarket === "CCA" ? 1.05 : activeMarket === "WCA" ? 1.06 : activeMarket === "RGGI" ? 1.041 : 1.07;
      futurePoints.push({ year: 2026, price: currentActualPrice });
      futurePoints.push({ year: 2027, price: Math.round(currentActualPrice * rate * 10) / 10 });
      futurePoints.push({ year: 2028, price: Math.round(currentActualPrice * Math.pow(rate, 2) * 10) / 10 });
      futurePoints.push({ year: 2030, price: Math.round(currentActualPrice * Math.pow(rate, 4) * 10) / 10 });
    }
  } else if (selectedModel === "arima") {
    // B. ARIMA Mathematical Time-series simulation on client
    // p shifts scaling momentum, d shifts direct vertical trend slope
    const drift = activeMarket === "CCA" ? 0.05 : activeMarket === "WCA" ? 0.07 : activeMarket === "RGGI" ? 0.04 : 0.035;
    const baseSlope = (arimaP / 3) * drift + (arimaD * 0.02);
    
    // Compute projecting years with statistical limits
    const price2027 = currentActualPrice * (1 + baseSlope);
    const price2028 = price2027 * (1 + baseSlope * 1.05 - (arimaD * 0.01));
    const price2030 = price2028 * (1 + baseSlope * 1.8 + (arimaD * 0.02));

    futurePoints.push({ year: 2026, price: currentActualPrice });
    futurePoints.push({ year: 2027, price: Math.round(price2027 * 10) / 10 });
    futurePoints.push({ year: 2028, price: Math.round(price2028 * 10) / 10 });
    futurePoints.push({ year: 2030, price: Math.round(price2030 * 10) / 10 });
  } else {
    // C. LSTM Neural Network Simulator
    // lstmComplexity changes wave intensity, lstmEpochs dampens variance
    const trendBase = activeMarket === "CCA" ? 0.055 : activeMarket === "WCA" ? 0.06 : activeMarket === "RGGI" ? 0.045 : 0.05;
    
    // cyclic neural offsets
    const wave2027 = Math.sin(lstmEpochs / 40) * (lstmComplexity / 160);
    const wave2028 = Math.cos(lstmEpochs / 60) * (lstmComplexity / 140);
    const wave2030 = Math.sin(lstmEpochs / 100) * (lstmComplexity / 120);

    const price2027 = currentActualPrice * (1 + trendBase + wave2027);
    const price2028 = price2027 * (1 + trendBase * 0.95 + wave2028);
    const price2030 = price2028 * (1 + trendBase * 2.1 + wave2030);

    futurePoints.push({ year: 2026, price: currentActualPrice });
    futurePoints.push({ year: 2027, price: Math.round(price2027 * 10) / 10 });
    futurePoints.push({ year: 2028, price: Math.round(price2028 * 10) / 10 });
    futurePoints.push({ year: 2030, price: Math.round(price2030 * 10) / 10 });
  }

  const allProjectionPoints = [
    ...historyAnnual.map(p => ({ ...p, isForecast: false })),
    ...futurePoints.slice(1).map(p => ({ ...p, isForecast: true }))
  ];

  // SVG parameters
  const svgWidth = 740;
  const svgHeight = 350;
  const paddingLeft = 55;
  const paddingRight = 40;
  const paddingTop = 30;
  const paddingBottom = 45;

  // Projection coordinate mappings
  const maxProjPrice = Math.max(...allProjectionPoints.map(p => p.price)) * 1.15;
  const getProjX = (year: number) => {
    const ratio = (year - 2020) / (2030 - 2020);
    return paddingLeft + ratio * (svgWidth - paddingLeft - paddingRight);
  };
  const getProjY = (price: number) => {
    const ratio = price / maxProjPrice;
    return svgHeight - paddingBottom - ratio * (svgHeight - paddingTop - paddingBottom);
  };

  // 2) RESOLVE DENSE 5-YEAR HISTORICAL SERIES
  const historicalWeeklySeries: WeeklyPricePoint[] = HISTORICAL_WEEKLY_SERIES[activeMarket];
  const maxWeeklyPrice = Math.max(...historicalWeeklySeries.map(p => p.price)) * 1.1;
  const minWeeklyPrice = Math.max(0, Math.min(...historicalWeeklySeries.map(p => p.price)) * 0.9);

  const getWeeklyX = (index: number) => {
    const progress = index / (historicalWeeklySeries.length - 1);
    return paddingLeft + progress * (svgWidth - paddingLeft - paddingRight);
  };

  const getWeeklyY = (price: number) => {
    const ratio = (price - minWeeklyPrice) / (maxWeeklyPrice - minWeeklyPrice);
    return svgHeight - paddingBottom - ratio * (svgHeight - paddingTop - paddingBottom);
  };

  // Build continuous PATH commands
  const buildProjPathString = (pts: { year: number; price: number }[]) => {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${getProjX(p.year)} ${getProjY(p.price)}`).join(" ");
  };

  const buildWeeklyPathString = (pts: WeeklyPricePoint[]) => {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${getWeeklyX(i)} ${getWeeklyY(p.price)}`).join(" ");
  };

  // Trigger snapping tooltips based on bounding box mouse moves
  const handleWeeklyMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!svgWeeklyRef.current) return;
    const rect = svgWeeklyRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    
    // Scale coordinate to original viewBox space (0 - 740)
    const viewPortScaleX = svgWidth / rect.width;
    const mappedX = mouseX * viewPortScaleX;

    // Isolate active plotting zone widths
    const plottingWidth = svgWidth - paddingLeft - paddingRight;
    const progress = (mappedX - paddingLeft) / plottingWidth;

    if (progress < 0 || progress > 1) {
      setSnapWeeklyIdx(null);
      return;
    }

    const idx = Math.round(progress * (historicalWeeklySeries.length - 1));
    if (idx >= 0 && idx < historicalWeeklySeries.length) {
      setSnapWeeklyIdx(idx);
    }
  };

  const handleWeeklyMouseLeave = () => {
    setSnapWeeklyIdx(null);
  };

  const snappedPoint = snapWeeklyIdx !== null ? historicalWeeklySeries[snapWeeklyIdx] : null;

  return (
    <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="interactive-carbon-price-trend-dashboard">
      
      {/* Upper Mode Selector Tabs and details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-[#DDE2E5]">
        <div>
          <span className="text-[10px] uppercase font-bold text-[#6B7280] font-mono tracking-widest block">
            Visualization Module
          </span>
          <h3 className="text-sm font-bold text-[#1A1C1E] uppercase tracking-tight flex items-center gap-1.5 mt-0.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors.line }}></span>
            {viewTab === "projection" ? `${selectedModel.toUpperCase()} Predictions (2026 – 2030)` : `5-Year Historical Weekly Close (2021 – 2026)`}
          </h3>
        </div>

        <div className="flex bg-[#F1F3F5] p-1 rounded-lg border border-[#DDE2E5]">
          <button
            id="tab-view-projection"
            onClick={() => setViewTab("projection")}
            className={`px-3 py-1 text-[11px] font-bold rounded cursor-pointer transition-all flex items-center gap-1.5 ${
              viewTab === "projection"
                ? "bg-white text-[#1A1C1E] shadow-sm border border-[#DDE2E5]"
                : "text-[#4A4C50] hover:text-[#1A1C1E]"
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-[#0D9488]" />
            Models Projection
          </button>
          <button
            id="tab-view-historical"
            onClick={() => setViewTab("historical")}
            className={`px-3 py-1 text-[11px] font-bold rounded cursor-pointer transition-all flex items-center gap-1.5 ${
              viewTab === "historical"
                ? "bg-white text-[#1A1C1E] shadow-sm border border-[#DDE2E5]"
                : "text-[#4A4C50] hover:text-[#1A1C1E]"
            }`}
          >
            <HistoryIcon className="w-3.5 h-3.5 text-blue-600" />
            5Y Weekly Close
          </button>
        </div>
      </div>

      {/* Primary SVG Rendering Field */}
      <div className="relative overflow-x-auto">
        <div className="min-w-[640px]">
          {viewTab === "projection" ? (
            /* --- MODEL PROJECTION TIME SERIES COVERAGE --- */
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible select-none">
              {/* Horizontal Grid lines (price increments) */}
              {[...Array(6)].map((_, i) => {
                const tick = Math.round((maxProjPrice / 5) * i);
                return (
                  <g key={`y-proj-${i}`} className="opacity-70">
                    <line
                      x1={paddingLeft}
                      y1={getProjY(tick)}
                      x2={svgWidth - paddingRight}
                      y2={getProjY(tick)}
                      stroke="#E2E8F0"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={getProjY(tick) + 4}
                      fill="#6B7280"
                      fontSize="10"
                      textAnchor="end"
                      className="font-mono font-semibold"
                    >
                      ${tick}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Year grid markers */}
              {[2020, 2022, 2024, 2026, 2028, 2030].map((year) => (
                <g key={`x-proj-${year}`} className="opacity-70">
                  <line
                    x1={getProjX(year)}
                    y1={paddingTop}
                    x2={getProjX(year)}
                    y2={svgHeight - paddingBottom}
                    stroke="#E2E8F0"
                    strokeWidth="1.2"
                  />
                  <text
                    x={getProjX(year)}
                    y={svgHeight - paddingBottom + 16}
                    fill="#6B7280"
                    fontSize="10"
                    textAnchor="middle"
                    className="font-mono font-bold"
                  >
                    {year === 2026 ? "2026 Spot" : year}
                  </text>
                </g>
              ))}

              {/* Shaded Area under past trajectory */}
              <path
                d={`${buildProjPathString(historyAnnual)} L ${getProjX(2026)} ${getProjY(0)} L ${getProjX(2020)} ${getProjY(0)} Z`}
                fill={colors.bg}
                className="opacity-55 transition-all duration-300"
              />

              {/* Shaded Area under forecast trajectory */}
              <path
                d={`M ${getProjX(2026)} ${getProjY(currentActualPrice)} ${buildProjPathString(futurePoints).substring(1)} L ${getProjX(2030)} ${getProjY(0)} L ${getProjX(2026)} ${getProjY(0)} Z`}
                fill={`${colors.line}0F`}
                className="opacity-40 transition-all duration-300"
              />

              {/* Historical segment */}
              <path
                d={buildProjPathString(historyAnnual)}
                fill="none"
                stroke={colors.line}
                strokeWidth="3.5"
                strokeLinecap="round"
                className="transition-all duration-300"
              />

              {/* Dynamic Forecast segment */}
              <path
                d={buildProjPathString([historyAnnual[historyAnnual.length - 1], ...futurePoints.slice(1)])}
                fill="none"
                stroke={colors.line}
                strokeWidth="3.2"
                strokeDasharray="6 4"
                strokeLinecap="round"
                className="transition-all duration-300 animate-pulse"
              />

              {/* Point hover dots */}
              {allProjectionPoints.map((pt, i) => (
                <g
                  key={`pt-proj-${i}`}
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={getProjX(pt.year)}
                    cy={getProjY(pt.price)}
                    r={hoveredPoint?.year === pt.year ? 7 : 4}
                    fill={pt.isForecast ? "#ffffff" : colors.dot}
                    stroke={colors.accent}
                    strokeWidth={pt.isForecast ? 3 : 2.2}
                    className="transition-all duration-200"
                  />
                  <circle
                    cx={getProjX(pt.year)}
                    cy={getProjY(pt.price)}
                    r="15"
                    fill="transparent"
                  />
                </g>
              ))}

              {/* Tooltip detail block */}
              {hoveredPoint && (
                <g transform={`translate(${Math.max(paddingLeft + 5, Math.min(getProjX(hoveredPoint.year) - 75, svgWidth - paddingRight - 155))}, ${Math.max(paddingTop + 5, getProjY(hoveredPoint.price) - 70)})`}>
                  <rect
                    width="145"
                    height="58"
                    rx="6"
                    fill="#1A1C1E"
                    stroke="#DDE2E5"
                    strokeWidth="1.5"
                    className="shadow-xl"
                  />
                  <text x="10" y="16" fill="#CCFBF1" fontSize="9" fontWeight="bold">
                    {hoveredPoint.isForecast ? `${selectedModel.toUpperCase()} PROJECTION` : "HISTORICAL BASELINE"}
                  </text>
                  <text x="10" y="32" fill="#ffffff" fontSize="12" fontWeight="bold" className="font-mono">
                    Year: {hoveredPoint.year}
                  </text>
                  <text x="10" y="48" fill="#10B981" fontSize="12" fontWeight="bold" className="font-mono">
                    Value: ${hoveredPoint.price.toFixed(2)}/t
                  </text>
                </g>
              )}
            </svg>
          ) : (
            /* --- 5-YEAR COMPREHENSIVE WEEKLY CLOSING TIMESERIES GRAPH --- */
            <div className="relative">
              <svg 
                ref={svgWeeklyRef}
                viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
                onMouseMove={handleWeeklyMouseMove}
                onMouseLeave={handleWeeklyMouseLeave}
                className="w-full h-auto overflow-visible select-none cursor-crosshair"
              >
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const val = minWeeklyPrice + ratio * (maxWeeklyPrice - minWeeklyPrice);
                  return (
                    <g key={`y-week-${i}`} className="opacity-70">
                      <line
                        x1={paddingLeft}
                        y1={getWeeklyY(val)}
                        x2={svgWidth - paddingRight}
                        y2={getWeeklyY(val)}
                        stroke="#E2E8F0"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={paddingLeft - 8}
                        y={getWeeklyY(val) + 4}
                        fill="#6B7280"
                        fontSize="10"
                        textAnchor="end"
                        className="font-mono font-semibold"
                      >
                        ${Math.round(val)}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical year ticks covering exactly the 5-year range bounds */}
                {["2021", "2022", "2023", "2024", "2025", "2026"].map((yStr, i) => {
                  const prg = i / 5;
                  const xPos = paddingLeft + prg * (svgWidth - paddingLeft - paddingRight);
                  return (
                    <g key={`x-week-${i}`} className="opacity-70">
                      <line
                        x1={xPos}
                        y1={paddingTop}
                        x2={xPos}
                        y2={svgHeight - paddingBottom}
                        stroke="#E2E8F0"
                        strokeWidth="1.2"
                      />
                      <text
                        x={xPos}
                        y={svgHeight - paddingBottom + 16}
                        fill="#6B7280"
                        fontSize="9"
                        textAnchor="middle"
                        className="font-mono font-bold"
                      >
                        {yStr}
                      </text>
                    </g>
                  );
                })}

                {/* Solid area shading */}
                <path
                  d={`${buildWeeklyPathString(historicalWeeklySeries)} L ${getWeeklyX(historicalWeeklySeries.length - 1)} ${getWeeklyY(minWeeklyPrice)} L ${getWeeklyX(0)} ${getWeeklyY(minWeeklyPrice)} Z`}
                  fill={colors.bg}
                  className="opacity-50"
                />

                {/* Fine line connecting the 261 weeks */}
                <path
                  d={buildWeeklyPathString(historicalWeeklySeries)}
                  fill="none"
                  stroke={colors.line}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />

                {/* Hover guideline cursor */}
                {snapWeeklyIdx !== null && snappedPoint && (
                  <g>
                    <line
                      x1={getWeeklyX(snapWeeklyIdx)}
                      y1={paddingTop}
                      x2={getWeeklyX(snapWeeklyIdx)}
                      y2={svgHeight - paddingBottom}
                      stroke="#4B5563"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={getWeeklyX(snapWeeklyIdx)}
                      cy={getWeeklyY(snappedPoint.price)}
                      r="6"
                      fill="#FFFFFF"
                      stroke={colors.accent}
                      strokeWidth="3"
                    />

                    {/* Cursor floating details window */}
                    <g transform={`translate(${getWeeklyX(snapWeeklyIdx) > svgWidth / 2 ? getWeeklyX(snapWeeklyIdx) - 165 : getWeeklyX(snapWeeklyIdx) + 15}, ${paddingTop + 15})`}>
                      <rect
                        width="150"
                        height="64"
                        rx="6"
                        fill="#FFFFFF"
                        stroke="#DDE2E5"
                        strokeWidth="1.5"
                        className="shadow-lg"
                      />
                      <text x="12" y="18" fill="#6B7280" fontSize="9" fontWeight="bold">
                        {activeMarket.toUpperCase()} HISTORICAL CLOSE
                      </text>
                      <text x="12" y="34" fill="#1A1C1E" fontSize="11" fontWeight="bold" className="font-mono">
                        Date: {snappedPoint.date}
                      </text>
                      <text x="12" y="50" fill={colors.accent} fontSize="13" fontWeight="bold" className="font-mono">
                        Price: ${snappedPoint.price.toFixed(2)}/t
                      </text>
                    </g>
                  </g>
                )}
              </svg>
              <div className="absolute top-2 right-2 bg-slate-900 border border-[#DDE2E5]/50 px-2.5 py-1 rounded text-[10px] text-white flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-blue-400" />
                <span>261 Weekly Closings Ingested</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Auxiliary information strip regarding physical bounds */}
      <div className="mt-4 border-t border-[#DDE2E5] pt-3.5 flex flex-col md:flex-row gap-3.5 items-center justify-between text-xs text-[#4A4C50]">
        
        {viewTab === "projection" ? (
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0D9488]" />
            <span>
              Active Model: <strong className="text-[#1A1C1E] uppercase">{selectedModel}</strong>. Recalculates dynamically based on active slide variables.
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500" />
            <span>
              Drag or hover your cursor along the chart to snap to detailed historical weekly close clearing prices for <strong>{activeMarket}</strong>.
            </span>
          </div>
        )}

        <div className="flex gap-4 font-bold uppercase text-[10px] tracking-wide">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-gray-500 inline-block"></span> Market Floor:
            <span className="font-mono font-bold text-[#1A1C1E]">
              {activeMarket === "CCA" ? "$25.85" : activeMarket === "WCA" ? "$24.20" : activeMarket === "RGGI" ? "$15.65" : "$5.00"}
            </span>
          </span>
        </div>

      </div>

    </div>
  );
}
