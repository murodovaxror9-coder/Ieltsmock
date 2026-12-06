import { z } from 'zod'
import { HttpError } from '../auth.ts'
import { env } from '../env.ts'
import type { FeedbackAnalysis } from '../../../shared/types.ts'

const AnalysisSchema = z.object({
  summary: z.string(),
  sentiment: z.object({ positive: z.number(), neutral: z.number(), negative: z.number() }),
  themes: z.array(z.object({ title: z.string(), count: z.number(), examples: z.array(z.string()) })).max(6),
  suggestions: z.array(z.string()).max(5),
})

const buildPrompt = (items: { type: string; message: string }[]) =>
  `Siz ta'lim platformasi uchun talabalar fikr-mulohazalarini tahlil qiluvchi yordamchisiz.
Quyida talabalar yuborgan fikr-mulohazalar ro'yxati (JSON massiv) berilgan. Har bir elementda "type"
("boring" — reading/test qiziqarli emas, "suggestion" — taklif, "bug" — texnik muammo) va "message" bor.

Fikr-mulohazalar:
${JSON.stringify(items)}

Shu ma'lumotlar asosida FAQAT quyidagi JSON formatida, o'zbek tilida javob bering (boshqa matn, izoh yoki markdown bo'lmasin, faqat JSON obyekt):
{
  "summary": "1-2 jumlali umumiy xulosa",
  "sentiment": { "positive": son, "neutral": son, "negative": son },
  "themes": [ { "title": "mavzu nomi", "count": son, "examples": ["qisqa misol", "..."] } ],
  "suggestions": ["amaliy va aniq tavsiya", "..."]
}
"themes" ro'yxatini chastotasi bo'yicha kamayish tartibida bering, ko'pi bilan 6 ta, har birida ko'pi bilan 2 ta misol.
"suggestions" ko'pi bilan 5 ta, har biri platforma egasi darhol amalga oshira oladigan aniq qadam bo'lsin.`

/** Talabalar fikr-mulohazalarini Gemini orqali tahlil qiladi (admin panel uchun) */
export const analyzeFeedback = async (items: { type: string; message: string }[]): Promise<FeedbackAnalysis> => {
  if (!env.geminiApiKey) throw new HttpError(503, 'GEMINI_API_KEY sozlanmagan — server/.env ga qo‘shing')

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(items) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
      }),
    })
  } catch {
    throw new HttpError(502, 'Gemini bilan aloqa o‘rnatilmadi')
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new HttpError(502, `Gemini so‘rovi muvaffaqiyatsiz (${res.status}): ${text.slice(0, 200)}`)
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!raw) throw new HttpError(502, 'Gemini bo‘sh javob qaytardi')
  try {
    return AnalysisSchema.parse(JSON.parse(raw))
  } catch {
    throw new HttpError(502, 'Gemini javobini o‘qib bo‘lmadi, qayta urinib ko‘ring')
  }
}
