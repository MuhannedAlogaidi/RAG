import { IdleGuard } from './demo/session/IdleGuard'
import { simulated } from './demo/simulated'
import { ConnectionMonitor } from './pages/system/ConnectionMonitor'
import './styles/globals.css'
import './styles/ui.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'

import { AppProviders } from './providers/AppProviders'
import { router } from './router'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
      {simulated && <IdleGuard />}
      <ConnectionMonitor />
    </AppProviders>
  </React.StrictMode>
)
