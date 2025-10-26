import { GoogleGenAI, Type } from "@google/genai";
import type { Preferences, MealPlan } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function generateMealPlanFromReceipt(imageBase64: string, preferences: Preferences): Promise<MealPlan> {
  // Step 1: Extract items directly. The validation is implicit: if no items are returned, the image is considered invalid.
  const extractionModel = 'gemini-2.5-flash';
  const extractionPrompt = `Analyze the provided image of a grocery receipt OR a grocery list.
Your task is to identify and extract only the food items listed. The image might be a photo of a store receipt, a screenshot of a digital receipt, a picture of a handwritten list, or a typed list from a notes app.
Be flexible with the format and focus on identifying the food items.
Respond with a JSON object containing a single key "items", which should be an array of strings.
Each string should be a food item. Exclude all non-food items, prices, quantities, and taxes.
If no food items can be found, respond with an empty "items" array, like this: { "items": [] }.`;

  let itemsList: string;
  try {
    const extractionResponse = await ai.models.generateContent({
      model: extractionModel,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
          { text: extractionPrompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of food items found on the receipt or grocery list."
            }
          },
          required: ["items"]
        }
      }
    });
    
    const resultJson = JSON.parse(extractionResponse.text.trim());

    if (!resultJson.items || resultJson.items.length === 0) {
      throw new Error("The uploaded image does not appear to be a grocery receipt or list, or no food items could be identified. Please upload a clear photo.");
    }
    
    itemsList = resultJson.items.join(', ');

  } catch (error) {
    console.error("Error during receipt processing:", error);
    if (error instanceof Error && error.message.includes("grocery receipt")) {
      throw error;
    }
    if (error instanceof SyntaxError) {
      throw new Error("Failed to analyze the receipt. The AI returned an invalid format.");
    }
    throw new Error("Failed to analyze the receipt. The image might be unclear or the AI is temporarily unavailable.");
  }


  // Step 2: Generate the meal plan using the extracted items.
  const planGenerationModel = 'gemini-2.5-flash';
  const planPrompt = `
    As an expert culinary AI named 'Chef Bube', create a personalized 7-day meal plan based on a list of groceries a user just bought.
    Your goal is to design creative, delicious, and practical recipes that make smart use of the available ingredients to minimize food waste.
    
    Available Ingredients: ${itemsList}.
    
    User Preferences:
    - Dietary Needs: ${preferences.diet}
    - Cooking Skill Level: ${preferences.skill}
    - Maximum Preparation Time: ${preferences.prepTime}
    
    For each of the 7 days, provide one unique meal. Assume the user has basic pantry staples like salt, pepper, oil, flour, sugar, and common spices.
    The recipe description should be a single, enticing sentence.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: planGenerationModel,
      contents: planPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING, description: "The day of the week for the meal (e.g., 'Day 1')." },
              recipeName: { type: Type.STRING, description: "The name of the recipe." },
              description: { type: Type.STRING, description: "A short, enticing description of the dish." },
              ingredients: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of ingredients for the recipe."
              },
              instructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Step-by-step cooking instructions."
              }
            },
            required: ["day", "recipeName", "description", "ingredients", "instructions"],
          },
        },
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating meal plan:", error);
    throw new Error("Failed to generate a meal plan. The AI model might be temporarily unavailable.");
  }
}