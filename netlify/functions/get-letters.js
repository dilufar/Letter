import { json, supabaseHeaders, OPEN_AT } from "./_shared.js";

export async function handler(event) {
  if (event.httpMethod !== "GET") return json(405, { error: "Method not allowed" });
  const password = process.env.ADMIN_PASSWORD;
  if (!password || event.headers["x-admin-password"] !== password) return json(401, { error: "Admin paroli noto‘g‘ri." });
  if (Date.now() < OPEN_AT) return json(403, { error: "Maktublar hali ochilmagan. 31-dekabr 2026, 00:00 Farg‘ona vaqtidan keyin qayta urinib ko‘ring." });
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return json(503, { error: "Database sozlamalari topilmadi." });
  const url = `${process.env.SUPABASE_URL}/rest/v1/letters?select=id,telegram_user_id,telegram_first_name,telegram_last_name,telegram_username,sender_name,message,created_at&order=created_at.asc`;
  const response = await fetch(url, { headers: supabaseHeaders() });
  if (!response.ok) return json(502, { error: "Maktublarni yuklashda xatolik." });
  return json(200, { letters: await response.json() });
}