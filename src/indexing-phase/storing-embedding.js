import { qdrant } from "../config/qdrant-client.js";

await qdrant.createCollection("people", {
  vectors: { size: 768, distance: "Cosine" },
});

export async function storeEmbedding(embeddings, metadata) {
  const points = embeddings.map((embedding, index) => ({
    id: metadata[index].id,
    vector: embedding.values,
    payload: metadata[index],
  }));

  await qdrant.upsert("people", { points });
}
