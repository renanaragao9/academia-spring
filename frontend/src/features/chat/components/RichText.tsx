import { Fragment } from "react";

import { parseBlocks, parseInline, shortUrl, type Inline } from "@/features/chat/utils/richText";

const TAGS = { bold: "strong", italic: "em", strike: "s" } as const;

function Parts({ parts }: { parts: Inline[] }) {
  return parts.map((part, index) => {
    if ("children" in part) {
      const Tag = TAGS[part.kind];

      return (
        <Tag key={index}>
          <Parts parts={part.children} />
        </Tag>
      );
    }
    if (part.kind === "code") {
      return (
        <code key={index} className="rounded bg-foreground/10 px-1 py-0.5 font-mono text-[0.9em]">
          {part.text}
        </code>
      );
    }
    if (part.kind === "link") {
      return (
        <a key={index} href={part.text} target="_blank" rel="noopener noreferrer" title={part.text} className="font-medium underline underline-offset-2">
          {shortUrl(part.text)}
        </a>
      );
    }

    return <Fragment key={index}>{part.text}</Fragment>;
  });
}

export function RichText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-1 wrap-anywhere">
      {parseBlocks(text).map(({ kind, lines }, index) => {
        if (kind === "list") {
          return (
            <ul key={index} className="list-disc pl-5">
              {lines.map((line, item) => (
                <li key={item}>
                  <Parts parts={parseInline(line)} />
                </li>
              ))}
            </ul>
          );
        }
        const content = <Parts parts={parseInline(lines.join("\n"))} />;

        return kind === "quote" ? (
          <blockquote key={index} className="border-l-4 border-brand/60 pl-3 whitespace-pre-wrap text-muted-foreground">
            {content}
          </blockquote>
        ) : (
          <p key={index} className="whitespace-pre-wrap">
            {content}
          </p>
        );
      })}
    </div>
  );
}
