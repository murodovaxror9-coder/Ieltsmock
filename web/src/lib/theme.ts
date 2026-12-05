import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'

const KEY = 'mockread-theme'

/**
 * Sahifa darajasidagi dark/light tema holati (masalan, Landing uchun).
 * Butun ilovaga ta'sir qilmaydi — `data-theme` atributi faqat shu
 * komponent o'ralgan elementga qo'yiladi, boshqa panellar har doim
 * standart (dark) ko'rinishda qoladi.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(KEY)
      if (saved === 'light' || saved === 'dark') return saved
    } catch {
      /* localStorage mavjud bo'lmasligi mumkin */
    }
    return 'dark'
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* xomush */
    }
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return { theme, toggle }
}
