import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

if (import.meta.env.PROD && import.meta.env.VITE_PREVIEW !== '1' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}))
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
