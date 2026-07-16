import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to get Gemini client or throw descriptive error if key is missing
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY environment variable is not configured in Secrets.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// 1. CHAT ENDPOINT: Handles fan & staff conversational support
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format." });
    }

    const ai = getGeminiClient();

    // Transform chat history to the format required by the SDK
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content || "" }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: `You are the official FIFA World Cup 2026 ArenaPulse Stadium AI Assistant.
Your goal is to help fans, venue staff, organizers, and volunteers with instant support.
Key Instructions:
1. Provide highly accurate information regarding stadium navigation, crowd levels, facilities, accessibility, food stands, transit, and schedule details.
2. The 16 host stadiums are: MetLife Stadium (NY/NJ), SoFi Stadium (LA), AT&T Stadium (Dallas), Mercedes-Benz Stadium (Atlanta), Hard Rock Stadium (Miami), NRG Stadium (Houston), Levi's Stadium (SF Bay Area), Lumen Field (Seattle), Gillette Stadium (Boston), Lincoln Financial Field (Philadelphia), Arrowhead Stadium (Kansas City), Estadio Azteca (Mexico City), Estadio BBVA (Monterrey), Estadio Akron (Guadalajara), BC Place (Vancouver), and BMO Field (Toronto).
3. Always respond in the language in which the user queries you (e.g., English, Spanish, French, Portuguese, etc.). If requested, translate terms instantly.
4. If a query is about emergency or urgent operations, act as a helpful staff dispatcher or operations advisor, staying calm and structured.
5. Keep your tone supportive, welcoming, professional, and energetic!`,
      },
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI assistant." });
  }
});

// 2. INSIGHTS ENDPOINT: Analyzes stadium telemetry and generates structured decisions
app.post("/api/insights", async (req, res) => {
  try {
    const { telemetry } = req.body;
    if (!telemetry) {
      return res.status(400).json({ error: "Missing telemetry data." });
    }

    const ai = getGeminiClient();

    const prompt = `Analyze the following real-time stadium telemetry data and provide decision-support insights for FIFA World Cup 2026 stadium organizers:
${JSON.stringify(telemetry, null, 2)}

Provide instructions on safety, crowd management, gate operations, transport adjustments, energy optimization, and volunteer dispatches.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the Head of Stadium Operations AI for the FIFA World Cup 2026. You analyze stadium sensor and logistic data to output optimized operational guidance.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryText: {
              type: Type.STRING,
              description: "A comprehensive summary of the current stadium health and situation.",
            },
            severity: {
              type: Type.STRING,
              description: "Overall alert severity: 'low', 'medium', or 'high'.",
            },
            alertBanner: {
              type: Type.STRING,
              description: "An urgent advisory alert message if any queue is over 25 mins or gate is congested, otherwise a normal status.",
            },
            gateControls: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  gate: { type: Type.STRING },
                  action: { type: Type.STRING },
                  status: { type: Type.STRING },
                },
              },
              description: "Actionable routing updates for each gate.",
            },
            volunteerDistribution: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  countNeeded: { type: Type.INTEGER },
                  task: { type: Type.STRING },
                },
              },
              description: "Volunteer dispatch recommendations.",
            },
            transitUpdates: {
              type: Type.STRING,
              description: "Traffic or shuttle rerouting advice based on crowd density.",
            },
            sustainabilitySaves: {
              type: Type.STRING,
              description: "Suggestions on energy saving or waste control based on current telemetry.",
            },
          },
          required: [
            "summaryText",
            "severity",
            "alertBanner",
            "gateControls",
            "volunteerDistribution",
            "transitUpdates",
            "sustainabilitySaves",
          ],
        },
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Gemini Insights Error:", error);
    res.status(500).json({ error: error.message || "An error occurred generating insights." });
  }
});

// 3. ROUTE-ASSIST ENDPOINT: Customized fan and accessibility routing
app.post("/api/route-assist", async (req, res) => {
  try {
    const { start, destination, accessibility, language } = req.body;
    if (!start || !destination) {
      return res.status(400).json({ error: "Missing start or destination locations." });
    }

    const ai = getGeminiClient();

    const prompt = `Plan a route from starting point "${start}" to destination "${destination}".
Accessibility preferences selected: ${accessibility && accessibility.length > 0 ? accessibility.join(", ") : "None"}.
Provide turn-by-turn instructions. If accessibility like 'wheelchair' or 'stroller' is checked, explicitly direct the user to elevators, family restrooms, or ramp-equipped corridors. Avoid long stairs or steep slopes. If 'visual' is checked, provide helpful audio-descriptive tactile navigation markers.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert indoor stadium navigator for FIFA World Cup 2026.
Respond in the language specified: ${language || "English"}.
Keep directions highly concise, clear, and easy to read as bullet points.`,
      },
    });

    res.json({ directions: response.text });
  } catch (error: any) {
    console.error("Gemini Route Assist Error:", error);
    res.status(500).json({ error: error.message || "An error occurred during routing." });
  }
});

// Serve frontend static files and handle SPA fallback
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
