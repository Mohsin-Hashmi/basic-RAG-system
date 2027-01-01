import { ai } from "../config/gemini-client.js";
import "dotenv/config";

export const createEmbedding = async (chunks) => {
  const responses = [];

  for (const chunk of chunks) {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: chunk,
      config: { outputDimensionality: 768 },
    });

    responses.push(response.embeddings[0]);
  }

  return responses;
};
