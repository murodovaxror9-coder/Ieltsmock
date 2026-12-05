import type { MouseEvent } from 'react'

/**
 * Sichqoncha pozitsiyasini CSS custom property (--mx, --my) orqali kuzatadi —
 * kartaning fonida sichqonchaga ergashadigan "spotlight" nur effekti uchun.
 * Element `.spotlight` klassi va mos ::before (index.css) bilan ishlatiladi.
 */
export function useSpotlight() {
  return {
    onMouseMove: (e: MouseEvent<HTMLElement>) => {
      const el = e.currentTarget
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
      el.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`)
    },
  }
}

/**
 * Tugma/element sichqonchaga yengil "magnit" kabi tortiladi (hover paytida
 * kursor tomon ozgina siljiydi, uzoqlashganda joyiga qaytadi).
 */
export function useMagnetic(strength = 0.25) {
  return {
    onMouseMove: (e: MouseEvent<HTMLElement>) => {
      const el = e.currentTarget
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
    },
    onMouseLeave: (e: MouseEvent<HTMLElement>) => {
      e.currentTarget.style.transform = 'translate(0px, 0px)'
    },
  }
}
