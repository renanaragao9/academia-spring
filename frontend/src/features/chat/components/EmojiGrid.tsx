import { EMOJI_GROUPS } from "@/features/chat/constants/chatConstants";

export function EmojiGrid({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <div className="flex h-64 flex-col gap-3 overflow-y-auto overscroll-contain pr-1">
      {EMOJI_GROUPS.map(({ label, emojis }) => (
        <section key={label} aria-label={label}>
          <h3 className="mb-1 text-xs font-semibold text-muted-foreground">{label}</h3>
          <div className="grid grid-cols-8">
            {emojis.map((emoji) => (
              <button key={emoji} type="button" aria-label={emoji} onClick={() => onPick(emoji)} className="grid aspect-square cursor-pointer place-items-center rounded-md text-2xl leading-none outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                {emoji}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
