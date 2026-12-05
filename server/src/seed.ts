/**
 * Namunaviy testlarni bazaga qayta yozish: npm run seed
 * (Mavjud testlarning kontenti yangilanadi, is_free/published sozlamalari saqlanadi.)
 */
import { getTestRow, upsertTest } from './db.ts'
import ielts1 from '../../shared/tests/ielts-1.ts'
import cefr1 from '../../shared/tests/cefr-1.ts'

for (const [t, isFree] of [
  [ielts1, true],
  [cefr1, false],
] as const) {
  const exists = !!getTestRow(t.id)
  upsertTest(t, exists ? {} : { isFree, published: true })
  console.log(`${exists ? '↻ yangilandi' : '＋ qo‘shildi'}: ${t.id}`)
}
