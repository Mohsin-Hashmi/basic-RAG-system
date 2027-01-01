import { ai } from "../config/gemini-client.js";
import { SYSTEM_INSTRUCTION } from "./system-instruction.js";

export async function createContextWindow(context, query) {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: `Evidence blocks:\n${context}\n\nQuestion:\n${query}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.1,
    },
  });

  return response.text ?? "I don't know based on the provided sources.";
}
