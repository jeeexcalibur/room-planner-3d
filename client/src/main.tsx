import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SharedDesignPage } from './components/share/SharedDesignPage.tsx'
import { readShareSlug } from './utils/shareRoute.ts'

const shareSlug = readShareSlug(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>{shareSlug ? <SharedDesignPage slug={shareSlug} /> : <App />}</StrictMode>,
)
