import { setTimeout as delay } from "node:timers/promises";
import { ai } from "../config/gemini-client.js";

export const createEmbedding = async (chunks) => {
  const embeddings = [];

  for (let index = 0; index < chunks.length; index++) {
    if (index > 0) await delay(1000);

    const response = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: chunks[index],
      config: { outputDimensionality: 768 },
    });

    embeddings.push(response.embeddings[0]);
  }

  return embeddings;
};
