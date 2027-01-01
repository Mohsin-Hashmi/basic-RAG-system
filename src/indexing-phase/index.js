import { createChunks } from "./creating-chunks.js";
import { readFile } from "node:fs/promises";
import { CHUNK_SIZE, OVERLAP_SIZE } from "../config/constant.js";
import { createEmbedding } from "./create-embedding.js";
import { storeEmbedding } from "./storing-embedding.js";
import { randomUUID } from "node:crypto";

const source = "sam.txt";

const fileContent = await readFile(`./src/knowledge-base/${source}`, "utf-8");

const chunks = createChunks({
  fileContent,
  chunkSize: CHUNK_SIZE,
  overlap: OVERLAP_SIZE,
});

console.log(`Total chunks created: ${chunks.length}`);

// console.log(chunks);

//meta data for each chunk
const metadata = chunks.map((chunk, index) => ({
  id: randomUUID(),
  source,
  chunkIndex: index,
  content: chunk,
}));

const embeddings = await createEmbedding(chunks);

console.log("Total embeddings created:", embeddings.length);

await storeEmbedding(embeddings, metadata);
