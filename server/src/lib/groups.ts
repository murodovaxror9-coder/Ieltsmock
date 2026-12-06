import { HttpError } from '../auth.ts'
import { centerIsActive, db, getCenter, now, type CenterRow, type UserRow } from '../db.ts'

export interface GroupRow {
  id: number
  center_id: number
  name: string
  level: string | null
  invite_code: string
  teacher_id: number | null
  created_at: number
}

export const getGroup = async (id: number) => (await db.prepare('SELECT * FROM study_groups WHERE id = ?').get(id)) as GroupRow | undefined

/** Markazdagi (barcha guruhlar bo'yicha) noyob talabalar soni */
export const centerStudentCount = async (centerId: number) =>
  (
    (await db
      .prepare(
        `SELECT COUNT(DISTINCT gm.user_id) c FROM group_members gm
         JOIN study_groups g ON g.id = gm.group_id WHERE g.center_id = ?`,
      )
      .get(centerId)) as { c: number }
  ).c

export const joinGroupByCode = async (user: UserRow, rawCode: string): Promise<{ group: GroupRow; center: CenterRow }> => {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
  const group = (await db.prepare('SELECT * FROM study_groups WHERE invite_code = ?').get(code)) as GroupRow | undefined
  if (!group) throw new HttpError(404, 'Bunday guruh kodi topilmadi')
  const center = (await getCenter(group.center_id))!
  if (!centerIsActive(center)) throw new HttpError(402, 'Bu o‘quv markazining obunasi faol emas')

  // O'rin tekshirish + a'zo qo'shish bitta atomik ("write") tranzaksiyada bajariladi — libSQL
  // serverda bunday tranzaksiyalarni serializatsiya qiladi, shu bilan ikki talaba bir vaqtda
  // qo'shilganda o'rin sonidan oshib ketish yoki bir talaba ikki marta qo'shilib ketishi oldini oladi.
  await db.transaction(async (tx) => {
    const already = await tx.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(group.id, user.id)
    if (already) throw new HttpError(409, `Siz allaqachon «${group.name}» guruhidasiz`)

    const inCenter = await tx
      .prepare(
        `SELECT 1 FROM group_members gm JOIN study_groups g ON g.id = gm.group_id
         WHERE g.center_id = ? AND gm.user_id = ?`,
      )
      .get(center.id, user.id)
    if (!inCenter) {
      const used = (
        (await tx
          .prepare(
            `SELECT COUNT(DISTINCT gm.user_id) c FROM group_members gm
             JOIN study_groups g ON g.id = gm.group_id WHERE g.center_id = ?`,
          )
          .get(center.id)) as { c: number }
      ).c
      if (used >= center.seats) throw new HttpError(402, 'Markazda bo‘sh o‘rin qolmagan. Markaz administratoriga murojaat qiling.')
    }

    try {
      await tx.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)').run(group.id, user.id, now())
    } catch (err) {
      // Himoya: parallel so'rov bir xil (group_id, user_id) juftligini oldin kiritgan bo'lsa,
      // PRIMARY KEY buzilishi xom DB xatosi o'rniga tushunarli xabar bilan qaytariladi.
      if (err instanceof Error && /UNIQUE|PRIMARY KEY|constraint/i.test(err.message)) {
        throw new HttpError(409, `Siz allaqachon «${group.name}» guruhidasiz`)
      }
      throw err
    }
  })

  return { group, center }
}

/** O'qituvchi/markaz admini shu guruhni boshqara oladimi */
export const canManageGroup = (user: UserRow, group: GroupRow | undefined): group is GroupRow =>
  !!group && group.center_id === user.center_id && (user.role === 'CENTER_ADMIN' || group.teacher_id === user.id)
