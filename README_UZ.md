# A Letter for You — New Year 2027

React + Vite Telegram Mini App. Netlify Functions orqali Telegram `initData` tekshiriladi va maktublar Supabase'da saqlanadi.

## Muhim: ZIP'ni Netlify'ga yuklashning o'zi yetmaydi
Ishlashi uchun Supabase database va Telegram bot sozlamalari kerak. Quyidagi sozlamalarni bir marta bajaring.

## 1. Supabase database
1. https://supabase.com/ saytida loyiha yarating.
2. SQL Editor'ni ochib `database.sql` faylidagi SQL'ni ishga tushiring.
3. Project Settings → API bo‘limidan Project URL va `service_role` secret key'ni oling. `service_role` key'ni hech qachon frontend/GitHub'ga joylamang.

## 2. Telegram bot
1. Telegram'da @BotFather → `/newbot` bilan bot yarating.
2. Bot tokenini maxfiy saqlang.
3. BotFather'da `/setmenubutton` buyrug‘i orqali botni tanlang, matn kiriting (masalan, `Maktub yozish`) va Netlify saytingiz URL'ini bering.
4. Mini App'ni faqat Telegram ichidagi bot menyu tugmasidan oching. Brauzerda ochilganda Telegram foydalanuvchisi tasdiqlanmaydi.

## 3. Netlify deploy
1. ZIP'ni kompyuteringizda oching.
2. Netlify → Add new site → Deploy manually. Proyekt papkasini (ZIP emas, ochilgan papkani) Netlify Drop'ga tashlang. Yoki GitHub'ga yuklab deploy хийнэ.
3. Site settings → Environment variables хэсэгт эдгээрийг нэм:
   - `TELEGRAM_BOT_TOKEN` = BotFather bergan token
   - `SUPABASE_URL` = Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = Supabase service_role secret key
   - `ADMIN_PASSWORD` = o‘zingiz yaratgan kuchli, maxfiy admin paroli
4. Environment variables qo‘shilgach, qayta deploy qiling.

## 4. Admin panel
Saytingiz manziliga `?admin=1` qo‘shib oching, masalan:
`https://YOUR-SITE.netlify.app/?admin=1`
Admin parolini kiriting. Maktublar faqat 31.12.2026 23:59 Asia/Tashkent (Farg‘ona vaqti) dan keyin ko‘rinadi.

## Qoidalar va maxfiylik
- Har bir Telegram akkaunti bir marta maktub yubora oladi.
- Server Telegram `initData` imzosini tekshiradi.
- Username bo‘lmasligi mumkin; Telegram ID asosiy identifikator.
- Sayt foydalanuvchiga Telegram ID, ism/username va maktubi saqlanishini tushuntiradi.
- Maktub mazmunini faqat admin ko‘ra oladi. Hech qachon service-role key yoki bot tokenini frontendga qo‘ymang.
- Netlify deploy vaqtida Functions ham deploy bo‘lishi kerak. Faqat `dist` papkasini alohida tashlash server funksiyalarini joylamaydi.

## Lokal ishga tushirish
```bash
npm install
npm run dev
```
Netlify Functions lokalda sinash uchun:
```bash
npm install -g netlify-cli
netlify dev
```
