import { describe, expect, it } from "vitest";

import { EMOJI_GROUPS } from "@/features/chat/constants/chatConstants";
import type { ChatMessage, ChatPage } from "@/features/chat/types/chatTypes";
import { chatSocketUrl, groupByDay, mergeLatest, parseEvent, previewText, retryDelay, upsertMessage } from "@/features/chat/utils/chat";

const message = (id: number, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  content: "oi",
  createdAt: "2026-12-31T10:00:00",
  mine: false,
  read: false,
  userName: null,
  edited: false,
  deleted: false,
  forwarded: false,
  editable: false,
  gifUrl: null,
  myReaction: null,
  otherReaction: null,
  reply: null,
  attachments: [],
  ...extra,
});
const page = (messages: ChatMessage[], extra: Partial<ChatPage> = {}): ChatPage => ({ messages, nextBefore: null, hasNewer: false, pinned: null, ...extra });
const ids = (found: ChatPage | null) => found?.messages.map(({ id }) => id);

describe("chat", () => {
  it("monta o endereço da conexão", () => {
    expect(chatSocketUrl({ protocol: "http:", host: "192.168.0.5:3000", hostname: "192.168.0.5" })).toBe("ws://192.168.0.5:8080/ws/chat");
    expect(chatSocketUrl({ protocol: "https:", host: "academia.example", hostname: "academia.example" })).toBe("wss://academia.example/ws/chat");
    expect(chatSocketUrl({ protocol: "https:", host: "a", hostname: "a" }, "wss://chat.example/ws/chat")).toBe("wss://chat.example/ws/chat");
  });

  it("espera cada vez mais para reconectar, até 30 segundos", () => {
    expect([0, 1, 2, 9].map(retryDelay)).toEqual([1000, 2000, 4000, 30_000]);
  });

  it("ignora avisos que não entende", () => {
    expect(parseEvent("x")).toBeNull();
    expect(parseEvent("null")).toBeNull();
    expect(parseEvent('{"type":"typing","studentId":5}')).toEqual({ type: "typing", studentId: 5 });
  });

  it("junta a página nova sem repetir nem perder as antigas", () => {
    const merged = mergeLatest(page([message(1, { mine: true }), message(2), message(3)], { nextBefore: 1 }), page([message(2), message(3, { mine: true, read: true }), message(4)], { nextBefore: 2 }));

    expect(ids(merged)).toEqual([1, 2, 3, 4]);
    expect(merged.messages[0].read).toBe(true);
    expect(merged.nextBefore).toBe(1);
  });

  it("recomeça da página nova quando ficou um buraco", () => {
    const merged = mergeLatest(page([message(1)]), page([message(50), message(51)], { nextBefore: 50 }));

    expect(ids(merged)).toEqual([50, 51]);
    expect(merged.nextBefore).toBe(50);
  });

  it("não tira da tela a mensagem antiga que está sendo vista", () => {
    const old = page([message(1), message(2)], { hasNewer: true });

    expect(ids(mergeLatest(old, page([message(50)], { nextBefore: 50 })))).toEqual([1, 2]);
    expect(ids(upsertMessage(old, message(51)))).toEqual([1, 2]);
  });

  it("acrescenta a mensagem nova e troca a que mudou", () => {
    const current = page([message(1), message(2)], { pinned: message(2) });

    expect(ids(upsertMessage(current, message(3)))).toEqual([1, 2, 3]);
    const changed = upsertMessage(current, message(2, { deleted: true }));
    expect(ids(changed)).toEqual([1, 2]);
    expect(changed?.messages[1].deleted).toBe(true);
    expect(changed?.pinned).toBeNull();
  });

  it("separa as mensagens por dia", () => {
    expect(groupByDay([message(1, { createdAt: "2026-12-30T10:00:00" }), message(2), message(3)]).map(({ day, messages }) => [day, messages.length])).toEqual([
      ["2026-12-30", 1],
      ["2026-12-31", 2],
    ]);
  });

  it("resume a mensagem na lista", () => {
    expect(previewText({ content: "**Oi**\n- treino", kind: null, deleted: false })).toBe("Oi treino");
    expect(previewText({ content: "", kind: "audio", deleted: false })).toBe("🎤 Áudio");
    expect(previewText({ content: "veja", kind: "image", deleted: false })).toBe("📷 Foto: veja");
    expect(previewText({ content: "", kind: null, deleted: true })).toBe("Mensagem apagada");
  });

  it("não repete emoji dentro do mesmo grupo", () => {
    for (const { emojis } of EMOJI_GROUPS) expect(new Set(emojis).size).toBe(emojis.length);
  });
});
