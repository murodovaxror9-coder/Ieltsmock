/**
 * Namunaviy testlarni bazaga qayta yozish: npm run seed
 * (Idempotent: mavjud testlarning kontenti yangilanadi, is_free/published/archived sozlamalari
 * saqlanadi; yangi testlar esa bepul+published sifatida qo'shiladi. Bazadagi boshqa
 * ma'lumotlar — userlar, urinishlar, natijalar — hech qachon o'chirilmaydi.)
 */
import { migrate, seedTests } from './db.ts'

await migrate()
const added = await seedTests()
console.log(`Tayyor: ${added} ta yangi test qo‘shildi (qolganlari yangilandi, sozlamalari saqlanib qoldi).`)
