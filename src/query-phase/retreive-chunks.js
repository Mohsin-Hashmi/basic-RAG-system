import { qdrant } from "../config/qdrant-client.js";

export async function retrieveChunks(queryVector) {
  const result = await qdrant.query("people", {
    query: queryVector,
    limit: 3,
    with_payload: true,
  });
  return result;
}
