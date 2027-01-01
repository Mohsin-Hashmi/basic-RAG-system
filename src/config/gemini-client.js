import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing from the environment");
}

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
