export interface CarbonMarketBaseline {
  id: string;
  name: string;
  ticker: string;
  region: string;
  currentPrice: number;
  change24h: number;
  coverage: string;
  historicalTrend: { year: number; price: number }[];
}

export interface ScenarioInputs {
  policyStringency: "lax" | "benchmark" | "high";
  economicGrowth: "recession" | "benchmark" | "high";
  cleanTechAdoption: "fossil" | "standard" | "disruptive";
  federalTaxPolicy: "none" | "subsidy" | "tax";
}

export interface ForecastPrices {
  CCA: { name: string; "2026": number; "2027": number; "2028": number; "2030": number };
  WCA: { name: string; "2026": number; "2027": number; "2028": number; "2030": number };
  RGGI: { name: string; "2026": number; "2027": number; "2028": number; "2030": number };
  VCM: { name: string; "2026": number; "2027": number; "2028": number; "2030": number };
}

export interface ForecastResponse {
  prices: ForecastPrices;
  confidence: string;
  primaryDriver: string;
  narrative: string;
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface FootprintCalculation {
  sector: string;
  emissions: number; // in metric tons CO2e
  activeMarket: "CCA" | "WCA" | "RGGI" | "VCM";
}
