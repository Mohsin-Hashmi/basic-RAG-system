import { createEmbedding } from "../indexing-phase/create-embedding.js";
import { retrieveChunks } from "./retreive-chunks.js";
import { createContextWindow } from "./context-window.js";

const userQuery = "Who is mohsin hashmi?";

// Create an embedding for the user query
const [queryEmbedding] = await createEmbedding([userQuery]);

const chunks = await retrieveChunks(queryEmbedding.values);
const context = chunks.points
  .map(({ payload }) => {
    const numberedContent = payload.content
      .split(/\r?\n/)
      .map((line, index) => `${index + 1}: ${line}`)
      .join("\n");

    return [
      `Source: ${payload.source}`,
      `Chunk: ${payload.chunkIndex}`,
      "Chunk-local lines:",
      numberedContent,
    ].join("\n");
  })
  .join("\n\n---\n\n");

const answer = await createContextWindow(context, userQuery);
console.log(answer);
