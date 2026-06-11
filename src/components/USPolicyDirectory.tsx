import React, { useState } from "react";
import { Landmark, Globe, Layers, Zap, Info } from "lucide-react";

interface RegionalProgram {
  id: string;
  name: string;
  type: string;
  coverage: string;
  states: string;
  details: string;
  latestPolicy: string;
  allocationMethod: string;
  ceilingFloor: string;
}

const REGIONAL_PROGRAMS: RegionalProgram[] = [
  {
    id: "CCA",
    name: "California Cap-and-Trade (Western Climate Initiative - WCI)",
    type: "Broad Compliance (Economy-wide cap)",
    coverage: "Electricity, industrial plants, transport fuels, and natural gas providers (~80% of California emissions).",
    states: "California (linked with Quebec, discussions with Washington).",
    details: "Established in 2013 under Assembly Bill 32. Regulated entities must submit allowances equal to their emissions. The cap declines each year to keep emissions on path with CA's climate objectives.",
    latestPolicy: "Targeting a 48% reduction in emissions below 1990 levels by 2030. Linked Western Climate Initiative (WCI) auctions provide strong, predictable market liquidity.",
    allocationMethod: "Mixed: quarterly auctions + free allocations to industries to prevent carbon leakage.",
    ceilingFloor: "Price floor set at $25.85 for 2026, rising annually by 5% plus inflation, providing a sturdy pricing bedrock."
  },
  {
    id: "WCA",
    name: "Washington Climate Commitment Act (CCA)",
    type: "Broad Compliance (Economy-wide cap)",
    coverage: "Power sector, natural gas distributors, fuel suppliers, and industries emitting >25k tons of CO₂ equivalent.",
    states: "Washington state.",
    details: "Launched in January 2023. This is one of the nation's most progressive climate frameworks, focusing on rapid carbon reductions, equity reinvestments, and close tracking of local air pollutants.",
    latestPolicy: "Efforts to repeal the Climate Commitment Act (I-2117) failed by a substantial margin in the November 2024 ballot, solidifying long-term regulatory confidence.",
    allocationMethod: "Auctions with transition allowances allocated free of cost directly to energy-intensive trade-exposed (EITE) sectors.",
    ceilingFloor: "Emissions Containment Reserves (ECR) and price containment ceilings (~$81 ceiling in 2026) regulate historical volatility."
  },
  {
    id: "RGGI",
    name: "Regional Greenhouse Gas Initiative (RGGI)",
    type: "Sector-Specific Compliance (Power sector only)",
    coverage: "Fossil fuel-fired electric power plants with a rated capacity of 25 megawatts or higher.",
    states: "CT, DE, ME, MD, MA, NH, NJ, NY, RI, VT, VA (and PA under legal stay).",
    details: "The first mandatory, market-based cap-and-invest program in the United States, running successfully since 2009. Focuses strictly on reducing CO2 emissions from the electric power grid.",
    latestPolicy: "Completing Third Program Review. Tightening emission caps through 2030, with proceeds reinvested back into state clean energy programs and consumer bill relief.",
    allocationMethod: "Nearly 100% of allowances are distributed through regional quarterly auctions.",
    ceilingFloor: "Includes an Emissions Containment Reserve (ECR) trigger price of $15.65 in 2026, creating robust market containment bounds."
  },
  {
    id: "VCM",
    name: "US Voluntary Carbon Markets (VCM)",
    type: "Voluntary Offset Market (Credit-based)",
    coverage: "Aviation offsets, heavy industrial net-zero plans, tech-sector removal purchase pledges (Scope 3).",
    states: "Nationwide (highly correlated to corporate buyers located in tech/finance hubs).",
    details: "Unlike cap-and-trade systems, the VCM is project-based. Developers generate carbon offset credits of certified reduction (eg: reforestation, biochar, carbon capture, improved agriculture) and sell them to corporations.",
    latestPolicy: "Driven by the CFTC (Commodity Futures Trading Commission) and federal guidelines on high-integrity credit principles to address greenwashing claims.",
    allocationMethod: "Bilateral OTC contracts and liquid market exchanges like CBL Global.",
    ceilingFloor: "No hard floor or ceiling. Quality of credits (registry status, vintage, permanence, and additionality) dictates pricing."
  }
];

