import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please configure it in the Secrets panel.");
  }
  return new GoogleGenAI({ apiKey });
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateText = async (prompt: string, systemInstruction: string, model: string = "gemini-3-flash-preview", retries = 3) => {
  let delay = 2000;
  for (let i = 0; i < retries; i++) {
    try {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: prompt }] },
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });
      return response.text || "";
    } catch (error: any) {
      const isQuotaError = error.message?.includes("429") || error.message?.includes("RESOURCE_EXHAUSTED");
      if (isQuotaError && i < retries - 1) {
        console.warn(`Quota exceeded, retrying in ${delay}ms... (Attempt ${i + 1}/${retries})`);
        await sleep(delay);
        delay *= 2; // Exponential backoff
        continue;
      }
      console.error(`Error generating text with ${model}:`, error);
      throw error;
    }
  }
  return "";
};
