const unwantedLines = [
  /^for other uses, see .*disambiguation\.?$/i,
  /^duration:\s.*$/i,
  /^recorded .*$/i,
  /^.*'s voice$/i,
  /^(awards full list|signature|vte)$/i,
  /^(this article is part of|a series about)$/i,
  /^(personal|companies|politics|in the arts and media)$/i,
  /^(see also:|references$|external links$)/i,
  /^(sam altman|altman|elon musk|musk|dario amodei|amodei) (in|meeting with|on his main goals)\b/i,
];

export function cleanText(text) {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim());

  // Wikipedia-style text dumps often put an infobox before the article prose.
  // Start at the first substantial sentence so those fields do not enter chunks.
  const firstArticleLine = lines.findIndex(isArticleParagraph);
  const articleLines = firstArticleLine === -1 ? lines : lines.slice(firstArticleLine);

  const cleanedLines = [];
  for (const line of articleLines) {
    if (line && unwantedLines.some((pattern) => pattern.test(line))) continue;

    if (!line && cleanedLines.at(-1) === "") continue;
    cleanedLines.push(line);
  }

  return cleanedLines.join("\n").trim();
}

function isArticleParagraph(line) {
  const wordCount = line.split(/\s+/).filter(Boolean).length;
  return wordCount >= 20 && /[.!?]/.test(line);
}
