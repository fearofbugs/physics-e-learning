import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthGate } from './components/AuthGate'
import { ChatAssistant } from './components/ChatAssistant'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate><App /><ChatAssistant /></AuthGate>
  </StrictMode>,
)
