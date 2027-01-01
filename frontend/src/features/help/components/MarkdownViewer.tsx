"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { renderHelpMarkdown, type HelpTocItem } from "@/features/help/utils/renderMarkdown";
import { cn } from "@/lib/utils";

function TopicList({ toc, activeId, onSelect }: { toc: HelpTocItem[]; activeId: string; onSelect: (id: string) => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {toc.map(({ id, text }) => (
        <li key={id}>
          <button
            type="button"
            aria-current={activeId === id ? "location" : undefined}
            onClick={() => onSelect(id)}
            className={cn(
              "w-full cursor-pointer rounded-sm border-l-2 px-2 py-2.5 text-left text-sm leading-snug outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 md:py-1.5 md:text-xs",
              activeId === id ? "border-brand bg-brand/10 font-semibold" : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {text}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function MarkdownViewer({ source }: { source: string }) {
  const { html, toc } = useMemo(() => renderHelpMarkdown(source), [source]);
  const articleRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState(toc[0]?.id ?? "");
  const [isListOpen, setIsListOpen] = useState(false);

  useEffect(() => {
    const headings = articleRef.current?.querySelectorAll<HTMLElement>("h2[id]");
    if (!headings || headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [first] = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (first) setActiveId(first.target.id);
      },
      { rootMargin: "-10% 0px -70% 0px" },
    );

    headings.forEach((heading) => observer.observe(heading));

    return () => observer.disconnect();
  }, [html]);

  function goTo(id: string): void {
    setActiveId(id);
    setIsListOpen(false);
    requestAnimationFrame(() => articleRef.current?.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:gap-6">
      {toc.length > 0 && (
        <details open={isListOpen} onToggle={(event) => setIsListOpen(event.currentTarget.open)} className="rounded-sm border bg-card p-3 md:hidden">
          <summary className="cursor-pointer text-sm font-semibold">Tópicos desta ajuda</summary>
          <div className="pt-3">
            <TopicList toc={toc} activeId={activeId} onSelect={goTo} />
          </div>
        </details>
      )}

      <article
        ref={articleRef}
        className={cn(
          "min-w-0 flex-1 text-sm leading-relaxed wrap-break-word",
          "[&_h2]:mt-7 [&_h2]:mb-3 [&_h2]:scroll-mt-2 [&_h2]:border-b [&_h2]:pb-1.5 [&_h2]:text-lg [&_h2]:font-bold",
          "[&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold",
          "[&_p]:mb-3.5 [&_strong]:font-semibold",
          "[&_ul]:mb-3.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1.5",
          "[&_blockquote]:mb-3.5 [&_blockquote]:rounded-r-sm [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:bg-brand/10 [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote_p]:mb-0",
          "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em]",
          "[&_table]:mb-4 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse",
          "[&_th]:border [&_th]:bg-muted [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:min-w-32 [&_td]:border [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {toc.length > 0 && (
        <aside className="hidden w-56 shrink-0 md:block" aria-label="Tópicos desta ajuda">
          <div className="sticky top-0 border-l pl-4">
            <p className="mb-3 text-xs font-semibold text-muted-foreground">Tópicos</p>
            <TopicList toc={toc} activeId={activeId} onSelect={goTo} />
          </div>
        </aside>
      )}
    </div>
  );
}
