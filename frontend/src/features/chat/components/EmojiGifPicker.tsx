"use client";

import { Smile } from "lucide-react";
import { useState } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Hint } from "@/components/ui/tooltip";
import { EmojiGrid } from "@/features/chat/components/EmojiGrid";
import { GifSearch } from "@/features/chat/components/GifSearch";
import type { ChatGif } from "@/features/chat/types/chatTypes";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "emoji", label: "Emojis" },
  { id: "gif", label: "GIFs" },
] as const;

interface EmojiGifPickerProps {
  searchGifs: (query: string) => Promise<ChatGif[]>;
  onEmoji: (emoji: string) => void;
  onGif: (url: string) => void;
}

export function EmojiGifPicker({ searchGifs, onEmoji, onGif }: EmojiGifPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<"emoji" | "gif">("emoji");

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Hint label="Emojis e GIFs">
          <button type="button" aria-label="Emojis e GIFs" className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
            <Smile className="size-5" />
          </button>
        </Hint>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-88 max-w-(--radix-popover-content-available-width) gap-2 p-3">
        <div className="flex gap-1">
          {TABS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn("cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold", tab === id ? "bg-brand/15 text-foreground" : "text-muted-foreground hover:bg-muted")}>
              {label}
            </button>
          ))}
        </div>
        {tab === "emoji" ? (
          <EmojiGrid onPick={onEmoji} />
        ) : (
          <GifSearch
            search={searchGifs}
            onPick={(url) => {
              setIsOpen(false);
              onGif(url);
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
