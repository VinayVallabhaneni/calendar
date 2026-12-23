import { useEffect, useState } from 'react'

const URL = 'https://api.open-meteo.com/v1/forecast?latitude=16.506&longitude=80.648&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FKolkata'

export function describe(code) {
  if (code === 0) return 'Clear'
  if (code <= 3) return 'Cloudy'
  if (code <= 48) return 'Fog'
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Rain'
  if (code >= 95) return 'Thunderstorm'
  return 'Unsettled'
}

/** Current Vijayawada weather, refreshed every 15 minutes. null when unavailable. */
export function useWeather(enabled) {
  const [weather, setWeather] = useState(null)
  useEffect(() => {
    if (!enabled) return
    const load = () => fetch(URL)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ current: c }) => setWeather({ temp: Math.round(c.temperature_2m), humidity: c.relative_humidity_2m, wind: Math.round(c.wind_speed_10m), text: describe(c.weather_code) }))
      .catch(() => setWeather(null)) // never show stale weather as current
    load()
    const id = setInterval(load, 15 * 60000)
    return () => clearInterval(id)
  }, [enabled])
  return weather
}
