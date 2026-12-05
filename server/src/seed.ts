/**
 * Namunaviy testlarni bazaga qayta yozish: npm run seed
 * (Mavjud testlarning kontenti yangilanadi, is_free/published sozlamalari saqlanadi.)
 */
import { getTestRow, migrate, upsertTest } from './db.ts'
import ielts1 from '../../shared/tests/ielts-1.ts'
import cefr1 from '../../shared/tests/cefr-1.ts'
import ielts2 from '../../shared/tests/ielts-2.ts'
import cefrA2 from '../../shared/tests/cefr-a2-1.ts'
import cefrB1 from '../../shared/tests/cefr-b1-1.ts'
import cefrB2 from '../../shared/tests/cefr-b2-1.ts'
import cefrC1 from '../../shared/tests/cefr-c1-1.ts'
import cefrC2 from '../../shared/tests/cefr-c2-1.ts'
import additionalCefrTests from '../../shared/tests/cefr-additional.ts'
import additionalIeltsTests from '../../shared/tests/ielts-additional.ts'

const allTests = [
  ielts1,
  cefr1,
  cefrA2,
  cefrB1,
  cefrB2,
  cefrC1,
  cefrC2,
  ielts2,
  ...additionalCefrTests,
  ...additionalIeltsTests,
]

await migrate()
for (const [t, isFree] of allTests.map((test) => [test, true] as const)) {
  const exists = !!(await getTestRow(t.id))
  await upsertTest(t, exists ? {} : { isFree, published: true })
  console.log(`${exists ? '↻ yangilandi' : '＋ qo‘shildi'}: ${t.id}`)
}
