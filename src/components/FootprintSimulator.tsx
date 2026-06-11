import React, { useState } from "react";
import { FootprintCalculation, ForecastResponse } from "../types";
import { Landmark, TrendingUp, ShieldAlert, Coins, HelpCircle } from "lucide-react";

interface FootprintProps {
  forecastData: ForecastResponse | null;
}

const SECTOR_DENSITIES: Record<string, { label: string; multiplier: number; description: string }> = {
  manufacturing: { label: "Heaving Manufacturing / Glass / Cement", multiplier: 1.0, description: "Highly exposed to compliance caps; likely receives partial free allowance protective allocations." },
  utilities: { label: "Power Generation / Grid Utilities", multiplier: 1.2, description: "Direct electricity sector exposure. Full allowance purchase requirements in RGGI and broad markets." },
  logistics: { label: "Transportation, Logistics & Fleet Operations", multiplier: 0.9, description: "Exposed via transport fuel carbon tax margins added at wholesale distributors." },
  tech: { label: "Technology, Finance & Scope 3 Buyers", multiplier: 0.25, description: "Primarily voluntary offset buyers (VCM forestry or high-integrity DAC removal projects)." },
  agriculture: { label: "Agribusiness & Timber Management", multiplier: 0.5, description: "Typically exempt from direct compliance mandates; often qualifies to issue offset credits." }
};

