import { json, verifyTelegram, supabaseHeaders } from "./_shared.js";

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TELEGRAM_BOT_TOKEN } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !TELEGRAM_BOT_TOKEN) return json(503, { error: "Server sozlamalari hali to‘liq emas." });
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Noto‘g‘ri so‘rov." }); }
  const user = verifyTelegram(body.initData, TELEGRAM_BOT_TOKEN);
  if (!user?.id) return json(401, { error: "Telegram akkauntini tasdiqlab bo‘lmadi. Mini App'ni bot ichidan oching." });
  const senderName = String(body.senderName || "").trim();
  const message = String(body.message || "").trim();
  if (!senderName || !message || senderName.length > 60 || message.length > 5000) return json(400, { error: "Ism yoki maktub matni noto‘g‘ri." });
  const headers = supabaseHeaders();
  const check = await fetch(`${SUPABASE_URL}/rest/v1/letters?telegram_user_id=eq.${user.id}&select=id`, { headers });
  if (!check.ok) return json(502, { error: "Ma’lumotlar bazasiga ulanib bo‘lmadi." });
  if ((await check.json()).length) return json(409, { error: "Siz allaqachon maktub yuborgansiz. Rahmat! 💌" });
  const response = await fetch(`${SUPABASE_URL}/rest/v1/letters`, {
    method: "POST", headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({ telegram_user_id: user.id, telegram_first_name: user.first_name || null, telegram_last_name: user.last_name || null, telegram_username: user.username || null, sender_name: senderName, message })
  });
  if (!response.ok) return json(502, { error: "Maktubni saqlashda xatolik yuz berdi." });
  return json(200, { ok: true });
}