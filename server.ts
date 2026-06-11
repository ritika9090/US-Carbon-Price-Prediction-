import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize GoogleGenAI to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing. App will use rule-based fallback predictions.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Global market baselines (mocked default values for rule-based fallback if Gemini API isn't initialized or fails)
const BASELINES = {
  CCA: { name: "California Carbon Allowance", current: 41.50, trend: [32.10, 35.40, 39.80, 41.50, 44.20, 47.80, 52.00] },
  WCA: { name: "Washington Carbon Allowance", current: 36.20, trend: [45.10, 58.30, 32.40, 36.20, 39.50, 43.10, 48.00] },
  RGGI: { name: "Regional Greenhouse Gas Initiative", current: 18.90, trend: [13.20, 14.80, 16.50, 18.90, 20.40, 22.10, 24.50] },
  VCM: { name: "Voluntary Carbon Markets Offset (Premium)", current: 8.50, trend: [6.20, 7.50, 7.90, 8.50, 9.20, 10.30, 11.50] }
};

// Year points for the trends: 2023, 2024, 2025, 2026 (current), 2027, 2028, 2030

// API Route 1: Carbon Price Prediction Forecaster (Gemini-powered or rule-based fallback)
app.post("/api/forecast", async (req, res) => {
  const { policyStringency, economicGrowth, cleanTechAdoption, federalTaxPolicy } = req.body;

  const ai = getAI();

  if (!ai) {
    // Return standard calibrated rule-based predictions if AI is not available
    const factor = 
      (policyStringency === "high" ? 1.25 : policyStringency === "lax" ? 0.75 : 1.0) *
      (economicGrowth === "high" ? 1.15 : economicGrowth === "recession" ? 0.85 : 1.0) *
      (cleanTechAdoption === "disruptive" ? 0.90 : cleanTechAdoption === "fossil" ? 1.20 : 1.0) *
      (federalTaxPolicy === "tax" ? 1.30 : federalTaxPolicy === "subsidy" ? 1.10 : 1.0);

    const cca_p = [41.50, Math.round(44.20 * factor * 10) / 10, Math.round(47.80 * factor * 10) / 10, Math.round(52.00 * factor * 10) / 10];
    const wca_p = [36.20, Math.round(39.50 * factor * 1.05 * 10) / 10, Math.round(43.10 * factor * 1.1 * 10) / 10, Math.round(48.00 * factor * 1.2 * 10) / 10];
    const rggi_p = [18.90, Math.round(20.40 * factor * 10) / 10, Math.round(22.10 * factor * 10) / 10, Math.round(24.50 * factor * 10) / 10];
    const vcm_p = [8.50, Math.round(9.20 * factor * 1.15 * 10) / 10, Math.round(10.30 * factor * 1.25 * 10) / 10, Math.round(11.50 * factor * 1.35 * 10) / 10];

    return res.json({
      prices: {
        CCA: { name: "California Allowance", "2026": cca_p[0], "2027": cca_p[1], "2028": cca_p[2], "2030": cca_p[3] },
        WCA: { name: "Washington Allowance", "2026": wca_p[0], "2027": wca_p[1], "2028": wca_p[2], "2030": wca_p[3] },
        RGGI: { name: "RGGI Allowance", "2026": rggi_p[0], "2027": rggi_p[1], "2028": rggi_p[2], "2030": rggi_p[3] },
        VCM: { name: "Voluntary Offset", "2026": vcm_p[0], "2027": vcm_p[1], "2028": vcm_p[2], "2030": vcm_p[3] }
      },
      confidence: "Medium-High (Calibration Engine)",
      primaryDriver: policyStringency === "high" ? "Strict Compliance Mandates & Cap Tightening" : "Economic growth conditions & technological transitions",
      narrative: `Forecast generated using rule-based climate economics model. Policy stringency set to **${policyStringency.toUpperCase()}** and Energy tech set to **${cleanTechAdoption.toUpperCase()}**. Under standard compliance parameters, carbon allowances are projected to rise due to ratcheting caps. If federal policies expand ($100% tax or high subsidy), nested prices are expected to follow upward trajectories. Recommending hedging strategies for industrial consumers in CCA and WCA markets.`,
      disclaimer: "Disclaimer: Projections are simulated based on historical trends and rule-based energy policy indices."
    });
  }

  try {
    const prompt = `Act as an expert US carbon market analyst and climate economist. Estimate the 2026, 2027, 2028, and 2030 carbon prices (in USD per metric ton) for the following US markets based on these user-selected scenario inputs:
- State/Regional Direct Policy Stringency (Cap tightening, regulatory pressure): **${policyStringency}** (options: high, benchmark, lax)
- US Economic & Energy Demand Growth context: **${economicGrowth}** (options: high, benchmark, recession)
- Clean Technology Adoption & Disruptive Innovation speed: **${cleanTechAdoption}** (options: disruptive, standard, fossil)
- Federal Policy intervention: **${federalTaxPolicy}** (options: none, tax, subsidy)

Consider:
- California CCA baseline is ~$41.50 (broad sector cap). Strong linkage potential with WA and Quebec.
- Washington WCA baseline is ~$36.20 (historically volatile, linkage talks with CA).
- RGGI baseline is ~$18.90 (covers power sector in Northeast/Mid-Atlantic states).
- Voluntary Carbon Markets (VCM) premium forestry/removal baseline is ~$8.50.

Generate a highly informative, detailed scientific forecast with custom price estimations for each market (CCA, WCA, RGGI, VCM) for 2026, 2027, 2028, and 2030. Provide a complete market impact analysis narrative (150-200 words), primary driver, and confidence level. Use markdown formatting inside the narrative.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["prices", "confidence", "primaryDriver", "narrative", "disclaimer"],
          properties: {
            prices: {
              type: Type.OBJECT,
              description: "Estimated prices per metric ton for each market.",
              required: ["CCA", "WCA", "RGGI", "VCM"],
              properties: {
                CCA: {
                  type: Type.OBJECT,
                  required: ["name", "2026", "2027", "2028", "2030"],
                  properties: {
                    name: { type: Type.STRING },
                    "2026": { type: Type.NUMBER },
                    "2027": { type: Type.NUMBER },
                    "2028": { type: Type.NUMBER },
                    "2030": { type: Type.NUMBER }
                  }
                },
                WCA: {
                  type: Type.OBJECT,
                  required: ["name", "2026", "2027", "2028", "2030"],
                  properties: {
                    name: { type: Type.STRING },
                    "2026": { type: Type.NUMBER },
                    "2027": { type: Type.NUMBER },
                    "2028": { type: Type.NUMBER },
                    "2030": { type: Type.NUMBER }
                  }
                },
                RGGI: {
                  type: Type.OBJECT,
                  required: ["name", "2026", "2027", "2028", "2030"],
                  properties: {
                    name: { type: Type.STRING },
                    "2026": { type: Type.NUMBER },
                    "2027": { type: Type.NUMBER },
                    "2028": { type: Type.NUMBER },
                    "2030": { type: Type.NUMBER }
                  }
                },
                VCM: {
                  type: Type.OBJECT,
                  required: ["name", "2026", "2027", "2028", "2030"],
                  properties: {
                    name: { type: Type.STRING },
                    "2026": { type: Type.NUMBER },
                    "2027": { type: Type.NUMBER },
                    "2028": { type: Type.NUMBER },
                    "2030": { type: Type.NUMBER }
                  }
                }
              }
            },
            confidence: { type: Type.STRING, description: "Confidence level e.g. High, Medium, Low based on parameters" },
            primaryDriver: { type: Type.STRING, description: "E.g. Policy design, energy transition rate" },
            narrative: { type: Type.STRING, description: "A detailed analysis narrative (150-200 words) using standard markdown." },
            disclaimer: { type: Type.STRING, description: "A scientific disclaimer regarding speculative models." }
          }
        },
        systemInstruction: "You are a professional climate policy researcher and carbon trading desk quant. Provide realistic pricing projections that match climate economic principles. Ensure prices don't behave erratically but react logically to the parameters (e.g. higher policy stringency and federal tax drive prices UP; fast clean-tech reduces compliance allowance demand slightly, lowering fossil fuel demand but tightening the overall regulatory resolve)."
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini API Error in forecast:", error);
    return res.status(500).json({ error: "Failed to generate forecasting model. Please check configuration." });
  }
});

// API Route 2: Interactive US Carbon Analyst Chat (Knowledge Retrieval & Grounding)
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  const ai = getAI();

  if (!ai) {
    // Provide a standardized rule-based advisor response if Gemini is not configured
    const lastUserMessage = messages[messages.length - 1]?.content || "";
    let reply = "I am operating in fallback mode because the Gemini API Key is not configured. However, I can still provide expert guidance: \n\n";
    if (lastUserMessage.toLowerCase().includes("california") || lastUserMessage.toLowerCase().includes("cca")) {
      reply += "The California (CCA) market is the cornerstone of US compliance carbon index. Currently hovering around $41.50/ton. Linking with Quebec provides liquidity, while potential WA linkage will integrate the West Coast.";
    } else if (lastUserMessage.toLowerCase().includes(" rggi")) {
      reply += "RGGI (Regional Greenhouse Gas Initiative) covers the northeast power sector. Clean-air caps are tightenings and prices hit records around $18-$19 recently. It remains a reliable, stable carbon price indicator.";
    } else if (lastUserMessage.toLowerCase().includes("washington") || lastUserMessage.toLowerCase().includes("wca")) {
      reply += "Washington's WCA market (Climate Commitment Act) had extreme volatility (peaks of $63 then dropped to ~$28). Initiatives to repeal it failed in late 2024, restoring market confidence and climbing back above $35.";
    } else {
      reply += "When evaluating the US carbon market pricing, keep in mind: \n1. **Compliance Markets** (CCA, WCA, RGGI) are legally mandated caps with structural floor and ceiling prices (containment reserves).\n2. **Voluntary Markets** (VCM) exist for voluntary corporate responsibility, heavily focused on removal credits (nature-based vs tech-based e.g. Biochar, DAC).";
    }
    return res.json({ content: reply });
  }

  try {
    // Format previous messages for the Gemini SDK
    // The chats.create structure is elegant, let's use gemini-3.5-flash
    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }));

    const lastMessage = messages[messages.length - 1]?.content || "Hello";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...history,
        { role: "user", parts: [{ text: lastMessage }] }
      ],
      config: {
        systemInstruction: "You are 'US Carbon Analyst', a highly informative senior climate macroeconomist specializing in North American carbon pricing markets (specifically WCI/California CCA, Washington WCA, RGGI, and Voluntary Carbon Markets). Respond with high-quality, quantitative, structured feedback. Cite real US carbon pricing concepts (such as allowance auctions, emissions containment reserves [ECR], carbon direct removal [CDR], cap tightening, linkage negotiations, and the Inflation Reduction Act [IRA]). Speak clearly, objectively, and avoid financial advising disclaimers on every single sentence - instead state your insights professionally."
      }
    });

    return res.json({ content: response.text });
  } catch (error: any) {
    console.error("Gemini API Error in chat:", error);
    return res.status(500).json({ error: "Failed to process chat with Carbon Analyst." });
  }
});

// Setup Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
