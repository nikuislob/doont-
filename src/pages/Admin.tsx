import { useRef, useState, type FormEvent } from 'react'
import {
  ADMIN_PASSWORD,
  isAdminAuthed,
  setAdminAuthed,
  usePaymentSettings,
} from '../context/PaymentSettingsContext'
import { UpiQr } from '../components/UpiQr'

export function Admin() {
  const { settings, updateSettings, resetSettings } = usePaymentSettings()
  const [authed, setAuthed] = useState(() => isAdminAuthed())
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [upiId, setUpiId] = useState(settings.upiId)
  const [merchantName, setMerchantName] = useState(settings.merchantName)
  const [qrDataUrl, setQrDataUrl] = useState(settings.qrDataUrl)
  const [saved, setSaved] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const login = (e: FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAdminAuthed(true)
      setAuthed(true)
      setLoginError('')
      return
    }
    setLoginError('Wrong password. Demo password is admin123')
  }

  const logout = () => {
    setAdminAuthed(false)
    setAuthed(false)
  }

  const onQrFile = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      setQrDataUrl(result)
    }
    reader.readAsDataURL(file)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    updateSettings({
      upiId: upiId.trim(),
      merchantName: merchantName.trim() || 'Meesho Store',
      qrDataUrl,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const clearQr = () => {
    setQrDataUrl('')
    if (fileRef.current) fileRef.current.value = ''
  }

  if (!authed) {
    return (
      <main className="page-narrow admin-login">
        <h1>Admin panel</h1>
        <p>Sign in to update UPI ID or payment QR for checkout.</p>
        <form onSubmit={login} className="admin-login__form">
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin123"
              autoComplete="current-password"
            />
          </label>
          {loginError ? <p className="form-error">{loginError}</p> : null}
          <button type="submit" className="btn btn--pink btn--block">
            Enter admin
          </button>
        </form>
      </main>
    )
  }

  return (
    <main className="admin">
      <header className="admin__header">
        <div>
          <h1>Payment settings</h1>
          <p>Update UPI ID or upload a custom QR shown at checkout.</p>
        </div>
        <button type="button" className="btn btn--outline" onClick={logout}>
          Log out
        </button>
      </header>

      <div className="admin__grid">
        <form className="admin__form" onSubmit={save}>
          <label>
            Merchant name
            <input
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              placeholder="Store / payee name"
              required
            />
          </label>
          <label>
            UPI ID
            <input
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@okaxis"
              required
            />
          </label>

          <fieldset className="qr-upload">
            <legend>Payment QR</legend>
            <p>
              Upload your UPI QR image, or leave empty to auto-generate from the
              UPI ID at checkout.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => onQrFile(e.target.files?.[0] ?? null)}
            />
            {qrDataUrl ? (
              <div className="qr-upload__preview">
                <img src={qrDataUrl} alt="Uploaded QR preview" />
                <button type="button" className="linkish" onClick={clearQr}>
                  Remove custom QR
                </button>
              </div>
            ) : (
              <p className="muted">No custom QR — checkout will auto-generate one.</p>
            )}
          </fieldset>

          <div className="admin__actions">
            <button type="submit" className="btn btn--pink">
              {saved ? 'Saved' : 'Save UPI / QR'}
            </button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => {
                resetSettings()
                setUpiId('merchant@upi')
                setMerchantName('Meesho Store')
                setQrDataUrl('')
                if (fileRef.current) fileRef.current.value = ''
              }}
            >
              Reset defaults
            </button>
          </div>
          {settings.updatedAt ? (
            <p className="muted">
              Last updated:{' '}
              {new Date(settings.updatedAt).toLocaleString('en-IN')}
            </p>
          ) : null}
        </form>

        <aside className="admin__preview">
          <h2>Checkout preview</h2>
          <p className="payment-panel__merchant">
            {merchantName || settings.merchantName}
          </p>
          {qrDataUrl ? (
            <div className="upi-qr">
              <img src={qrDataUrl} alt="Draft QR preview" width={220} height={220} />
              <p className="upi-qr__hint">Draft custom QR (save to apply)</p>
            </div>
          ) : (
            <UpiQr amount={499} note="Preview payment" />
          )}
          <div className="upi-id-box">
            <span>UPI ID (form)</span>
            <strong>{upiId || settings.upiId}</strong>
          </div>
          <p className="muted">
            Auto QR uses the last saved UPI ID until you click Save.
          </p>
        </aside>
      </div>
    </main>
  )
}
