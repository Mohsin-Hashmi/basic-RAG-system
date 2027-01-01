import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const markdownUrl = new URL(
  "../docs/rag-improvements-learning-guide.md",
  import.meta.url,
);
const pdfUrl = new URL(
  "../docs/rag-improvements-learning-guide.pdf",
  import.meta.url,
);

const markdown = await readFile(markdownUrl, "utf8");
const blocks = parseMarkdown(markdown);
const pages = layoutPages(blocks);
await writeFile(pdfUrl, createPdf(pages));

console.log(`Created ${fileURLToPath(pdfUrl)}`);

function parseMarkdown(markdownText) {
  const lines = markdownText.split(/\r?\n/);
  const blocks = [];

  for (let index = 0; index < lines.length; ) {
    const line = lines[index].trim();

    if (!line) {
      index += 1;
      continue;
    }

    if (line === "<!-- pagebreak -->") {
      blocks.push({ type: "pagebreak" });
      index += 1;
      continue;
    }

    if (line.startsWith("```") ) {
      const code = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        code.push(lines[index].replace(/\s+$/, ""));
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", lines: code });
      continue;
    }

    if (line.startsWith("# ")) {
      blocks.push({ type: "title", text: line.slice(2) });
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", text: line.slice(3) });
      index += 1;
      continue;
    }

    if (line.startsWith("- ")) {
      blocks.push({ type: "bullet", text: line.slice(2) });
      index += 1;
      continue;
    }

    if (/^\d+\. /.test(line)) {
      const match = line.match(/^(\d+)\. (.*)$/);
      blocks.push({ type: "number", number: match[1], text: match[2] });
      index += 1;
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !lines[index].trim().startsWith("#") &&
      !lines[index].trim().startsWith("```") &&
      !lines[index].trim().startsWith("<!--") &&
      !lines[index].trim().startsWith("- ") &&
      !/^\d+\. /.test(lines[index].trim())
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

function layoutPages(blocks) {
  const pages = [[]];
  let y = 716;

  for (const block of blocks) {
    if (block.type === "pagebreak") {
      pages.push([]);
      y = 716;
      continue;
    }

    const measured = measureBlock(block);
    if (y - measured.height < 48) {
      pages.push([]);
      y = 716;
    }

    pages.at(-1).push({ ...block, y });
    y -= measured.height;
  }

  return pages.filter((page) => page.length > 0);
}

function measureBlock(block) {
  if (block.type === "title") {
    return { height: 48 + wrap(block.text, 40).length * 30 };
  }
  if (block.type === "heading") {
    return { height: 26 + wrap(block.text, 66).length * 20 };
  }
  if (block.type === "code") {
    const lineCount = block.lines.reduce(
      (total, line) => total + wrapCode(line, 91).length,
      0,
    );
    return { height: lineCount * 12 + 20 };
  }
  const width = block.type === "bullet" || block.type === "number" ? 82 : 92;
  return { height: wrap(block.text, width).length * 15 + 9 };
}

function createPdf(pages) {
  const pageObjects = [];
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>",
  ];

  pages.forEach((page, pageIndex) => {
    const content = renderPage(page, pageIndex + 1, pages.length);
    const contentId = objects.length + 1;
    objects.push(
      `<< /Length ${Buffer.byteLength(content, "ascii")} >>\nstream\n${content}\nendstream`,
    );

    const pageId = objects.length + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    pageObjects.push(`${pageId} 0 R`);
  });

  objects[1] = `<< /Type /Pages /Kids [${pageObjects.join(" ")}] /Count ${pageObjects.length} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "ascii");
}

function renderPage(blocks, pageNumber, pageCount) {
  const commands = [
    "0.08 0.36 0.42 rg",
    "54 746 504 2 re f",
    textCommand("F2", 8, 54, 758, "BASIC RAG SYSTEM  /  LEARNING GUIDE", "0.08 0.36 0.42"),
  ];

  for (const block of blocks) {
    let y = block.y;

    if (block.type === "title") {
      y -= 8;
      for (const line of wrap(block.text, 40)) {
        commands.push(textCommand("F2", 25, 54, y, line, "0.10 0.18 0.24"));
        y -= 32;
      }
      continue;
    }

    if (block.type === "heading") {
      y -= 3;
      for (const line of wrap(block.text, 66)) {
        commands.push(textCommand("F2", 15, 54, y, line, "0.08 0.36 0.42"));
        y -= 20;
      }
      continue;
    }

    if (block.type === "code") {
      const codeLines = block.lines.flatMap((line) => wrapCode(line, 91));
      const boxHeight = codeLines.length * 12 + 12;
      commands.push(`q 0.95 0.96 0.97 rg 50 ${y - boxHeight + 5} 512 ${boxHeight} re f Q`);
      y -= 9;
      for (const line of codeLines) {
        commands.push(textCommand("F3", 8, 60, y, line, "0.15 0.20 0.25"));
        y -= 12;
      }
      continue;
    }

    let prefix = "";
    let x = 54;
    let textWidth = 92;
    if (block.type === "bullet") {
      prefix = "- ";
      x = 64;
      textWidth = 82;
    } else if (block.type === "number") {
      prefix = `${block.number}. `;
      x = 64;
      textWidth = 82;
    }

    const lines = wrap(block.text, textWidth);
    lines.forEach((line, index) => {
      commands.push(
        textCommand("F1", 10, x, y - index * 15, `${index === 0 ? prefix : "  "}${line}`, "0.16 0.19 0.22"),
      );
    });
  }

  commands.push("0.78 0.82 0.84 RG 54 39 m 558 39 l S");
  commands.push(textCommand("F1", 8, 54, 25, "Learn one improvement at a time", "0.35 0.40 0.44"));
  commands.push(textCommand("F1", 8, 514, 25, `${pageNumber} / ${pageCount}`, "0.35 0.40 0.44"));
  return commands.join("\n");
}

function textCommand(font, size, x, y, text, color) {
  return `${color} rg BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`;
}

function wrap(text, maxCharacters) {
  const words = text.replace(/`/g, "").split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxCharacters && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function wrapCode(line, maxCharacters) {
  if (!line) return [" "];
  const pieces = [];
  for (let index = 0; index < line.length; index += maxCharacters) {
    pieces.push(line.slice(index, index + maxCharacters));
  }
  return pieces;
}

function escapePdfText(text) {
  return text
    .replace(/[^\x20-\x7E]/g, "?")
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}
