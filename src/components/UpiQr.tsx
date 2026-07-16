import { useEffect, useMemo, useState } from 'react'
import {
  buildUpiPayload,
  usePaymentSettings,
} from '../context/PaymentSettingsContext'

type Props = {
  amount: number
  note?: string
  size?: number
}

/**
 * Shows admin-uploaded QR if present; otherwise generates a QR from the UPI payload
 * via a public QR image API (demo only).
 */
export function UpiQr({ amount, note, size = 220 }: Props) {
  const { settings } = usePaymentSettings()
  const payload = useMemo(
    () => buildUpiPayload(settings, amount, note),
    [settings, amount, note],
  )
  const [generatedUrl, setGeneratedUrl] = useState('')

  useEffect(() => {
    if (settings.qrDataUrl) {
      setGeneratedUrl('')
      return
    }
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(payload)}`
    setGeneratedUrl(url)
  }, [settings.qrDataUrl, payload, size])

  const src = settings.qrDataUrl || generatedUrl

  return (
    <div className="upi-qr">
      {src ? (
        <img src={src} alt="UPI payment QR code" width={size} height={size} />
      ) : (
        <div className="upi-qr__placeholder" style={{ width: size, height: size }}>
          QR loading…
        </div>
      )}
      <p className="upi-qr__hint">
        {settings.qrDataUrl
          ? 'Custom QR from admin panel'
          : 'Auto QR from current UPI ID'}
      </p>
    </div>
  )
}
