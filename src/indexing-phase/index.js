import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { CHUNK_SIZE, OVERLAP_SIZE } from "../config/constant.js";
import { createChunks } from "./creating-chunks.js";
import { createEmbedding } from "./create-embedding.js";
import { storeEmbedding } from "./storing-embedding.js";
import { cleanText } from "../config/clean-text.js";

async function indexFile(fileUrl) {
  const source = basename(fileURLToPath(fileUrl));
  const fileContent = await readFile(fileUrl, "utf-8");
  const cleanedContent = cleanText(fileContent);

  const chunks = createChunks({
    fileContent: cleanedContent,
    chunkSize: CHUNK_SIZE,
    overlap: OVERLAP_SIZE,
  });

  const metadata = chunks.map((content, chunkIndex) => ({
    id: randomUUID(),
    source,
    chunkIndex,
    content,
  }));

  const embeddings = await createEmbedding(chunks);
  await storeEmbedding(embeddings, metadata);

  console.log(`Indexed ${source}: ${chunks.length} chunk(s).`);
}

const knowledgeBaseUrl = new URL("../knowledge-base/", import.meta.url);

await indexFile(new URL("sam.txt", knowledgeBaseUrl));
await indexFile(new URL("musk.txt", knowledgeBaseUrl));
await indexFile(new URL("dario.txt", knowledgeBaseUrl));
