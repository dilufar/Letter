import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Send,
  LockKeyhole,
  Sparkles,
  Mail,
  Clock3,
  Heart,
  CheckCircle2,
  Gift,
  ChevronDown,
} from "lucide-react";
import "./style.css";

const OPEN_AT = new Date("2026-12-31T18:59:00Z"); // 31.12.2026 00:00 Asia/Tashkent
const tg = window.Telegram?.WebApp;

function App() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(new Date());
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [letters, setLetters] = useState([]);
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    tg?.ready?.();
    tg?.expand?.();
    tg?.setHeaderColor?.("#101827");
    tg?.setBackgroundColor?.("#101827");
    const timer = setInterval(() => setNow(new Date()), 1000);
    if (new URLSearchParams(location.search).get("admin") === "1")
      setAdminOpen(true);
    return () => clearInterval(timer);
  }, []);

  const locked = now < OPEN_AT;
  const remaining = Math.max(0, OPEN_AT.getTime() - now.getTime());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  async function submitLetter(e) {
    e.preventDefault();
    setStatus("");
    if (!name.trim() || !message.trim())
      return setStatus("Iltimos, ism va maktub matnini kiriting.");
    if (!consent)
      return setStatus(
        "Davom etish uchun ma’lumotlar qayd etilishiga rozilik bering.",
      );
    if (!tg?.initData)
      return setStatus(
        "Maktub yuborish uchun Telegram ichidagi bot menyusidan saytni oching.",
      );
    setBusy(true);
    try {
      const res = await fetch("/api/submit-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: tg.initData,
          senderName: name.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Yuborishda xatolik yuz berdi.");
      setStatus(
        "Maktubingiz xavfsiz saqlandi. 31-dekabr soat 23:59 da ochiladi! 💌",
      );
      setName("");
      setMessage("");
      setConsent(false);
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadLetters() {
    setAdminError("");
    try {
      const res = await fetch("/api/get-letters", {
        headers: { "x-admin-password": adminPassword },
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Maktublarni yuklab bo‘lmadi.");
      setLetters(data.letters || []);
    } catch (err) {
      setAdminError(err.message);
    }
  }

  return (
    <main className="page">
      <div className="stars" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 61) % 100}%`,
              animationDelay: `${(i % 7) * 0.45}s`,
            }}
          />
        ))}
      </div>
      <header className="top">
        <div className="brand">
          <span className="brand-icon">
            <Mail size={17} />
          </span>{" "}
          A LETTER FOR ME
        </div>
        <span className="year">2027 EDITION</span>
      </header>
      <section className="hero">
        <div className="eyebrow">
          <Sparkles size={14} /> A LITTLE NEW YEAR MAGIC
        </div>
        <h1>
          Yuragingizdagi
          <br />
          <em>so‘zlarni</em> yozing.
        </h1>
        <p className="intro">
          Yangi yil arafasida aytmoqchi bo‘lgan gaplaringiz, tilaklaringiz yoki
          sirli maktubingizni qoldiring.
        </p>
        <div className="seal">
          <div className="seal-inner">
            <Mail size={34} />
            <span>2027</span>
          </div>
        </div>
      </section>

      <section className="count-card">
        <div className="count-title">
          <LockKeyhole size={15} />{" "}
          {locked ? "MAKTUBLAR OCHILISHIGACHA" : "MAKTUBLAR OCHILDI"}
        </div>
        {locked ? (
          <div className="countdown">
            {[
              ["KUN", days],
              ["SOAT", hours],
              ["DAQIQA", minutes],
              ["SONIYA", seconds],
            ].map(([label, value]) => (
              <div className="time-unit" key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
        ) : (
          <p className="opened">Yangi yil maktublari uchun vaqt keldi ✨</p>
        )}
        <div className="date-line">
          <Clock3 size={13} /> 31.12.2026 · 23:59 · FARG‘ONA VAQTI
        </div>
      </section>

      <section className="form-card">
        <div className="section-heading">
          <div>
            <span className="tiny-label">YOUR WORDS MATTER</span>
            <h2>Maktub qoldiring</h2>
          </div>
          <Gift className="gold-icon" size={25} />
        </div>
        <form onSubmit={submitLetter}>
          <label htmlFor="sender">Ismingiz yoki taxallusingiz</label>
          <input
            id="sender"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="Masalan, Dilufar..."
          />
          <label htmlFor="message">Maktubingiz</label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={5000}
            rows={6}
            placeholder="Yangi yil uchun tilaklaringizni shu yerga yozing..."
          />
          <div className="counter">{message.length} / 5000</div>
          <label className="consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              Telegram akkauntimning mavjud ma’lumotlari (ID, ism va username)
              hamda maktubim saqlanishiga roziman. Maktub egasi faqat sayt
              administratori tomonidan ko‘riladi.
            </span>
          </label>
          <button className="send" disabled={busy || !locked}>
            <span>{busy ? "Yuborilmoqda..." : "Maktubni yuborish"}</span>
            <Send size={17} />
          </button>
          {!locked && (
            <p className="status">Maktub yuborish davri yakunlangan.</p>
          )}
          {status && <p className="status">{status}</p>}
        </form>
        <div className="privacy">
          <LockKeyhole size={13} /> Maktublar 31-dekabrgacha maxfiy saqlanadi.
        </div>
      </section>

      <footer>
        <Heart size={13} />{" "}
        <span>Mehr bilan yozilgan so‘zlar unutilmaydi.</span>
        <div>MADE FOR A NEW BEGINNING · 2027</div>
      </footer>

      <button
        className="admin-link"
        onClick={() => setAdminOpen((v) => !v)}
        aria-label="Admin panel"
      >
        <ChevronDown size={14} /> Admin
      </button>
      {adminOpen && (
        <div className="admin-panel">
          <div className="admin-head">
            <h2>Admin panel</h2>
            <button onClick={() => setAdminOpen(false)}>Yopish</button>
          </div>
          <p className="admin-note">
            Maktublar faqat 31.12.2026 soat 23:59 dan keyin ochiladi (Farg‘ona
            vaqti).
          </p>
          <input
            type="password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder="Admin paroli"
          />
          <button className="send" onClick={loadLetters}>
            Maktublarni ko‘rish
          </button>
          {adminError && <p className="status">{adminError}</p>}
          {letters.map((letter) => (
            <article className="letter" key={letter.id}>
              <div className="letter-meta">
                {letter.sender_name} · @
                {letter.telegram_username || "username yo‘q"} · ID:{" "}
                {letter.telegram_user_id}
              </div>
              <p>{letter.message}</p>
              <small>
                {new Date(letter.created_at).toLocaleString("uz-UZ", {
                  timeZone: "Asia/Tashkent",
                })}{" "}
                (Farg‘ona vaqti)
              </small>
            </article>
          ))}
          {letters.length === 0 && !adminError && (
            <p className="admin-note">Hozircha ko‘rsatiladigan maktub yo‘q.</p>
          )}
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
