const express = require("express");
const TelegramBot = require("node-telegram-bot-api");

const app = express();
app.use(express.json());

// ===== НАСТРОЙКИ =====
const TOKEN = "7611812877:AAFGB0LhkL33cd21HWsXwhMI1l_AVVxQWBI";

const ADMINS = [
  7078921958,
  1049137909,
  5661041571
];

// =====================
const bot = new TelegramBot(TOKEN);

// ===== РЕЖИМЫ =====
const MODES = {
  edits: "edits",
  ads: "ads",
  sources: "sources"
};

let currentMode = MODES.edits;

// ===== КНОПКИ =====
const modeKeyboard = {
  reply_markup: {
    keyboard: [
      ["🎬 Эдиты"],
      ["📢 Реклама"],
      ["📦 Исходники"]
    ],
    resize_keyboard: true
  }
};

// ===== WEBHOOK =====
const WEBHOOK_URL = process.env.WEBHOOK_URL;

bot.setWebHook(${WEBHOOK_URL}/bot${TOKEN});

app.post(/bot${TOKEN}, (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

app.get("/", (req, res) => {
  res.send("Bot is running");
});

// ===== START SERVER =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on " + PORT);
});

// ===== HELPERS =====
function getAuthor(user) {
  if (user.username) {
    return `<a href="https://t.me/${user.username}">@${user.username}</a>`;
  }
  return `<a href="tg://user?id=${user.id}">${user.first_name}</a>`;
}

// ===== /start =====
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, "Выбери режим приёма:", {
    ...modeKeyboard,
    parse_mode: "HTML"
  });
});

// ===== ПЕРЕКЛЮЧЕНИЕ РЕЖИМОВ =====
bot.on("message", (msg) => {
  if (!msg.text) return;

  if (msg.text === "🎬 Эдиты") {
    currentMode = MODES.edits;
    bot.sendMessage(msg.chat.id, "Режим: ЭДИТЫ 🎬");
  }

  if (msg.text === "📢 Реклама") {
    currentMode = MODES.ads;
    bot.sendMessage(msg.chat.id, "Режим: РЕКЛАМА 📢");
  }

  if (msg.text === "📦 Исходники") {
    currentMode = MODES.sources;
    bot.sendMessage(msg.chat.id, "Режим: ИСХОДНИКИ 📦");
  }
});

// ===== ВИДЕО =====
bot.on("video", async (msg) => {
  if (currentMode === MODES.ads) {
    return bot.sendMessage(msg.chat.id, "❌ В рекламе нельзя отправлять видео");
  }

  if (currentMode !== MODES.edits) return;

  const author = getAuthor(msg.from);

  for (const admin of ADMINS) {
    await bot.sendMessage(
      admin,
      `🎬 Новый эдит\nОт: ${author}`,
      { parse_mode: "HTML" }
    );
    await bot.forwardMessage(admin, msg.chat.id, msg.message_id);
  }
});

// ===== ФАЙЛЫ =====
bot.on("document", async (msg) => {
  if (currentMode === MODES.ads) {
    return bot.sendMessage(msg.chat.id, "❌ В рекламе нельзя отправлять файлы");
  }

  if (![MODES.edits, MODES.sources].includes(currentMode)) return;

  const author = getAuthor(msg.from);
  const title =
    currentMode === MODES.edits
      ? "📁 Новый эдит"
      : "📦 Новый исходник";

  for (const admin of ADMINS) {
    await bot.sendMessage(
      admin,
      `${title}\nОт: ${author}`,
      { parse_mode: "HTML" }
    );
    await bot.forwardMessage(admin, msg.chat.id, msg.message_id);
  }
});

// ===== ТЕКСТ (РЕКЛАМА) =====
bot.on("text", async (msg) => {
  if (currentMode !== MODES.ads) return;
  if (msg.text.startsWith("/")) return;

  const author = getAuthor(msg.from);

  for (const admin of ADMINS) {
    await bot.sendMessage(
      admin,
      `📢 Реклама\nОт: ${author}\n\n${msg.text}`,
      { parse_mode: "HTML" }
    );
  }
});