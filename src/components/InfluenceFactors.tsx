import React, { useState } from "react";
import { 
  Flame, 
  Lightbulb, 
  TrendingUp, 
  TrendingDown, 
  Scale, 
  Building,
  Activity, 
  Calendar,
  AlertCircle,
  HelpCircle
} from "lucide-react";

interface Factor {
  id: string;
  category: "energy" | "policy" | "economics";
  title: string;
  metric: string;
  change: string;
  trend: "up" | "down" | "stable";
  summary: string;
  carbonPriceImpact: string;
  mechanism: string;
}

const INFLUENCE_FACTORS: Factor[] = [
  {
    id: "datacenter-electrification",
    category: "energy",
    title: "AI Power Grid Demands",
    metric: "+12.4% YoY Power Baseload",
    change: "Accelerating",
    trend: "up",
    summary: "Hyperscale AI data centers and EV charging networks are expanding electricity load faster than clean grid additions.",
    carbonPriceImpact: "Bullish (+ $3.00 to $5.50 / ton projection)",
    mechanism: "To maintain grid reliability on extreme weather days, utilities are extending fossil gas peaker runs, causing total compliance emissions to rise. This triggers higher demand for CCA/RGGI allowances, pushing up secondary market clearing rates."
  },
  {
    id: "coal-to-gas-switching",
    category: "energy",
    title: "Coal Demolition & Gas Baseload",
    metric: "34% Power Gas Share",
    change: "Mature Transition",
    trend: "stable",
    summary: "US coal plant retirements are shifting dispatch baseloads towards natural gas and localized combined-cycle hubs.",
    carbonPriceImpact: "Moderately Bearish (Mitigates peak spiking)",
    mechanism: "Natural gas generation is roughly 50% less carbon-intensive than coal per megawatt-hour. While this lowers immediate emissions per unit generated, structural gas baseload reliance offsets rapid solar/wind offsets."
  },
  {
    id: "ca-wa-qc-linkage",
    category: "policy",
    title: "CA-WA-Quebec Joint Linkage",
    metric: "Target 2027 Ratification",
    change: "Active Legislative Phase",
    trend: "up",
    summary: "Bilateral legislation is progressing to unify the California (CCA), Washington (WCA), and Quebec cap-and-trade networks.",
    carbonPriceImpact: "Strongly Bullish for WA, Balanced for CA",
    mechanism: "Linking creates a massive cross-border trading floor. Because California's market is much deeper and carries greater price stability, Washington's smaller, historically volatile carbon pool (WCA) will likely trade up toward the CCA peg."
  },
  {
    id: "epa-power-tightening",
    category: "policy",
    title: "EPA Section 111 Power Rules",
    metric: "90% Carbon Capture Target",
    change: "Court Review 2026",
    trend: "up",
    summary: "New EPA greenhouse mandates require active coal and gas-fired units to install CCUS or blend clean hydrogen.",
    carbonPriceImpact: "Strongly Bullish",
    mechanism: "Faced with strict, costly technology mandates, fossil generators will increase pre-compliance allowance banking. This drives bidding prices in quarterly auctions close to the structural ceiling constraints."
  },
  {
    id: "gdp-industrial-growth",
    category: "economics",
    title: "Real GDP Expansion",
    metric: "+2.4% Annualized Growth",
    change: "Expanding",
    trend: "up",
    summary: "US manufacturing activity, domestic cement production, and physical tech supply chains are demonstrating strong resilient growth.",
    carbonPriceImpact: "Bullish (Increases compliance floor thresholds)",
    mechanism: "Industrial output correlates directly with carbon-intensive fuel consumption. Higher economic growth triggers heavier factory operations, widening emission margins, and reducing surplus banking pools."
  }
];

