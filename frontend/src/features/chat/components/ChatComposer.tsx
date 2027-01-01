"use client";

import { Camera, Loader2, Mic, Paperclip, Send, Type } from "lucide-react";
import { useId, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent, type RefObject } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Hint } from "@/components/ui/tooltip";
import { ChatCameraDialog } from "@/features/chat/components/ChatCameraDialog";
import { EmojiGifPicker } from "@/features/chat/components/EmojiGifPicker";
import { FormatBar } from "@/features/chat/components/FormatBar";
import { VoiceRecorder } from "@/features/chat/components/VoiceRecorder";
import { FILE_ACCEPT, MAX_MESSAGE } from "@/features/chat/constants/chatConstants";
import type { ChatGif } from "@/features/chat/types/chatTypes";
import { prefixLines, wrapSelection } from "@/features/chat/utils/richText";
import { cn } from "@/lib/utils";

const TYPING_INTERVAL_MS = 2000;

interface ChatComposerProps {
  text: string;
  hasFiles: boolean;
  isSending: boolean;
  isCompact: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  searchGifs: (query: string) => Promise<ChatGif[]>;
  onText: (text: string) => void;
  onTyping: () => void;
  onFiles: (files: File[]) => void;
  onSend: () => void;
  onAudio: (file: File) => void;
  onGif: (url: string) => void;
}

export function ChatComposer({ text, hasFiles, isSending, isCompact, inputRef, searchGifs, onText, onTyping, onFiles, onSend, onAudio, onGif }: ChatComposerProps) {
  const fileId = useId();
  const lastTypingRef = useRef(0);
  const [isFormatting, setIsFormatting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const canSend = text.trim() !== "" || hasFiles;

  function change(value: string): void {
    onText(value);
    if (value && Date.now() - lastTypingRef.current > TYPING_INTERVAL_MS) {
      lastTypingRef.current = Date.now();
      onTyping();
    }
  }

  function apply(next: { value: string; start: number; end: number }): void {
    if (next.value.length > MAX_MESSAGE) return;
    change(next.value);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(next.start, next.end);
    });
  }

  function format(mark: string, isBlock: boolean): void {
    const input = inputRef.current;
    if (!input) return;
    apply((isBlock ? prefixLines : wrapSelection)(text, input.selectionStart, input.selectionEnd, mark));
  }

  function insertEmoji(emoji: string): void {
    const start = inputRef.current?.selectionStart ?? text.length;
    const end = inputRef.current?.selectionEnd ?? text.length;
    const value = text.slice(0, start) + emoji + text.slice(end);
    if (value.length > MAX_MESSAGE) return;
    change(value);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(start + emoji.length, start + emoji.length));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (canSend) onSend();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    const shortcut = event.ctrlKey || event.metaKey ? { b: "**", i: "*" }[event.key.toLowerCase()] : undefined;
    if (shortcut) {
      event.preventDefault();
      format(shortcut, false);
      return;
    }

    const sends = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches;
    if (!sends) return;
    event.preventDefault();
    if (canSend) onSend();
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>): void {
    const pasted = Array.from(event.clipboardData.files);
    if (pasted.length === 0) return;
    event.preventDefault();
    onFiles(pasted);
  }

  if (isRecording) {
    return (
      <div className="flex shrink-0 border-t bg-card p-3">
        <VoiceRecorder
          onCancel={() => setIsRecording(false)}
          onSend={(file) => {
            setIsRecording(false);
            onAudio(file);
          }}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex shrink-0 flex-col gap-2 border-t bg-card p-3">
      {isFormatting && <FormatBar onFormat={format} />}
      <div className="flex flex-wrap items-end gap-2">
        <input
          id={fileId}
          type="file"
          multiple
          accept={FILE_ACCEPT}
          className="peer sr-only"
          onChange={(event) => {
            onFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <Button asChild variant="outline" size="icon" className="size-11 shrink-0 cursor-pointer rounded-full peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
          <label htmlFor={fileId} aria-label="Anexar arquivo">
            <Paperclip />
            <span className="sr-only">Anexar arquivo</span>
          </label>
        </Button>
        <Button type="button" variant="outline" size="icon" title="Tirar foto" aria-label="Tirar foto" className={cn("size-11 shrink-0 rounded-full max-sm:hidden", isCompact && "hidden")} onClick={() => setHasCamera(true)}>
          <Camera />
        </Button>
        <div className="relative min-w-0 flex-1 max-sm:order-last max-sm:basis-full">
          <Textarea ref={inputRef} aria-label="Mensagem" placeholder="Escreva uma mensagem" maxLength={MAX_MESSAGE} rows={1} value={text} onChange={(event) => change(event.target.value)} onKeyDown={handleKeyDown} onPaste={handlePaste} className="field-sizing-content max-h-32 min-h-11 resize-none rounded-3xl py-2.5 pr-20 pl-4" />
          <div className="absolute right-1.5 bottom-1 flex">
            <Hint label="Formatação do texto">
              <button type="button" aria-label="Formatação do texto" aria-pressed={isFormatting} onClick={() => setIsFormatting(!isFormatting)} className={cn("grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50", isFormatting && "bg-brand/15 text-foreground")}>
                <Type className="size-5" />
              </button>
            </Hint>
            <EmojiGifPicker searchGifs={searchGifs} onEmoji={insertEmoji} onGif={onGif} />
          </div>
        </div>
        {canSend || isSending ? (
          <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full max-sm:ml-auto" aria-label="Enviar mensagem" disabled={isSending}>
            {isSending ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        ) : (
          <Button type="button" size="icon" className="size-11 shrink-0 rounded-full max-sm:ml-auto" title="Gravar áudio" aria-label="Gravar áudio" onClick={() => setIsRecording(true)}>
            <Mic />
          </Button>
        )}
      </div>
      {hasCamera && <ChatCameraDialog onCapture={(file) => onFiles([file])} onClose={() => setHasCamera(false)} />}
    </form>
  );
}
