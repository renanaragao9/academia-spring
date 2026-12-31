export type Inline = { kind: "text" | "code" | "link"; text: string } | { kind: "bold" | "italic" | "strike"; children: Inline[] };

export type Block = { kind: "text" | "quote"; lines: string[] } | { kind: "list"; lines: string[] };

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|~~[^~\n]+~~|\*[^*\s][^*\n]*\*|https?:\/\/[^\s<>"']+)/g;
const TRAILING = /[.,;:!?)\]}*~]+$/;

export function parseInline(text: string): Inline[] {
  return text.split(INLINE).flatMap((part, index): Inline[] => {
    if (!part) return [];
    if (index % 2 === 0) return [{ kind: "text", text: part }];
    if (part.startsWith("`")) return [{ kind: "code", text: part.slice(1, -1) }];
    if (part.startsWith("**")) return [{ kind: "bold", children: parseInline(part.slice(2, -2)) }];
    if (part.startsWith("~~")) return [{ kind: "strike", children: parseInline(part.slice(2, -2)) }];
    if (part.startsWith("*")) return [{ kind: "italic", children: parseInline(part.slice(1, -1)) }];

    const url = part.replace(TRAILING, "");
    const rest = part.slice(url.length);

    return rest ? [{ kind: "link", text: url }, { kind: "text", text: rest }] : [{ kind: "link", text: url }];
  });
}

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];

  for (const line of text.split("\n")) {
    const kind = line.startsWith("- ") ? "list" : line.startsWith("> ") ? "quote" : "text";
    const content = kind === "text" ? line : line.slice(2);
    const last = blocks.at(-1);
    if (last?.kind === kind) last.lines.push(content);
    else blocks.push({ kind, lines: [content] });
  }

  return blocks;
}

function flatten(parts: readonly Inline[]): string {
  return parts.map((part) => ("children" in part ? flatten(part.children) : part.text)).join("");
}

export function plainText(text: string): string {
  return parseBlocks(text)
    .flatMap(({ lines }) => lines)
    .map((line) => flatten(parseInline(line)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function linksOf(text: string): string[] {
  const collect = (parts: readonly Inline[]): string[] => parts.flatMap((part) => ("children" in part ? collect(part.children) : part.kind === "link" ? [part.text] : []));

  return [...new Set(text.split("\n").flatMap((line) => collect(parseInline(line))))];
}

export function shortUrl(url: string): string {
  const text = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  return text.length > 48 ? `${text.slice(0, 47)}…` : text;
}

export function wrapSelection(value: string, start: number, end: number, mark: string): { value: string; start: number; end: number } {
  return {
    value: value.slice(0, start) + mark + value.slice(start, end) + mark + value.slice(end),
    start: start + mark.length,
    end: end + mark.length,
  };
}

export function prefixLines(value: string, start: number, end: number, mark: string): { value: string; start: number; end: number } {
  const from = value.lastIndexOf("\n", start - 1) + 1;
  const block = value
    .slice(from, end)
    .split("\n")
    .map((line) => mark + line)
    .join("\n");

  return { value: value.slice(0, from) + block + value.slice(end), start: from + block.length, end: from + block.length };
}
