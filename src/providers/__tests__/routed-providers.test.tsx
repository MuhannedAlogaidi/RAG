import { act } from 'react'
import ReactDOM from 'react-dom/client'
import { fireEvent, renderHook, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useApp, useAuth, useTheme } from '../../contexts'

// Exercise the real entry point and router, replacing only the two page bodies.
vi.mock('../../pages/HomePage', () => ({ default: ContextProbe }))
vi.mock('../../pages/app/ProfilePage', () => ({ default: ContextProbe }))

function ContextProbe() {
  const { appReady, setAppReady } = useApp()
  const { user, login, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  function changeState() {
    setAppReady(true)
    toggleTheme()
    login('Alex')
  }

  return (
    <>
      <output>
        {appReady ? 'ready' : 'waiting'} / {theme} / {user?.name ?? 'signed out'}
      </output>
      <button onClick={changeState}>Change state</button>
      <button onClick={logout}>Log out</button>
    </>
  )
}

it('shares state from first render through navigation and Back', async () => {
  const container = document.createElement('div')
  container.id = 'root'
  document.body.append(container)
  const root = ReactDOM.createRoot(container)
  const createRoot = vi.spyOn(ReactDOM, 'createRoot').mockReturnValueOnce(root)
  const { router } = await import('../../router')

  try {
    await act(async () => {
      await import('../../main')
    })
    expect(screen.getByRole('status')).toHaveTextContent('waiting / light / signed out')
    const navigation = screen.getByRole('navigation')
    fireEvent.click(screen.getByRole('button', { name: 'Change state' }))
    fireEvent.click(screen.getByRole('link', { name: 'Profile' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/profile'))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('ready / dark / Alex'))

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/auth/login'))
    expect(router.state.location.search).toBe('?returnTo=%2Fapp%2Fprofile')
    window.history.back()
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('ready / dark / signed out')
    )
    expect(screen.getByRole('navigation')).toBe(navigation)
  } finally {
    act(() => root.unmount())
    router.dispose()
    createRoot.mockRestore()
    container.remove()
  }
})

it('reports a missing auth provider instead of treating it as signed out', () => {
  expect(() => renderHook(useAuth)).toThrow('useAuth must be used within an AuthProvider')
})
