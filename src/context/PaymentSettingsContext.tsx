import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type PaymentSettings = {
  upiId: string
  merchantName: string
  qrDataUrl: string
  updatedAt: string | null
}

type PaymentSettingsContextValue = {
  settings: PaymentSettings
  updateSettings: (next: Partial<PaymentSettings>) => void
  resetSettings: () => void
}

const STORAGE_KEY = 'meesho-clone-payment'
const ADMIN_PASS_KEY = 'meesho-clone-admin-authed'

export const DEFAULT_PAYMENT: PaymentSettings = {
  upiId: 'merchant@upi',
  merchantName: 'Meesho Store',
  qrDataUrl: '',
  updatedAt: null,
}

const PaymentSettingsContext =
  createContext<PaymentSettingsContextValue | null>(null)

function loadSettings(): PaymentSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PAYMENT
    return { ...DEFAULT_PAYMENT, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_PAYMENT
  }
}

/** Simple demo admin password — change in production. */
export const ADMIN_PASSWORD = 'admin123'

export function isAdminAuthed(): boolean {
  return sessionStorage.getItem(ADMIN_PASS_KEY) === '1'
}

export function setAdminAuthed(authed: boolean) {
  if (authed) sessionStorage.setItem(ADMIN_PASS_KEY, '1')
  else sessionStorage.removeItem(ADMIN_PASS_KEY)
}

export function PaymentSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PaymentSettings>(() => loadSettings())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  const value = useMemo<PaymentSettingsContextValue>(
    () => ({
      settings,
      updateSettings: (next) => {
        setSettings((prev) => ({
          ...prev,
          ...next,
          updatedAt: new Date().toISOString(),
        }))
      },
      resetSettings: () => setSettings(DEFAULT_PAYMENT),
    }),
    [settings],
  )

  return (
    <PaymentSettingsContext.Provider value={value}>
      {children}
    </PaymentSettingsContext.Provider>
  )
}

export function usePaymentSettings() {
  const ctx = useContext(PaymentSettingsContext)
  if (!ctx) {
    throw new Error('usePaymentSettings must be used within PaymentSettingsProvider')
  }
  return ctx
}

/** Build a UPI deep-link / QR payload string. */
export function buildUpiPayload(
  settings: PaymentSettings,
  amount: number,
  note = 'Meesho order',
): string {
  const params = new URLSearchParams({
    pa: settings.upiId,
    pn: settings.merchantName,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note,
  })
  return `upi://pay?${params.toString()}`
}
