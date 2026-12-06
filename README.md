# MockRead — IELTS & CEFR Reading mock platformasi

IELTS Academic va CEFR Multilevel Reading mock testlari uchun to'liq platforma:

- **Landing page** — `/`
- **Telegram orqali login** — bot 6 xonali bir martalik kod beradi, saytga kiritiladi (parol yo'q)
- **Talaba paneli** — `/app`: testlar, topshiriqlar, natijalar, guruhga qo'shilish
- **O'quv markazi paneli (B2B)** — `/center`: guruhlar, taklif kodlari, topshiriq berish, natijalar jadvali, CSV, o'qituvchilar
- **Admin panel** — `/admin`: statistika, foydalanuvchilar, markazlar (obuna/o'rinlar), testlar (JSON muharrir), natijalar, Telegram xabar yuborish
- **Telegram bot** — ro'yxatdan o'tish, kirish kodi, natijalar, guruhga qo'shilish, bildirishnomalar

**Stack:** React 19 + Vite + Tailwind v4 · Express 5 + Turso (libSQL) · grammY · TypeScript (monorepo, npm workspaces)

```
mockread-platform/
├─ shared/      umumiy turlar, baholash (band/CEFR), testlar kontenti
├─ server/      API + Telegram bot + SQLite
└─ web/         React ilova (landing, login, 3 ta panel)
```

## 1. O'rnatish (lokal)

Node.js **20+** kerak.

```bash
npm install
cp server/.env.example server/.env
```

`server/.env` ni to'ldiring:

| O'zgaruvchi | Izoh |
|---|---|
| `BOT_TOKEN` | [@BotFather](https://t.me/BotFather) → `/newbot` → token |
| `BOT_USERNAME` | botingiz username'i (`@` siz) |
| `ADMIN_PHONES` | sizning raqamingiz, masalan `998901234567` — botda shu raqam bilan ro'yxatdan o'tsangiz **ADMIN** bo'lasiz |
| `JWT_SECRET` | uzun tasodifiy satr |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | [turso.tech](https://turso.tech) → Create Database (bepul) → Overview'dagi URL va "Create Token" |
| `DEV_LOGIN` | `true` — bot'siz sinash uchun login sahifasida "Dev login" chiqadi |

```bash
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:4000/api

Server har safar ishga tushganda (`npm run dev` / `npm start`) sxema (`migrate()`) va namunaviy testlar
(`seedTests()`) **idempotent** tarzda tekshiriladi: bazada yo'q bo'lgan jadval/ustunlar qo'shiladi, mavjud
bo'lmagan testlar bepul+published sifatida qo'shiladi, mavjud testlarning kontenti yangilanadi — lekin
admin panelda o'rnatilgan `isFree`/`published`/`archived` sozlamalari, userlar, guruhlar va barcha
natijalar/urinishlar hech qachon o'chirilmaydi yoki qayta yozilmaydi. Shu sababli production bazasida
serverni qayta ishga tushirish yoki `npm run seed` ni istalgancha marta ishlatish xavfsiz — dublikat
test yaratilmaydi, mavjud sozlamalar buzilmaydi.

## 2. Login qanday ishlaydi

1. Foydalanuvchi botga `/start` bosadi → **telefon raqamini yuboradi** (faqat o'z raqami qabul qilinadi).
2. `🔑 Kirish kodi` → bot 6 xonali kod beradi (5 daqiqa amal qiladi, bir martalik, 30 soniyada bittadan ko'p emas).
3. Saytda `/login` → kodni kiritadi → JWT (30 kun).

Himoya: kod serverda hash ko'rinishida saqlanadi, IP bo'yicha 10 daqiqada 15 ta xato urinish limiti bor.
`WEB_URL` `https://` bilan boshlansa, bot kod bilan birga «Saytga kirish» tugmasini ham yuboradi (bosilganda kod avtomatik kiritiladi).

## 3. Rollar

| Rol | Qanday beriladi | Imkoniyat |
|---|---|---|
| `STUDENT` | botda ro'yxatdan o'tganda | bepul testlar; markaz guruhiga qo'shilsa yoki premium bo'lsa — hammasi |
| `TEACHER` | markaz admini telefon raqami orqali qo'shadi | faqat o'z guruhlari |
| `CENTER_ADMIN` | platforma admini markaz yaratishda egasining telefonini kiritadi | butun markaz + o'qituvchilar |
| `ADMIN` | `ADMIN_PHONES` dagi raqam | hamma narsa |

## 4. B2B oqimi

1. Admin → **O'quv markazlari** → markaz yaratadi (tarif, o'rinlar soni, obuna muddati, egasining telefoni).
2. Markaz admini → **Guruhlar** → guruh yaratadi → 6 belgili kod va bot havolasi (`t.me/Bot?start=join_KOD`) oladi.
3. Talaba havolani bosadi yoki saytda/botda kodni kiritadi → guruhga qo'shiladi → pullik testlar ochiladi.
4. O'qituvchi topshiriq beradi → guruhdagi hammaga Telegram xabar boradi.
5. Talaba bajaradi → o'qituvchiga Telegram'da natija keladi → **natijalar jadvali** va CSV.

Obuna muddati tugasa: talabalar uchun pullik testlar yopiladi, markaz yangi guruh/topshiriq yarata olmaydi.

## 5. Yangi test qo'shish

Admin → **Testlar** → **Yangi test** → JSON (namuna avtomatik chiqadi) yoki `.json` fayl yuklang. Muharrir tuzilmani darhol tekshiradi.
Savol turlari: `tfng`, `ynng`, `mcq`, `gap` (`{{n}}` joylar), `matching` (headings/features).

Kodda qo'shish uchun: `shared/tests/` ga fayl qo'shib, `server/src/db.ts`dagi `seedTests()` funksiyasiga import qiling →
production serverni qayta deploy qiling (server ishga tushganda avtomatik qo'shiladi) yoki lokal `npm run seed` ishlating.
Testni **o'chirish** o'rniga admin panelda «Arxivlash» ishlatiladi: test talabalarga ko'rinmas bo'ladi, lekin
unga tegishli barcha urinishlar/natijalar saqlanib qoladi; kerak bo'lsa «Qaytarish» orqali qayta tiklanadi.

## 6. Anti-cheat

- To'g'ri javoblar klientga **faqat topshirilgandan keyin** yuboriladi.
- Taymer serverda: boshlangan vaqt bazada, kechikkan topshiriqlarda oxirgi saqlangan javoblar hisoblanadi.
- Javoblar har 2 soniyada serverga saqlanadi — brauzer yopilsa ham davom ettirish mumkin.

## 7. Production (VPS)

```bash
npm install
npm run build                 # web/dist
# server/.env: NODE_ENV=production, DEV_LOGIN=false, WEB_URL=https://sizning-domen.uz
npm start                     # API + bot + web — bitta port (4000)
```

Nginx'da domenni `localhost:4000` ga proxy qiling, `pm2 start "npm start" --name mockread` bilan doimiy ishlating.
Baza Turso'da (bulutda) saqlanadi — server qayta ishga tushsa ham ma'lumotlar yo'qolmaydi. Zaxira nusxa kerak bo'lsa,
Turso dashboard'idagi "Download SQLite File" orqali yoki `turso db shell <db-nomi> .dump` bilan olinadi.

Web'ni alohida (Vercel) joylashtirmoqchi bo'lsangiz: `web/` ni deploy qiling, `VITE_API_URL=https://api.domen.uz` bering, serverdagi `WEB_URL` ni Vercel manziliga qo'ying.

## 8. Sozlash

- Landing narxlari va kontaktlar: `web/src/pages/Landing.tsx` boshidagi `PLANS` va `CONTACT`
- Band jadvali / CEFR chegaralari: `shared/scoring.ts`

---

© murodov.dev
