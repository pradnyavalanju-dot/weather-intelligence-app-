import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json());

  // API Route: Get AI-powered weather recommendations using Gemini
  app.post("/api/recommendations", async (req, res) => {
    try {
      const { weatherData, cityName } = req.body;

      if (!weatherData) {
        return res.status(400).json({ error: "Missing weatherData in request body." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(503).json({
          error: "Gemini API key is not configured. Please add your GEMINI_API_KEY to Secrets in the AI Studio settings.",
          isConfigError: true
        });
      }

      // Lazy-initialize GoogleGenAI
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Construct a detailed weather details prompt for Gemini
      const prompt = `
        Analyze the following weather data for the city of "${cityName}" and provide a highly practical meteorological intelligence advisory.

        Current Weather:
        - Temperature: ${weatherData.current.temperature_2m}°C
        - Apparent Temperature: ${weatherData.current.apparent_temperature}°C
        - Humidity: ${weatherData.current.relative_humidity_2m}%
        - Wind Speed: ${weatherData.current.wind_speed_10m} km/h
        - Rain/Snow Precipitation: ${weatherData.current.precipitation} mm
        - Weather Code: ${weatherData.current.weather_code} (0: Clear, 1-3: Partly Cloudy/Overcast, 45-48: Fog, 51-55: Drizzle, 61-65: Rain, 71-77: Snow, 80-82: Showers, 95-99: Thunderstorms)

        7-Day Forecast (Daily Max/Min Temperatures and precipitation sums):
        ${weatherData.daily.time.map((time: string, idx: number) => {
          return `- Day ${idx + 1} (${time}): Max ${weatherData.daily.temperature_2m_max[idx]}°C, Min ${weatherData.daily.temperature_2m_min[idx]}°C, Rain Sum: ${weatherData.daily.precipitation_sum[idx]}mm, Max UV Index: ${weatherData.daily.uv_index_max[idx]}`;
        }).join("\n")}

        Generate a structured response adhering strictly to the JSON schema. Be highly descriptive, conversational, encouraging, and clear. Avoid engineering jargon or simulated status fields.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are an expert meteorological intelligence agent. Your job is to analyze weather metrics and generate a highly personalized, practical, and structured daily intelligence report.
          Suggest realistic, actionable clothing suggestions (e.g. layers, sunscreen, hats, thermal wear, or breathable materials), outline 3 realistic indoor/outdoor activities suited perfectly for this exact weather, identify safety/health alerts (such as wind chills, high UV warnings, hypothermia risk, hydration notes, or storm preparation), and write a cohesive, warm 2-3 sentence overview summary of the current meteorological mood of the day. Do not invent simulated metadata or console logs. Keep response helpful and encouraging.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "A cohesive, elegant 2-3 sentence summary of the weather's general mood, overall impact, and a friendly recommendation.",
              },
              clothingAdvice: {
                type: Type.OBJECT,
                properties: {
                  head: { type: Type.STRING, description: "Headwear recommendations (e.g., sunglasses, sun hats, knit beanies, or none)." },
                  body: { type: Type.STRING, description: "Main clothing layers (e.g., breathable tee, light sweater, windbreaker, heavy coat, or rain jacket)." },
                  legs: { type: Type.STRING, description: "Bottom wear recommendations (e.g., shorts, jeans, thermal pants, water-resistant pants)." },
                  accessories: { type: Type.STRING, description: "Other items (e.g., umbrella, gloves, scarf, sunscreen, hydration pack)." }
                },
                required: ["head", "body", "legs", "accessories"]
              },
              activities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of the activity (e.g., Indoor Museum Visit, Evening Jog, Cozy Reading, Hiking)." },
                    suitability: { type: Type.STRING, description: "One of: 'Highly Recommended', 'Viable', 'Not Recommended'." },
                    reason: { type: Type.STRING, description: "Brief explanation of why it is suitable or not based on current/upcoming weather." }
                  },
                  required: ["name", "suitability", "reason"]
                },
                description: "Exactly 3 activities perfect or adapted for this weather."
              },
              alerts: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                },
                description: "Crucial health or safety warnings (e.g., High UV Index, extreme temperature risk, heavy storm, wind hazard). Leave empty if there are no major safety concerns."
              }
            },
            required: ["summary", "clothingAdvice", "activities", "alerts"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text from Gemini API.");
      }

      const parsedJSON = JSON.parse(responseText.trim());
      res.json(parsedJSON);

    } catch (err: any) {
      console.error("Error in AI recommendation endpoint:", err);
      res.status(500).json({ error: err.message || "Internal server error fetching weather advisory." });
    }
  });

  // Vite Integration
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
    console.log(`[Server] Weather Intelligence App running on http://localhost:${PORT}`);
  });
}

startServer();
