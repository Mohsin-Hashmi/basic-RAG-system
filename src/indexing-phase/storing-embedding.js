import { qdrant } from "../config/qdrant-client.js";

await qdrant.createCollection("people", {
  vectors: { size: 768, distance: "Cosine" },
});
export async function storeEmbedding(embeddings, metadata) {
  //creating the points to be stored in qdrant
  const points = embeddings.map((item, index) => ({
    id: metadata[index].id,
    vector: item.values,
    payload: metadata[index],
  }));
  await qdrant.upsert("people", { points });
}
