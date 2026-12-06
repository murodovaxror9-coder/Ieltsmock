import { env } from '../env.ts'

export interface ChargeParams {
  userId: number
  amountUzs: number
  description: string
}

export interface ChargeResult {
  status: 'completed' | 'pending' | 'failed'
  externalRef: string
}

export interface PaymentProvider {
  readonly id: string
  charge(params: ChargeParams): Promise<ChargeResult>
}

/**
 * Dev/sinov uchun soxta provider — har doim darhol "completed" qaytaradi.
 * PRODUCTIONDA HECH QACHON ishlatilmaydi — pastdagi `getPaymentProvider()` buni ta'minlaydi.
 */
const mockProvider: PaymentProvider = {
  id: 'mock',
  async charge({ userId, amountUzs }) {
    return { status: 'completed', externalRef: `MOCK-${userId}-${Date.now()}` }
  },
}

/**
 * TODO (production payment integratsiyasi): real provider (masalan Click yoki Payme) shu yerda ulanadi.
 * Namuna:
 *   const clickProvider: PaymentProvider = {
 *     id: 'click',
 *     async charge({ userId, amountUzs, description }) {
 *       // 1) Click/Payme API orqali to'lov yaratish (invoice/checkout URL)
 *       // 2) webhook orqali tasdiqlanguncha status: 'pending' qaytarish
 *       // 3) webhook handler alohida route'da `payment_transactions`ni 'completed'ga yangilaydi
 *     },
 *   }
 * `env.paymentProvider` ('click' | 'payme' | ...) orqali tanlab, quyidagi funksiyaga qo'shing.
 */
export const getPaymentProvider = (): PaymentProvider => {
  if (env.isProd) {
    // Production'da haqiqiy provider ulanmaguncha mock ishlamaydi — xato tashlanadi,
    // checkout endpoint buni 501 sifatida foydalanuvchiga tushunarli xabar bilan qaytaradi.
    throw new Error('PAYMENT_PROVIDER_NOT_CONFIGURED')
  }
  return mockProvider
}
