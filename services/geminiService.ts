import { GoogleGenAI, Type } from "@google/genai";
import { DayStats, UserSettings, WeightEntry } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to get model based on complexity
const getModel = () => {
    return 'gemini-2.5-flash'; 
};

export const estimateCalories = async (foodDescription: string): Promise<{ name: string; calories: number } | null> => {
  if (!apiKey) return null;

  try {
    const response = await ai.models.generateContent({
      model: getModel(),
      contents: `Estimate the calories for: "${foodDescription}". Return a JSON object with "name" (short concise name) and "calories" (number).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.INTEGER }
          },
          required: ["name", "calories"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Error estimating calories:", error);
    return null;
  }
};

export const estimateExercise = async (exerciseDescription: string): Promise<{ type: string; caloriesBurned: number; durationMinutes: number } | null> => {
    if (!apiKey) return null;
  
    try {
      const response = await ai.models.generateContent({
        model: getModel(),
        contents: `Analyze this exercise: "${exerciseDescription}". Return JSON with "type" (activity name), "caloriesBurned" (estimated total), and "durationMinutes" (integer, estimate if not provided).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              caloriesBurned: { type: Type.INTEGER },
              durationMinutes: { type: Type.INTEGER }
            },
            required: ["type", "caloriesBurned", "durationMinutes"]
          }
        }
      });
  
      const text = response.text;
      if (!text) return null;
      return JSON.parse(text);
    } catch (error) {
      console.error("Error estimating exercise:", error);
      return null;
    }
  };

export const getDailyHealthInsight = async (
  stats: DayStats, 
  settings: UserSettings, 
  weightHistory: WeightEntry[]
): Promise<string> => {
  if (!apiKey) return "Configura tu API Key para recibir consejos personalizados.";

  const totalCalories = stats.foods.reduce((acc, f) => acc + f.calories, 0);
  const totalBurned = stats.exercises.reduce((acc, e) => acc + e.caloriesBurned, 0);
  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : "unknown";

  const prompt = `
    Act as a friendly, minimalist health coach.
    User Context:
    - Name: ${settings.name}
    - Daily Calorie Goal: ${settings.dailyCalorieGoal}
    - Calories Consumed Today: ${totalCalories}
    - Calories Burned Today: ${totalBurned}
    - Water Intake: ${stats.waterIntake} / ${settings.dailyWaterGoal} ml
    - Current Weight: ${currentWeight} kg
    - Target Weight: ${settings.targetWeight} kg
    
    Provide a short, motivating paragraph (max 60 words) analyzing their day and offering one specific, actionable tip. Use a calm, encouraging tone. Respond in Spanish.
  `;

  try {
    const response = await ai.models.generateContent({
      model: getModel(),
      contents: prompt,
    });
    return response.text || "Sigue adelante, lo estás haciendo bien.";
  } catch (error) {
    console.error("Error getting insight:", error);
    return "No pude conectar con tu coach virtual en este momento.";
  }
};