export default function USPolicyDirectory() {
  const [selectedProgram, setSelectedProgram] = useState<string>("CCA");

  const active = REGIONAL_PROGRAMS.find(p => p.id === selectedProgram) || REGIONAL_PROGRAMS[0];

  return (
    <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="us-policy-directory">
      <div className="flex items-center gap-2.5 mb-4">
        <Landmark className="w-5 h-5 text-[#0D9488]" />
        <h2 className="text-xl font-bold text-[#1A1C1E] uppercase tracking-tight">US Regulatory & Offset Directory</h2>
      </div>
      <p className="text-[#6B7280] text-xs font-medium mb-4">
        Carbon pricing in the United States leverages sub-national regional compliance caps alongside a growing voluntary carbon offsets marketplace. Click on a system below to inspect its mechanics:
      </p>

      {/* Toggles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-5">
        {REGIONAL_PROGRAMS.map(program => (
          <button
            key={program.id}
            id={`btn-policy-${program.id}`}
            onClick={() => setSelectedProgram(program.id)}
            className={`px-3 py-2 text-xs font-bold rounded-lg text-center transition-all cursor-pointer ${
              selectedProgram === program.id
                ? "bg-[#0D9488] text-white shadow-sm"
                : "bg-[#F1F3F5] hover:bg-[#E2E8F0] text-[#4A4C50]"
            }`}
          >
            {program.id} Market
          </button>
        ))}
      </div>

      {/* Directory Sheet */}
      <div className="bg-white rounded-lg p-4 border border-[#DDE2E5]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2 pb-2 border-b border-[#DDE2E5]">
          <h3 className="text-[#1A1C1E] font-bold text-sm md:text-base">
            {active.name}
          </h3>
          <span className="bg-[#CCFBF1] text-[#0F766E] text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-[#99F6E4]">
            {active.type}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mt-3">
          <div className="space-y-3">
            <div>
              <span className="text-[#6B7280] font-bold uppercase text-[10px] block">Covered Jurisdictions:</span>
              <span className="text-[#1A1C1E] font-bold flex items-center gap-1 mt-0.5">
                <Globe className="w-3.5 h-3.5 text-[#0D9488]" /> {active.states}
              </span>
            </div>
            <div>
              <span className="text-[#6B7280] font-bold uppercase text-[10px] block">Sectors Covered:</span>
              <p className="text-[#4A4C50] leading-relaxed mt-0.5">{active.coverage}</p>
            </div>
            <div>
              <span className="text-[#6B7280] font-bold uppercase text-[10px] block">Origin & Base Rules:</span>
              <p className="text-[#4A4C50] leading-relaxed mt-0.5">{active.details}</p>
            </div>
          </div>

          <div className="space-y-3 bg-[#F8FAFB] p-3 rounded-lg border border-[#DDE2E5]">
            <div>
              <span className="text-[#4A4C50] font-bold flex items-center gap-1 uppercase text-[10px]">
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Latest Regulatory Developments:
              </span>
              <p className="text-[#1A1C1E] mt-1 leading-relaxed bg-white p-2 rounded border border-[#DDE2E5]">
                {active.latestPolicy}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <span className="text-[#6B7280] text-[10px] font-bold uppercase block">Allowance Allocation:</span>
                <span className="text-[#4A4C50] text-[11px] font-medium leading-tight block mt-0.5">
                  {active.allocationMethod}
                </span>
              </div>
              <div>
                <span className="text-[#6B7280] text-[10px] font-bold uppercase block">Price Stabilization Guardrails:</span>
                <span className="text-[#4A4C50] text-[11px] font-medium leading-tight block mt-0.5">
                  {active.ceilingFloor}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-[#F1F3F5] border border-[#DDE2E5] p-2.5 rounded-lg mt-4 text-[11px]">
          <Info className="w-4 h-4 text-[#0D9488] flex-shrink-0 mt-0.5" />
          <p className="text-[#4A4C50] leading-relaxed">
            <strong className="text-[#1A1C1E]">Linkage Notice:</strong> Joint carbon auctions exist between California and Quebec. Formal linkage steps with Washington are actively progressing through legislation. Once linked, California CCAs and Washington WCAs will achieve greater cross-border liquidity and unified pricing.
          </p>
        </div>
      </div>
    </div>
  );
}
