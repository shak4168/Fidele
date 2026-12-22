import { useState } from 'react'

function App() {
  const [result, setResult] = useState('아직 확인 안 함')

  async function checkProxy() {
    const res = await fetch('/api/signup/test')
    const body = await res.text()
    setResult(`${res.status} ${body.slice(0, 200)}`)
  }

  return (
      <main className="mx-auto max-w-md p-4">
        <h1 className="text-2xl font-bold">Fidele</h1>
        <button
            type="button"
            onClick={checkProxy}
            className="mt-4 w-full rounded-lg bg-blue-600 py-3 text-white"
        >
          백엔드 연결 확인
        </button>
        <p className="mt-4 break-all text-sm text-gray-600">{result}</p>
      </main>
  )
}

export default App