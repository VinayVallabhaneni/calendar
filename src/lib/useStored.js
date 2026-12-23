import { useEffect, useState } from 'react'

const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

/** useState that survives reloads and syncs between open tabs. Works (without saving) if storage is blocked. */
export function useStored(key, initial, clean = (v) => v) {
  const [value, setValue] = useState(() => {
    const saved = read(key)
    return saved === null ? initial : clean(saved)
  })
  useEffect(() => {
    try {
      const text = JSON.stringify(value)
      if (localStorage.getItem(key) !== text) localStorage.setItem(key, text)
    } catch { /* ignore */ }
  }, [key, value])
  useEffect(() => {
    const sync = (e) => { if (e.key === key && e.newValue !== null) setValue(JSON.parse(e.newValue)) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key])
  return [value, setValue]
}
