export function createChunks({ fileContent, chunkSize, overlap }) {
  if (typeof fileContent !== "string") {
    throw new TypeError("fileContent must be a string");
  }

  if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
    throw new Error("chunkSize must be a positive integer");
  }

  if (!Number.isInteger(overlap) || overlap < 0 || overlap >= chunkSize) {
    throw new Error("overlap must be >= 0 and less than chunkSize");
  }

  const text = fileContent.trim();
  if (!text) return [];

  // Keep paragraph boundaries where possible.
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  // Break oversized paragraphs into sentence-sized pieces.
  const units = paragraphs.flatMap((paragraph) => {
    if (paragraph.length <= chunkSize) return [paragraph];

    return paragraph
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
  });

  const chunks = [];
  let current = "";

  for (const unit of units) {
    // A single sentence may still be too large; split it at word boundaries.
    if (unit.length > chunkSize) {
      if (current) {
        chunks.push(current);
        current = "";
      }

      let piece = "";
      for (const word of unit.split(/\s+/)) {
        const candidate = piece ? `${piece} ${word}` : word;

        if (candidate.length > chunkSize && piece) {
          chunks.push(piece);
          piece = word;
        } else {
          piece = candidate;
        }
      }

      if (piece) current = piece;
      continue;
    }

    const separator = current ? "\n\n" : "";
    const candidate = `${current}${separator}${unit}`;

    if (candidate.length <= chunkSize) {
      current = candidate;
      continue;
    }

    if (current) chunks.push(current);

    // Carry a small tail of the previous chunk into the next one.
    const tail = current.slice(-overlap).trim();
    current = tail ? `${tail}\n\n${unit}` : unit;
  }

  if (current) chunks.push(current);

  return chunks;
}
