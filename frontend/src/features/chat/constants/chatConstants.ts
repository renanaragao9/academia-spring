import type { ChatPanelMode } from "@/features/chat/types/chatTypes";

export const MAX_MESSAGE = 2000;
export const MAX_FILES = 5;
export const MAX_TOTAL_BYTES = 10 * 1024 * 1024;
export const MAX_FORWARD = 10;
export const FILE_ACCEPT = "image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.csv,.txt,.zip,.rar,.7z";

export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export const EMOJI_GROUPS = [
  {
    label: "Carinhas",
    emojis:
      "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 🤩 😘 😗 😋 😛 😜 🤪 😎 🤓 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 😶 😐 😑 😬 🙄 😯 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👻 💀 👽 🤖 💩 🙈 🙉 🙊",
  },
  { label: "Gestos", emojis: "👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 🤝 🙏 💪 👏 🙌 👐 🤲 ✍️ 💅 🤳" },
  { label: "Treino e saúde", emojis: "💪 🏋️ 🏋️‍♀️ 🏃 🏃‍♀️ 🚴 🚴‍♀️ 🏊 🤸 🧘 🧘‍♀️ 🥊 🥋 🤼 🧗 🚶 ⏱️ ⚖️ 📏 🔥 💦 💧 🥤 🥗 🍗 🥚 🍌 🍎 🥑 🍠 😴 🩺 🩹 🎯 🏅 🥇 🥈 🥉 🏆 📈" },
  { label: "Corações", emojis: "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 💨 💬 💭 💤" },
  { label: "Festa e comida", emojis: "🎉 🎊 🎈 🎂 🎁 ⚽ 🏀 🏐 🎾 🎮 🎵 🎶 ☕ 🍕 🍔 🍟 🌮 🍰 🍫 🍿 🍇 🍉 🍓 🥪" },
  { label: "Objetos", emojis: "✨ ⭐ 🌟 ⚡ ☀️ 🌈 ☁️ 🌧️ ❄️ 🌹 🌻 🐶 🐱 🦁 🦄 ✅ ❌ ⚠️ ❓ ❗ 💡 📌 📎 📅 📞 💻 📱 💰 💳 🧾 🚀 🚗 🏠" },
].map(({ label, emojis }) => ({ label, emojis: emojis.split(" ") }));

export const PANEL_TABS: { id: ChatPanelMode; label: string; empty: string }[] = [
  { id: "search", label: "Buscar", empty: "Digite para buscar nas mensagens." },
  { id: "media", label: "Mídia", empty: "Nenhuma foto, vídeo ou GIF nesta conversa." },
  { id: "docs", label: "Arquivos", empty: "Nenhum arquivo nesta conversa." },
  { id: "audio", label: "Áudios", empty: "Nenhum áudio nesta conversa." },
  { id: "links", label: "Links", empty: "Nenhum link nesta conversa." },
];
