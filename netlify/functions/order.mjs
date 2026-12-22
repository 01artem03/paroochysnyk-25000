// Заявка з сайту → Telegram. Токен береться зі змінної середовища BOT_TOKEN (Netlify → Site configuration → Environment variables).
const PACKS = {
  "1": "1 шт — 1 490 ₴",
  "2": "2 шт — 2 700 ₴ + 🎁 таблетки для пральної машини + пам’ятка",
  "3": "3 шт — 3 750 ₴ + 🎁 таблетки для пральної машини + пам’ятка",
};

export default async (req) => {
  if (req.method !== "POST") return new Response("ok");
  let d = {};
  try { d = JSON.parse(await req.text() || "{}"); } catch { return new Response("ok"); }
  if (d.website) return new Response("ok"); // пастка для спам-ботів

  const name = String(d.name || "").slice(0, 80).trim();
  const phone = String(d.phone || "").slice(0, 30).trim();
  if (!name || phone.replace(/\D/g, "").length < 10) return new Response("ok");

  const time = new Date().toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" });
  const text =
    "🔥 НОВЕ ЗАМОВЛЕННЯ — пароочисник\n\n" +
    "👤 " + name + "\n📞 " + phone + "\n📦 " + (PACKS[String(d.pack)] || d.pack) + "\n🕒 " + time;

  const token = process.env.BOT_TOKEN;
  const chat = process.env.CHAT_ID || "6933621963";
  if (!token) return new Response("no token", { status: 500 });

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text }),
  });
  return new Response("ok");
};
