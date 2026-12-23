// Заявка з сайту → Telegram. Токен береться зі змінної середовища BOT_TOKEN (Netlify → Site configuration → Environment variables).
const PACKS = {
  "1": "1 шт — 1 490 ₴",
  "2": "2 шт — 2 700 ₴ + 🎁 таблетки для пральної машини + пам’ятка",
  "3": "3 шт — 3 750 ₴ + 🎁 таблетки для пральної машини + пам’ятка",
};
const UTM_KEYS = ["offer", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

export default async (req) => {
  if (req.method !== "POST") return json({ ok: false, error: "method" }, 405);
  let d = {};
  try { d = JSON.parse((await req.text()) || "{}"); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  if (d.website) return json({ ok: true }); // пастка для спам-ботів: тихо ігноруємо

  const name = String(d.name || "").slice(0, 80).trim();
  const phone = String(d.phone || "").slice(0, 30).trim();
  if (name.length < 2 || phone.replace(/\D/g, "").length < 10) return json({ ok: false, error: "invalid" }, 400);

  const pack = PACKS[String(d.pack)] || String(d.pack || "").slice(0, 40);
  const refPhone = String(d.ref || "").replace(/[^\d+]/g, "").slice(0, 16);
  const hasRef = refPhone.replace(/\D/g, "").length >= 10 && refPhone !== phone;
  const price = Number(d.price) > 0 ? Math.round(Number(d.price)) : null;
  const refLine = hasRef
    ? "\n👥 Порадив друг: " + refPhone + "\n💸 Знижка −100 ₴ → до сплати " + (price ? price.toLocaleString("uk-UA") + " ₴" : "—") + "\n🎁 Через 3 дні після викупу виплатити 100 ₴ рекомендатору"
    : "";
  const utm = d.utm && typeof d.utm === "object" ? d.utm : {};
  const utmLines = UTM_KEYS.filter((k) => utm[k]).map((k) => `${k}: ${String(utm[k]).slice(0, 120)}`);

  const time = new Date().toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" });
  const text =
    "🔥 НОВЕ ЗАМОВЛЕННЯ — пароочисник\n\n" +
    "👤 " + name + "\n📞 " + phone + "\n📦 " + pack + refLine + "\n🕒 " + time +
    (utmLines.length ? "\n\n📊 Джерело:\n" + utmLines.join("\n") : "");

  const token = process.env.BOT_TOKEN;
  const chat = process.env.CHAT_ID || "6933621963";
  if (!token) return json({ ok: false, error: "no_token" }, 500);

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }),
    });
    if (!r.ok) return json({ ok: false, error: "telegram" }, 502);
  } catch {
    return json({ ok: false, error: "telegram" }, 502);
  }
  return json({ ok: true });
};
