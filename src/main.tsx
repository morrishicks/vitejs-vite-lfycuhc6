import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SettingsProvider } from './context/SettingsContext'
import { UndoProvider } from './context/UndoContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <UndoProvider>
        <App />
      </UndoProvider>
    </SettingsProvider>
  </StrictMode>,
)
