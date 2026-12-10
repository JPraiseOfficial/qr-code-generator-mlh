import { useState, type FormEvent } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function downloadPng(image: string) {
  const link = document.createElement('a')
  link.href = image
  link.download = 'qrcode.png'
  link.click()
}

function App() {
  const [content, setContent] = useState('')
  const [image, setImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) {
      setImage(null)
      setError('Enter a link to generate a QR code.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/qr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: trimmed }),
      })

      if (!response.ok) {
        throw new Error('Could not generate a QR code for that link.')
      }

      const data = (await response.json()) as { image?: unknown }
      if (
        typeof data.image !== 'string' ||
        !data.image.startsWith('data:image/png;base64,')
      ) {
        throw new Error('The server returned an unexpected response.')
      }

      setImage(data.image)
    } catch (err) {
      setImage(null)
      if (err instanceof TypeError) {
        setError('Network error. Could not reach the server.')
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Could not generate a QR code.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <h1>QR Code Generator</h1>
      <form className="stack" onSubmit={handleGenerate}>
        <input
          type="text"
          name="content"
          value={content}
          placeholder="https://example.com"
          aria-label="Link"
          autoComplete="off"
          onChange={(event) => setContent(event.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Generating…' : 'Generate'}
        </button>
      </form>
      {image ? (
        <img src={image} alt="QR code" width={300} height={300} />
      ) : null}
      {image ? (
        <button type="button" onClick={() => downloadPng(image)}>
          Download PNG
        </button>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
    </main>
  )
}

export default App
