import { json, verifyTelegram, supabaseHeaders, OPEN_AT } from "./_shared.js";

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  // 31-dekabr 2026, 23:59 dan keyin yuborish yopiladi.
  if (Date.now() >= OPEN_AT) {
    return json(403, { error: "Maktub yuborish vaqti tugagan." });
  }

  const {
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID,
  } = process.env;

  if (
    !SUPABASE_URL ||
    !SUPABASE_SERVICE_ROLE_KEY ||
    !TELEGRAM_BOT_TOKEN ||
    !TELEGRAM_CHAT_ID
  ) {
    return json(503, {
      error: "Server sozlamalari to'liq emas.",
    });
  }

  let body;

  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Noto'g'ri so'rov." });
  }

  const user = verifyTelegram(body.initData, TELEGRAM_BOT_TOKEN);

  if (!user?.id) {
    return json(401, {
      error: "Telegram orqali saytni oching.",
    });
  }

  const senderName = String(body.senderName || "").trim();
  const message = String(body.message || "").trim();

  if (
    !senderName ||
    !message ||
    senderName.length > 60 ||
    message.length > 5000
  ) {
    return json(400, {
      error: "Ism yoki maktub matni noto'g'ri.",
    });
  }

  const headers = supabaseHeaders();

  try {
    const check = await fetch(
      `${SUPABASE_URL}/rest/v1/letters?telegram_user_id=eq.${user.id}&select=id`,
      { headers },
    );

    if (!check.ok) {
      const details = await check.text();
      console.error("Supabase check failed:", check.status, details);

      return json(502, {
        error: "Database bilan bog'lanib bo'lmadi.",
      });
    }

    if ((await check.json()).length) {
      return json(409, {
        error: "Siz allaqachon maktub yuborgansiz.",
      });
    }

    const response = await fetch(`${SUPABASE_URL}/rest/v1/letters`, {
      method: "POST",
      headers: {
        ...headers,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        telegram_user_id: user.id,
        telegram_first_name: user.first_name || null,
        telegram_last_name: user.last_name || null,
        telegram_username: user.username || null,
        sender_name: senderName,
        message,
      }),
    });

    if (!response.ok) {
      return json(502, {
        error: "Maktubni saqlashda xatolik.",
      });
    }
  } catch (error) {
    console.error("Supabase error:", error);
    return json(502, {
      error: "Database bilan bog'lanishda xatolik.",
    });
  }

  const escapeHTML = (text) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const telegramMessage =
    `💌 <b>YANGI MAKTUB!</b>\n\n` +
    `👤 <b>Ism:</b> ${escapeHTML(senderName)}\n` +
    `🆔 <b>Telegram ID:</b> ${user.id}\n\n` +
    `📝 <b>Maktub:</b>\n${escapeHTML(message).slice(0, 3500)}`;

  try {
    const tgResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: telegramMessage,
          parse_mode: "HTML",
        }),
      },
    );

    const tgResult = await tgResponse.json();

    if (!tgResult.ok) {
      console.error("Telegram error:", tgResult);
    }
  } catch (error) {
    console.error("Telegram notification error:", error);
  }

  return json(200, { ok: true });
}
