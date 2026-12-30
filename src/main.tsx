import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProfileProvider } from '@/contexts/ProfileContext'
import App from './App.tsx'

// Limpieza única: el service worker de una red de ads (/sw.js, 3nbf4.com) quedó
// registrado en los navegadores que ya visitaron la app y puede servir
// contenido viejo en caché. Solo se desinstala ese; no se vuelve a registrar nada.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const registration of registrations) {
        if (registration.active?.scriptURL.endsWith('/sw.js')) registration.unregister()
      }
    })
    .catch(() => {})
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ProfileProvider>
        <App />
      </ProfileProvider>
    </AuthProvider>
  </StrictMode>,
)
