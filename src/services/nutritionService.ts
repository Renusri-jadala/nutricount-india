import { GoogleGenAI, Type } from "@google/genai";

// Use import.meta.env for Vite environments (local)
// The fallback is for environments that might inject process.env (like AI Studio)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export interface NutritionInfo {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingSize: string;
  isIndianFood: boolean;
}

export async function getNutritionInfo(query: string): Promise<NutritionInfo[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide nutritional information for the following food query: "${query}". 
    Focus on accuracy for both global and Indian foods. 
    If the query is generic (e.g., "Indian breakfast"), provide a list of common items.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER },
            fat: { type: Type.NUMBER },
            fiber: { type: Type.NUMBER },
            servingSize: { type: Type.STRING },
            isIndianFood: { type: Type.BOOLEAN },
          },
          required: ["name", "calories", "protein", "carbs", "fat", "fiber", "servingSize", "isIndianFood"],
        },
      },
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse nutrition info", e);
    return [];
  }
}
