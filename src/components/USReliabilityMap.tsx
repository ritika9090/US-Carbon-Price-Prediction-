import React, { useState } from "react";
import { 
  ShieldCheck, 
  MapPin, 
  Compass, 
  CheckCircle, 
  HelpCircle,
  AlertTriangle,
  Award
} from "lucide-react";

interface RegistryLocation {
  id: string;
  name: string;
  type: "Compliance" | "Voluntary Agency" | "Private Reserve";
  headquarters: string;
  coverage: string;
  ratingValue: number;
  reliabilityClass: "Highly Reliable" | "Variable Reliability" | "Emerging";
  colorClass: string;
  pinCoordinates: { x: number; y: number };
  pros: string[];
  cons: string[];
  suitabilityText: string;
}

const REGISTRIES: RegistryLocation[] = [
  {
    id: "wci-california",
    name: "California WCI (CCA Program)",
    type: "Compliance",
    headquarters: "Sacramento, CA",
    coverage: "Power, Industry & Transport Fuel (85% of CA emissions)",
    ratingValue: 9.6,
    reliabilityClass: "Highly Reliable",
    colorClass: "text-[#0D9488]",
    pinCoordinates: { x: 75, y: 190 },
    pros: [
      "Legally mandated by state assembly with strict statutory limits.",
      "Clear price containment reserve floors ($25.85/ton in 2026).",
      "Explicit regular independent audits and court-backed offsets."
    ],
    cons: [
      "Offsets are restricted to 4% of total compliance obligations.",
      "High competition makes permit procurement expensive."
    ],
    suitabilityText: "The absolute gold standard of compliance carbon pricing globally. Highly recommended for long-term hedging due to ironclad legislative resilience and predictable floor ratchets."
  },
  {
    id: "wca-washington",
    name: "Washington CCA (WCA Program)",
    type: "Compliance",
    headquarters: "Olympia, WA",
    coverage: "Broad industrial, building and fuel emissions (>75%)",
    ratingValue: 8.8,
    reliabilityClass: "Highly Reliable",
    colorClass: "text-cyan-600",
    pinCoordinates: { x: 80, y: 65 },
    pros: [
      "Ambitious state legislative target of 95% reduction by 2050.",
      "Expected soon to completely link with California/Quebec.",
      "Transparent auction reports managed by Carbon Market Desk."
    ],
    cons: [
      "Smaller market depth; prone to higher price volatility levels.",
      "Initiatives to repeal state mandate created temporary policy noise."
    ],
    suitabilityText: "A premier compliance market. Linking California's volume in the next year will absorb local supply spikes and make this an exceptionally reliable price peg."
  },
  {
    id: "rggi-northeast",
    name: "Regional Greenhouse Gas Initiative (RGGI)",
    type: "Compliance",
    headquarters: "Northeast US Coalition (11 States)",
    coverage: "Fossil-fueled power generation units (>25MW cap)",
    ratingValue: 9.2,
    reliabilityClass: "Highly Reliable",
    colorClass: "text-violet-600",
    pinCoordinates: { x: 530, y: 120 },
    pros: [
      "Operational since 2009; longest-standing US cap-and-trade.",
      "Features cooperative oversight by 11 individual state authorities.",
      "Consistent adjustments of allowance supply caps keep market healthy."
    ],
    cons: [
      "Limited exclusively to power-sector emissions.",
      "Substandard price ceilings compared to California (CCA)."
    ],
    suitabilityText: "Highly reliable for low-volatility tracking. State legal mandates and steady cap reductions secure long-term utility-backed investments."
  },
  {
    id: "acr-american-carbon-registry",
    name: "American Carbon Registry (ACR)",
    type: "Voluntary Agency",
    headquarters: "Little Rock, AR / Washington D.C.",
    coverage: "US Landowners, Improved Forest Management, Methane Abatement",
    ratingValue: 7.8,
    reliabilityClass: "Variable Reliability",
    colorClass: "text-amber-605",
    pinCoordinates: { x: 340, y: 220 },
    pros: [
      "Pioneered rigorous scientific standards for voluntary forest offsets.",
      "Utilizes satellite monitoring and deep verification protocols.",
      "credits accepted inside official compliance programs like California's."
    ],
    cons: [
      "Voluntary pricing lacks compliance auction minimum floors.",
      "Additionality arguments exist regarding commercial timberlands."
    ],
    suitabilityText: "A top voluntary agency. Highly appropriate for high-quality corporate social responsibility (CSR) credits, with robust standards compared to unverified programs."
  },
  {
    id: "verra-vcs-hq",
    name: "Verra Verified Carbon Standard (VCS)",
    type: "Voluntary Agency",
    headquarters: "Washington D.C.",
    coverage: "Global and Domestic Nature-Based, Cookstoves & Forestry",
    ratingValue: 7.2,
    reliabilityClass: "Variable Reliability",
    colorClass: "text-orange-500",
    pinCoordinates: { x: 490, y: 175 },
    pros: [
      "The largest carbon offset registry globally by volume.",
      "Standardized methodologies for wide-ranging mitigation paths.",
      "Highly recognizable brand for corporate reporting."
    ],
    cons: [
      "Occasional public scrutiny concerning integrity of historic forest credits.",
      "Pending updates to methodologies created delays."
    ],
    suitabilityText: "Very popular on global corporate boards. Recommended for broad ESG goals, but buyers should selectively filter for 'Verra CCP-labeled' credits for guaranteed baseline integrity."
  }
];

