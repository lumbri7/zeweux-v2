'use client'

import { useEffect, useState } from 'react'

export default function ApiTestPage() {
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/public/ping`)
      .then(res => res.json())
      .then(setData)
      .catch(() => setError('Failed to reach backend'))
  }, [])

  return (
    <div style={{ padding: 40 }}>
      <h1>Backend Connectivity Test</h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  )
}