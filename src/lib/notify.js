let audio

/** Call from a click so the browser lets us play sound later. */
export function unlockSound() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    audio.resume()
  } catch { /* sound is optional */ }
}
export function chime() {
  if (!audio) return
  ;[880, 1108, 1320].forEach((freq, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.22
    o.frequency.value = freq
    g.gain.setValueAtTime(0.18, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9)
    o.connect(g).connect(audio.destination)
    o.start(t)
    o.stop(t + 1)
  })
}
export const permission = () => ('Notification' in window ? Notification.permission : 'unsupported')
export async function askPermission() {
  unlockSound()
  if (!('Notification' in window)) return 'unsupported'
  try { return await Notification.requestPermission() } catch { return 'denied' }
}
export async function systemNotify(title, body, tag) {
  if (permission() !== 'granted') return
  try {
    // Android only allows notifications through the service worker
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg?.active) await reg.showNotification(title, { body, tag, icon: 'icon-192.png', vibrate: [200, 100, 200] })
    else new Notification(title, { body, tag })
  } catch { /* in-app alert still shows */ }
}
