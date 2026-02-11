
import { GoogleGenAI, Type } from "@google/genai";
import { Direction, LaneState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getTrafficOptimization = async (lanes: LaneState[]) => {
  const prompt = `
    Analyze this 4-way intersection state and provide optimized traffic light timings.
    Current Vehicle Counts:
    ${lanes.map(l => `${l.direction}: ${l.vehicleCount} vehicles waiting`).join('\n')}
    
    Current Green Durations:
    ${lanes.map(l => `${l.direction}: ${l.greenDuration}s`).join('\n')}

    Rules:
    - Minimum green time: 5s
    - Maximum green time: 60s
    - Prioritize lanes with high vehicle counts to reduce overall congestion.
    - Provide a JSON response with recommendedDurations for each direction and reasoning.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedDurations: {
              type: Type.OBJECT,
              properties: {
                NORTH: { type: Type.NUMBER },
                SOUTH: { type: Type.NUMBER },
                EAST: { type: Type.NUMBER },
                WEST: { type: Type.NUMBER },
              },
              required: ["NORTH", "SOUTH", "EAST", "WEST"]
            },
            optimizationReasoning: { type: Type.STRING },
            congestionReport: { type: Type.STRING },
          },
          required: ["recommendedDurations", "optimizationReasoning", "congestionReport"],
        },
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini optimization error:", error);
    return null;
  }
};