export default function USReliabilityMap() {
  const [activeRegistry, setActiveRegistry] = useState<string>("wci-california");

  const currentReg = REGISTRIES.find(r => r.id === activeRegistry) || REGISTRIES[0];

  return (
    <div className="bg-white border border-[#DDE2E5] rounded-xl p-5" id="us-reliability-map-section">
      <div className="flex items-center justify-between border-b border-[#DDE2E5] pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-[#0D9488]" />
          <div>
            <h2 className="text-sm font-bold text-[#1A1C1E] uppercase tracking-tight">Interactive US Reliability Atlas</h2>
            <p className="text-[10px] text-[#6B7280] font-bold uppercase">Evaluating Carbon Programs and Registries for Integrity</p>
          </div>
        </div>
        <div className="bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
          <Award className="w-3.5 h-3.5" /> Reliability Analytics
        </div>
      </div>

      <p className="text-xs text-[#4A4C50] leading-relaxed mb-4">
        Carbon offsets and compliance allowances vary heavily by region. Click on geographic node circles on the map below to isolate which program regions are <strong>most reliable to trade and utilize</strong>.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Geographic Map SVG Canvas */}
        <div className="lg:col-span-7 bg-[#F8FAFB] border border-[#DDE2E5] rounded-xl p-3 flex flex-col justify-between overflow-hidden relative min-h-[290px]">
          <div className="absolute top-2 left-2 bg-white/80 border border-[#DDE2E5] px-2 py-0.5 rounded text-[9px] uppercase font-bold text-[#6B7280] tracking-wider font-mono">
            Interactive GIS Nodes
          </div>

          <svg viewBox="0 0 600 350" className="w-full h-auto select-none overflow-visible max-h-[300px]">
            {/* Highly simplified map outline of United States */}
            <path
              d="M 60,80 C 130,50 200,60 250,65 C 320,55 350,60 410,50 C 480,40 500,50 560,75 C 580,95 565,115 570,140 C 575,185 530,225 510,250 C 450,280 435,270 380,290 C 350,295 320,285 290,295 C 270,305 250,295 210,290 C 180,265 170,265 130,260 C 95,245 90,230 75,210 C 65,190 70,165 60,140 C 50,110 55,90 60,80 Z"
              fill="#E2E8F0"
              stroke="#CBD5E1"
              strokeWidth="2.5"
              strokeLinejoin="round"
              className="opacity-75"
            />

            {/* Great Lakes markers for realism */}
            <path 
              d="M 400,90 Q 420,95 435,80 Q 420,105 400,90 Z" 
              fill="#F1F3F5" 
              stroke="#CBD5E1" 
              strokeWidth="1" 
            />

            {/* Boundary limits of regional power grids or states */}
            {/* California visual boundary */}
            <path
              d="M 70,140 L 82,150 L 98,215 L 75,232"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />

            {/* Northeast compliance group (RGGI) zone sketch */}
            <circle cx="510" cy="110" r="30" fill="none" stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 2" className="animate-spin-slow origin-center opacity-40" />

            {/* Pins on the Map */}
            {REGISTRIES.map((reg) => {
              const isActive = activeRegistry === reg.id;
              const isVoluntary = reg.type === "Voluntary Agency";
              return (
                <g 
                  key={reg.id} 
                  transform={`translate(${reg.pinCoordinates.x}, ${reg.pinCoordinates.y})`}
                  className="cursor-pointer"
                  onClick={() => setActiveRegistry(reg.id)}
                >
                  {/* Rippling circle under active items */}
                  {isActive && (
                    <circle 
                      cx="0" 
                      cy="0" 
                      r="16" 
                      fill="none" 
                      stroke={isVoluntary ? "#D97706" : "#0D9488"} 
                      strokeWidth="2" 
                      className="animate-ping" 
                    />
                  )}

                  <circle
                    cx="0"
                    cy="0"
                    r={isActive ? 11 : 7}
                    fill={reg.type === "Compliance" ? "#0D9488" : "#E2E8F0"}
                    stroke={reg.type === "Compliance" ? "#CCFBF1" : "#D97706"}
                    strokeWidth={isActive ? 3 : 1.5}
                    className="transition-all duration-300 drop-shadow-md hover:scale-125"
                  />

                  {/* Pin label tag */}
                  <text
                    x={reg.pinCoordinates.x > 300 ? -12 : 12}
                    y="4"
                    textAnchor={reg.pinCoordinates.x > 300 ? "end" : "start"}
                    fill="#1A1C1E"
                    fontSize="9"
                    fontWeight="bold"
                    className="bg-white px-1 tracking-tight font-sans drop-shadow-sm select-none"
                  >
                    {reg.id === "wci-california" ? "California CCA" : reg.id === "wca-washington" ? "Washington WCA" : reg.id === "rggi-northeast" ? "RGGI Zone" : reg.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Quick instructions inside map backdrop */}
          <div className="flex justify-between items-center bg-white/80 p-2.5 rounded-lg border border-[#DDE2E5] text-[10px]">
            <div className="flex gap-2.5">
              <span className="flex items-center gap-1 font-bold text-[#0D9488]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]"></span> Compliance Markets
              </span>
              <span className="flex items-center gap-1 font-bold text-[#D97706]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]"></span> Voluntary Offsets
              </span>
            </div>
            <span className="text-[#6B7280] font-mono">Select any node above</span>
          </div>
        </div>

        {/* Reliability Audit Details Panel (Right side) */}
        <div className="lg:col-span-5 bg-[#F8FAFB] border border-[#DDE2E5] rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-[#DDE2E5] pb-2 mb-3">
              <div>
                <span className="text-[9px] uppercase font-bold text-[#6B7280] font-mono block">
                  Jurisdiction Integrity Assessment
                </span>
                <h3 className="text-sm font-bold text-[#1A1C1E] mt-0.5">
                  {currentReg.name}
                </h3>
              </div>
              
              {/* Massive Score Block */}
              <div className="text-right bg-white px-2 py-1 rounded border border-[#DDE2E5] shrink-0">
                <span className="text-[8px] font-bold text-[#6B7280] block uppercase leading-none">Integrity</span>
                <span className="text-sm font-extrabold text-[#0D9488] font-mono">{currentReg.ratingValue}/10</span>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2.5 rounded border border-[#DDE2E5]">
                <div>
                  <span className="text-[#6B7280] block text-[9px] uppercase font-bold">Class</span>
                  <span className="font-bold text-[#1A1C1E]">{currentReg.reliabilityClass}</span>
                </div>
                <div>
                  <span className="text-[#6B7280] block text-[9px] uppercase font-bold">HQ Location</span>
                  <span className="font-semibold text-[#1A1C1E]">{currentReg.headquarters}</span>
                </div>
              </div>

              <div>
                <span className="text-[#6B7280] text-[10px] uppercase font-extrabold block mb-1">
                  Scope and Sector Coverage
                </span>
                <p className="text-[#4A4C50] leading-snug">{currentReg.coverage}</p>
              </div>

              {/* Pros & Cons list */}
              <div className="space-y-1.5">
                <span className="text-[#6B7280] text-[10px] uppercase font-extrabold block">
                  Reliability Strengths:
                </span>
                <ul className="space-y-1">
                  {currentReg.pros.map((pro, index) => (
                    <li key={index} className="flex items-start gap-1.5 text-[11px] text-[#4A4C50] leading-tight">
                      <CheckCircle className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {currentReg.cons.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[#6B7280] text-[10px] uppercase font-extrabold block">
                    Observed Weaknesses / Risks:
                  </span>
                  <ul className="space-y-1">
                    {currentReg.cons.map((con, index) => (
                      <li key={index} className="flex items-start gap-1.5 text-[11px] text-[#4A4C50] leading-tight">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#DDE2E5] text-[11px] text-[#4A4C50]">
            <div className="bg-white p-2.5 rounded border border-[#DDE2E5] leading-relaxed">
              <strong>Suitability Advice:</strong> {currentReg.suitabilityText}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