export default function InfluenceFactors() {
  const [selectedFactor, setSelectedFactor] = useState<string>("ca-wa-qc-linkage");

  const activeFactor = INFLUENCE_FACTORS.find(f => f.id === selectedFactor) || INFLUENCE_FACTORS[0];

  return (
    <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="macro-influence-factors">
      <div className="flex items-center gap-2.5 mb-2">
        <Activity className="w-5 h-5 text-[#0D9488]" />
        <h2 className="text-xl font-bold text-[#1A1C1E] uppercase tracking-tight">Key US Market Influencers</h2>
      </div>
      <p className="text-[#6B7280] text-xs font-medium mb-5">
        Explore current macro factors shaping environmental markets, regional energy trends, and their quantitative carbon price impacts.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Factors list */}
        <div className="lg:col-span-5 space-y-2">
          {INFLUENCE_FACTORS.map((factor) => {
            const isSelected = selectedFactor === factor.id;
            return (
              <button
                key={factor.id}
                id={`factor-btn-${factor.id}`}
                onClick={() => setSelectedFactor(factor.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected 
                    ? "bg-[#CCFBF1]/20 border-[#0D9488] border-2 shadow-sm" 
                    : "bg-[#F8FAFB] border-[#DDE2E5] hover:bg-[#E2E8F0]"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      factor.category === "energy" ? "bg-amber-500" : factor.category === "policy" ? "bg-[#0D9488]" : "bg-blue-500"
                    }`}></span>
                    <span className="text-[9px] uppercase font-bold text-[#6B7280] tracking-wider font-mono">
                      {factor.category}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[#1A1C1E] mt-1 pr-1">{factor.title}</h4>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono font-bold text-[#1A1C1E]">{factor.metric}</div>
                  <div className="flex items-center gap-1 justify-end text-[9px] font-bold text-[#6B7280] mt-0.5">
                    {factor.trend === "up" ? (
                      <TrendingUp className="w-3 h-3 text-[#10B981]" />
                    ) : factor.trend === "down" ? (
                      <TrendingDown className="w-3 h-3 text-[#EF4444]" />
                    ) : (
                      <span className="w-1.5 h-1.5 bg-[#6B7280] rounded-full inline-block"></span>
                    )}
                    {factor.change}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed Mechanics Sheet */}
        <div className="lg:col-span-7 bg-[#F8FAFB] border border-[#DDE2E5] rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#DDE2E5] pb-2 mb-3">
              <span className="bg-[#CCFBF1] text-[#0F766E] text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-[#99F6E4]">
                {activeFactor.category} mechanics
              </span>
              <span className="text-[#6B7280] text-xs font-mono font-bold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Q2 2026 Index
              </span>
            </div>

            <h3 className="text-[#1A1C1E] font-extrabold text-base tracking-tight mb-2">
              {activeFactor.title}
            </h3>
            
            <p className="text-xs text-[#4A4C50] leading-relaxed mb-4">
              {activeFactor.summary}
            </p>

            {/* Impact Metric Bar */}
            <div className="bg-white p-3 rounded-md border border-[#DDE2E5] mb-4">
              <div className="text-[10px] uppercase font-extrabold text-[#6B7280] tracking-wider mb-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-[#0D9488]" /> Estimated Carbon Price Impact:
              </div>
              <div className="text-[#0D9488] font-bold text-xs">
                {activeFactor.carbonPriceImpact}
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase font-extrabold text-[#6B7280] tracking-wider mb-1.5 flex items-center gap-1">
                <HelpCircle className="w-3 h-3 text-blue-500" /> Economic Driving Mechanism:
              </div>
              <p className="text-xs text-[#4A4C50] leading-relaxed bg-white p-3 rounded border border-[#DDE2E5] font-sans">
                {activeFactor.mechanism}
              </p>
            </div>
          </div>

          <div className="text-[10px] text-[#6B7280] leading-tight font-medium mt-4 bg-white/60 p-2.5 rounded border border-[#DDE2E5]/50 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
            <span>Regional prices track these factors daily inside simulated macro trading desk portfolios.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
