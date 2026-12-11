
import { GoogleGenAI, Type } from "@google/genai";
import { Habit, CompletionLog } from "../types";

const API_KEY = process.env.API_KEY;

export const getAIInsights = async (habits: Habit[], logs: CompletionLog): Promise<any> => {
  if (!API_KEY) return { summary: "AI Insights currently unavailable.", suggestions: [] };

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Format history for context
  const historyString = JSON.stringify({ habits, logs });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a habit coaching expert. Analyze the following habit data and provide feedback: ${historyString}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A brief motivational summary of current progress." },
            suggestions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "3 actionable suggestions to improve consistency or add new habits." 
            }
          },
          required: ["summary", "suggestions"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return { summary: "Could not fetch AI insights at this time.", suggestions: [] };
  }
};
