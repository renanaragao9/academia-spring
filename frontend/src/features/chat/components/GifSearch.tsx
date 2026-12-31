"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatGif } from "@/features/chat/types/chatTypes";
import { ApiError } from "@/lib/api/errors";

const DEBOUNCE_MS = 500;

interface Loaded {
  query: string;
  gifs: ChatGif[];
  error: string | null;
}

export function GifSearch({ search, onPick }: { search: (query: string) => Promise<ChatGif[]>; onPick: (url: string) => void }) {
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const query = text.trim();
  const isLoading = loaded?.query !== query;

  useEffect(() => {
    let isActive = true;
    const timer = setTimeout(
      () => {
        search(query).then(
          (gifs) => isActive && setLoaded({ query, gifs, error: null }),
          (caught) => isActive && setLoaded({ query, gifs: [], error: caught instanceof ApiError ? caught.message : "Não foi possível buscar GIFs agora." }),
        );
      },
      query ? DEBOUNCE_MS : 0,
    );

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [query, search]);

  return (
    <div className="flex h-64 flex-col gap-2">
      <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Buscar GIFs" aria-label="Buscar GIFs" />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="aspect-square" />
            ))}
          </div>
        ) : loaded.gifs.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">{loaded.error ?? "Nenhum GIF encontrado."}</p>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {loaded.gifs.map((gif) => (
              <button key={gif.id} type="button" title={gif.title} aria-label={`Enviar GIF ${gif.title}`} onClick={() => onPick(gif.url)} className="aspect-square cursor-pointer overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <Image src={gif.preview} alt="" width={100} height={100} unoptimized className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="text-right text-xs text-muted-foreground">Powered by GIPHY</p>
    </div>
  );
}
