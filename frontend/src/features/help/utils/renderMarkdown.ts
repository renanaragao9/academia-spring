import { marked } from "marked";

export interface HelpTocItem {
  id: string;
  text: string;
}

export interface RenderedHelp {
  html: string;
  toc: HelpTocItem[];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");
}

export function renderHelpMarkdown(source: string): RenderedHelp {
  const raw = marked.parse(source, { async: false, gfm: true, breaks: false });
  const toc: HelpTocItem[] = [];
  const used = new Set<string>();

  const html = raw.replace(/<h2>([\s\S]*?)<\/h2>/g, (_match, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    const base = slugify(text) || "secao";
    let id = base;
    let suffix = 1;

    while (used.has(id)) id = `${base}-${suffix++}`;

    used.add(id);
    toc.push({ id, text });

    return `<h2 id="${id}">${inner}</h2>`;
  });

  return { html, toc };
}
