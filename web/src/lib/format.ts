const TZ = 'Asia/Tashkent'

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('uz-UZ', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'

export const fmtDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString('uz-UZ', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—'

export const formatTime = (sec: number) => {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export const fullName = (u: { firstName: string; lastName?: string | null }) => [u.firstName, u.lastName].filter(Boolean).join(' ')

/** "2026-12-31T18:00" (datetime-local) → ISO with offset */
export const localInputToIso = (v: string) => (v ? new Date(v).toISOString() : null)

/** ISO → datetime-local input qiymati */
export const isoToLocalInput = (iso: string | null | undefined) => {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const gradeTone = (exam: string, grade: string | null | undefined) => {
  if (!grade) return 'text-slate-500'
  if (exam === 'IELTS') {
    const g = Number(grade)
    return g >= 7 ? 'text-emerald-300' : g >= 5.5 ? 'text-cyan-300' : 'text-amber-300'
  }
  return grade === 'C1' ? 'text-emerald-300' : grade === 'B2' ? 'text-cyan-300' : 'text-amber-300'
}

/** CSV yuklab olish (Excel uchun BOM bilan) */
export const downloadCsv = (filename: string, rows: (string | number | null | undefined)[][]) => {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