export default function FootprintSimulator({ forecastData }: FootprintProps) {
  const [sector, setSector] = useState<string>("manufacturing");
  const [emissions, setEmissions] = useState<number>(25000); // default 25,000 tons of CO2e
  const [activeMarket, setActiveMarket] = useState<"CCA" | "WCA" | "RGGI" | "VCM">("CCA");

  // Get prices for 2026, 2028, and 2030
  // Standard Default (No active custom simulation has run yet)
  const defaultPrices = {
    CCA: { "2026": 41.50, "2028": 47.80, "2030": 52.00 },
    WCA: { "2026": 36.20, "2028": 43.10, "2030": 48.00 },
    RGGI: { "2026": 18.90, "2028": 22.10, "2030": 24.50 },
    VCM: { "2026": 8.50, "2028": 10.30, "2030": 11.50 }
  };

  const getPrice = (year: "2026" | "2028" | "2030", isAI: boolean) => {
    if (isAI && forecastData && forecastData.prices[activeMarket]) {
      return forecastData.prices[activeMarket][year];
    }
    return defaultPrices[activeMarket][year];
  };

  const currentPrice2026 = getPrice("2026", false);
  
  // Calculations based on pricing and industry sector multipliers
  const sectorInfo = SECTOR_DENSITIES[sector] || SECTOR_DENSITIES.manufacturing;
  const compliantEmissionsFactor = emissions * sectorInfo.multiplier;

  const calcExposure = (price: number) => {
    return Math.round(compliantEmissionsFactor * price);
  };

  // Exposures
  const base2026 = calcExposure(getPrice("2026", false));
  const base2028 = calcExposure(getPrice("2028", false));
  const base2030 = calcExposure(getPrice("2030", false));

  const ai2026 = calcExposure(getPrice("2026", true));
  const ai2028 = calcExposure(getPrice("2028", true));
  const ai2030 = calcExposure(getPrice("2030", true));

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(val);
  };

  const hasAISim = !!forecastData;

  return (
    <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="footprint-simulator">
      <div className="flex items-center gap-2.5 mb-2">
        <Coins className="w-5 h-5 text-[#0D9488]" />
        <h2 className="text-xl font-bold text-[#1A1C1E] uppercase tracking-tight">Carbon Liability & Exposure Simulator</h2>
      </div>
      <p className="text-[#6B7280] text-xs font-medium mb-5">
        Analyze how pricing impacts corporate sheets. Enter annual emissions to calculate metric-ton threshold financial exposures:
      </p>

      {/* Grid Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 pb-5 border-b border-[#DDE2E5]">
        <div>
          <label className="block text-[#4A4C50] text-xs font-semibold mb-2 animate-none" htmlFor="sim-sector">
            Industry / Emissions Profile
          </label>
          <select
            id="sim-sector"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-full bg-[#F8FAFB] border border-[#DDE2E5] rounded-lg p-2 text-[#1A1C1E] text-xs focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
          >
            {Object.keys(SECTOR_DENSITIES).map((key) => (
              <option key={key} value={key}>
                {SECTOR_DENSITIES[key].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[#4A4C50] text-xs font-semibold mb-2" htmlFor="sim-market">
            Applied Target Market
          </label>
          <select
            id="sim-market"
            value={activeMarket}
            onChange={(e) => setActiveMarket(e.target.value as any)}
            className="w-full bg-[#F8FAFB] border border-[#DDE2E5] rounded-lg p-2 text-[#1A1C1E] text-xs focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
          >
            <option value="CCA">California Compliance (CCA)</option>
            <option value="WCA">Washington Compliance (WCA)</option>
            <option value="RGGI">Northeast Regional (RGGI)</option>
            <option value="VCM">Voluntary Carbon Offsets (VCM)</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[#4A4C50] text-xs font-semibold" htmlFor="sim-emissions">
              Annual Emissions (CO₂e)
            </label>
            <span className="text-[#0D9488] font-mono text-xs font-bold">
              {emissions.toLocaleString()} MT
            </span>
          </div>
          <input
            id="sim-emissions"
            type="range"
            min="1000"
            max="150000"
            step="1000"
            value={emissions}
            onChange={(e) => setEmissions(parseInt(e.target.value))}
            className="w-full accent-[#0D9488] cursor-ew-resize bg-[#E2E8F0] rounded-lg h-2"
          />
          <div className="flex justify-between text-[10px] text-[#6B7280] font-mono mt-1">
            <span>1K MT</span>
            <span>75K MT</span>
            <span>150K MT</span>
          </div>
        </div>
      </div>

      {/* Sector Description */}
      <div className="bg-[#F1F3F5] border border-[#DDE2E5] p-3 rounded-lg flex gap-2 mb-5">
        <HelpCircle className="w-4 h-4 text-[#6B7280] flex-shrink-0 mt-0.5" />
        <p className="text-[#4A4C50] text-xs leading-relaxed">
          <strong className="text-[#1A1C1E]">Compliance Factor:</strong> {sectorInfo.description} Because of emissions containment adjustments, this sector has a computed vulnerability weight of <span className="font-mono text-[#0D9488] font-bold">{(sectorInfo.multiplier * 100).toFixed(0)}%</span> relative to direct compliance obligation parameters.
        </p>
      </div>

      {/* Numerical Outlook Blocks */}
      <div>
        <h3 className="text-[#4A4C50] text-xs font-bold mb-3 flex items-center justify-between uppercase">
          <span>Projected Liability Schedule (USD / Year)</span>
          {hasAISim ? (
            <span className="text-white bg-[#0D9488] text-[10px] uppercase font-bold px-2 py-0.5 rounded shadow-sm">
              AI Forecast Layer Active
            </span>
          ) : (
            <span className="text-[#6B7280] text-[10px] font-normal italic lowercase">
              AI Forecaster values will automatically map here once activated
            </span>
          )}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Year 2026 */}
          <div className="bg-white border border-[#DDE2E5] rounded-lg p-3">
            <span className="text-[#6B7280] font-bold text-[10px] block font-mono">YEAR 2026 OUTLOOK</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-[#1A1C1E] text-lg font-bold">
                {formatCurrency(base2026)}
              </span>
              <span className="text-[#4A4C50] text-xs font-mono">
                ${getPrice("2026", false).toFixed(2)} /t
              </span>
            </div>
            {hasAISim && ai2026 !== base2026 && (
              <div className="border-t border-[#DDE2E5] mt-2 pt-1 flex items-center justify-between text-xs text-[#0D9488]">
                <span>AI Forecast Pivot:</span>
                <span className="font-bold">{formatCurrency(ai2026)}</span>
              </div>
            )}
          </div>

          {/* Year 2028 */}
          <div className="bg-white border border-[#DDE2E5] rounded-lg p-3">
            <span className="text-[#6B7280] font-bold text-[10px] block font-mono">YEAR 2028 PROJECTION</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-[#1A1C1E] text-lg font-bold">
                {formatCurrency(base2028)}
              </span>
              <span className="text-[#4A4C50] text-xs font-mono">
                ${getPrice("2028", false).toFixed(2)} /t
              </span>
            </div>
            {hasAISim && ai2028 !== base2028 && (
              <div className="border-t border-[#DDE2E5] mt-2 pt-1 flex items-center justify-between text-xs text-[#0D9488]">
                <span>AI Forecast Pivot:</span>
                <span className="font-bold">{formatCurrency(ai2028)}</span>
              </div>
            )}
          </div>

          {/* Year 2030 */}
          <div className="bg-white border border-[#DDE2E5] rounded-lg p-3">
            <span className="text-[#6B7280] font-bold text-[10px] block font-mono">YEAR 2030 TARGET</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-[#1A1C1E] text-lg font-bold">
                {formatCurrency(base2030)}
              </span>
              <span className="text-[#4A4C50] text-xs font-mono">
                ${getPrice("2030", false).toFixed(2)} /t
              </span>
            </div>
            {hasAISim && ai2030 !== base2028 && (
              <div className="border-t border-[#DDE2E5] mt-2 pt-1 flex items-center justify-between text-xs text-[#0D9488] mb-0.5">
                <span>AI Forecast Pivot:</span>
                <span className="font-bold">{formatCurrency(ai2030)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Warning Indicator block */}
        {base2030 > 500000 && (
          <div className="bg-[#FFF5F5] border border-[#FEB2B2] text-[#C53030] text-[11px] p-2.5 rounded-lg mt-3 flex items-center gap-1.5 font-medium">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold">High Carbon Liability Risk:</span> Annual regulatory coverage cost is projected to exceed $500,000. Under active climate laws, we recommend purchasing containment options or entering long-tern VCM/compliance hedges.
          </div>
        )}
      </div>
    </div>
  );
}
