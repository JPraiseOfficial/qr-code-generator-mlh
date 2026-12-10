import { useState, type FormEvent } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const MARGINS = [
  { label: 'Default', value: 2 },
  { label: 'None', value: 0 },
  { label: 'Wide', value: 6 },
] as const
const LEVELS = [
  { label: 'Low (7%)', value: 'L' },
  { label: 'Medium (15%)', value: 'M' },
  { label: 'High (30%)', value: 'H' },
] as const

type QrFormat = 'png' | 'svg'
type Level = (typeof LEVELS)[number]['value']
type QrResult = { format: QrFormat; data: string }

function previewSrc(result: QrResult): string | null {
  if (result.format === 'png' && result.data.startsWith('data:image/png;base64,')) {
    return result.data
  }
  if (result.format === 'svg' && result.data.includes('<svg')) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.data)}`
  }
  return null
}

function downloadQr(result: QrResult) {
  const link = document.createElement('a')
  if (result.format === 'svg') {
    const blob = new Blob([result.data], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    link.href = url
    link.download = 'qrcode.svg'
    link.click()
    URL.revokeObjectURL(url)
    return
  }
  link.href = result.data
  link.download = 'qrcode.png'
  link.click()
}

function App() {
  const [content, setContent] = useState('')
  const [format, setFormat] = useState<QrFormat>('png')
  const [size, setSize] = useState('512')
  const [margin, setMargin] = useState(2)
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState<Level>('M')
  const [darkColor, setDarkColor] = useState('#1a4332')
  const [lightColor, setLightColor] = useState('#ffffff')
  const [result, setResult] = useState<QrResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const imageSrc = result ? previewSrc(result) : null

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) {
      setResult(null)
      setError('Enter a link to generate a QR code.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/qr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: trimmed,
          format,
          size: Number(size),
          margin,
          errorCorrectionLevel,
          darkColor,
          lightColor,
        }),
      })

      if (!response.ok) {
        let message = 'Could not generate a QR code for that link.'
        try {
          const problem = (await response.json()) as { message?: unknown }
          const raw = Array.isArray(problem.message) ? problem.message[0] : problem.message
          if (typeof raw === 'string' && raw.length > 0 && raw.length < 90) {
            message = raw.charAt(0).toUpperCase() + raw.slice(1)
            if (!message.endsWith('.')) message += '.'
          }
        } catch {
          // Keep the fallback when the body is not JSON.
        }
        setResult(null)
        setError(message)
        return
      }

      const body = (await response.json()) as { format?: unknown; data?: unknown }
      if (body.format !== 'png' && body.format !== 'svg') {
        setResult(null)
        setError('The server returned an unexpected response.')
        return
      }
      if (typeof body.data !== 'string') {
        setResult(null)
        setError('The server returned an unexpected response.')
        return
      }

      const next: QrResult = { format: body.format, data: body.data }
      if (!previewSrc(next)) {
        setResult(null)
        setError('The server returned an unexpected response.')
        return
      }

      setResult(next)
    } catch (err) {
      setResult(null)
      setError(
        err instanceof TypeError
          ? 'Network error. Could not reach the server.'
          : 'Could not generate a QR code.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function copyLink() {
    const link = content.trim()
    if (!link) return
    await navigator.clipboard.writeText(link)
  }

  async function shareLink() {
    const link = content.trim()
    if (!link) return
    if (navigator.share) {
      try {
        await navigator.share({ title: 'QR-Generate', url: link })
      } catch {
        // The share sheet was dismissed.
      }
      return
    }
    await navigator.clipboard.writeText(link)
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <Logo />
          <span>QR-Generate</span>
        </div>
      </header>

      <main className="content">
        <h1>Instant, Custom QR Codes</h1>
        <p className="lede">
          Turn any link into a crisp PNG or SVG with custom colors and sizing.
        </p>

        <section className="card">
          <form className="form" noValidate onSubmit={handleGenerate}>
            <label className="url">
              <LinkIcon />
              <input
                type="text"
                name="content"
                value={content}
                placeholder="Enter URL to generate QR code"
                aria-label="Link"
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setContent(event.target.value)}
              />
            </label>

            <div className="field">
              <span id="format-label">Format</span>
              <div className="segment" role="group" aria-labelledby="format-label">
                {(['png', 'svg'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={format === value ? 'on' : undefined}
                    onClick={() => setFormat(value)}
                  >
                    {value.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span id="size-label">Size</span>
              <label className="size-box">
                <input
                  type="number"
                  aria-labelledby="size-label"
                  inputMode="numeric"
                  value={size}
                  onChange={(event) => setSize(event.target.value)}
                />
                <span>x {size || '0'} px</span>
              </label>
            </div>

            <div className="field">
              <span id="margin-label">Margin</span>
              <div className="segment" role="group" aria-labelledby="margin-label">
                {MARGINS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    className={margin === option.value ? 'on' : undefined}
                    onClick={() => setMargin(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span id="ecl-label">Error Correction</span>
              <div className="segment" role="group" aria-labelledby="ecl-label">
                {LEVELS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={errorCorrectionLevel === option.value ? 'on' : undefined}
                    onClick={() => setErrorCorrectionLevel(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span id="colors-label">Colors</span>
              <div className="colors" role="group" aria-labelledby="colors-label">
                <label className="swatch">
                  <input
                    type="color"
                    value={darkColor}
                    aria-label="Foreground"
                    onChange={(event) => setDarkColor(event.target.value)}
                  />
                  Foreground
                </label>
                <label className="swatch">
                  <input
                    type="color"
                    value={lightColor}
                    aria-label="Background"
                    onChange={(event) => setLightColor(event.target.value)}
                  />
                  Background
                </label>
              </div>
            </div>

            <button className="generate" type="submit" disabled={loading}>
              {loading ? 'Generating…' : 'Generate QR'}
            </button>
            {error ? <p className="error">{error}</p> : null}
          </form>

          <aside className="preview">
            <div className="frame">
              {imageSrc ? (
                <img src={imageSrc} alt="QR code" />
              ) : (
                <div className="empty">Your QR code will appear here</div>
              )}
            </div>
            <div className="actions">
              <button
                type="button"
                className="download"
                disabled={!result}
                onClick={() => result && downloadQr(result)}
              >
                <DownloadIcon />
                Download
              </button>
              <button type="button" className="icon" aria-label="Copy link" onClick={() => void copyLink()}>
                <CopyIcon />
              </button>
              <button type="button" className="icon" aria-label="Share link" onClick={() => void shareLink()}>
                <ShareIcon />
              </button>
            </div>
          </aside>
        </section>
      </main>
    </div>
  )
}

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="2" y="2" width="8" height="8" rx="1.4" />
      <rect x="14" y="2" width="8" height="8" rx="1.4" />
      <rect x="2" y="14" width="8" height="8" rx="1.4" />
      <rect x="14" y="14" width="3.2" height="3.2" rx="0.6" />
      <rect x="18.6" y="14" width="3.2" height="3.2" rx="0.6" />
      <rect x="14" y="18.6" width="3.2" height="3.2" rx="0.6" />
      <rect x="18.6" y="18.6" width="3.2" height="3.2" rx="0.6" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        d="M10 13a5 5 0 0 0 7.07 0l1.42-1.41a5 5 0 0 0-7.08-7.08L10.5 5.5"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        d="M14 11a5 5 0 0 0-7.07 0L5.5 12.43a5 5 0 0 0 7.08 7.07L13.5 18.5"
      />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4v10m0 0 4-4m-4 4-4-4M5 19h14"
      />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        d="M6 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"
      />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <circle cx="6" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17" cy="6.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17" cy="17.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path fill="none" stroke="currentColor" strokeWidth="2" d="m8 11 7-3.5M8 13l7 3.5" />
    </svg>
  )
}

export default App
