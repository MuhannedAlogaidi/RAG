import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useRequest, TemporaryFailure } from './store'
import { browserSession } from '../services/auth/session'
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})
it('blocks duplicate runs and cancels on demand and unmount', () => {
  vi.useFakeTimers()
  const { result, unmount } = renderHook(() => useRequest())
  const action = vi.fn()
  act(() => {
    void result.current.run(action, 'done')
    void result.current.run(action, 'other')
    result.current.cancel()
    vi.runAllTimers()
  })
  expect(result.current.canceled).toBe(true)
  expect(action).not.toHaveBeenCalled()
  act(() => {
    void result.current.run(action, 'done')
    void result.current.run(action, 'other')
    vi.runAllTimers()
  })
  expect(action).toHaveBeenCalledTimes(1)
  act(() => {
    void result.current.run(action, 'done')
  })
  unmount()
  vi.runAllTimers()
  expect(action).toHaveBeenCalledTimes(1)
})
it('only replays a temporary failure for the same session', () => {
  vi.useFakeTimers()
  const { result } = renderHook(() => useRequest())
  const action = vi.fn(() => {
    throw new TemporaryFailure('Offline')
  })
  act(() => {
    void result.current.run(action, 'done')
    vi.runAllTimers()
  })
  expect(result.current.retryable).toBe(true)
  const before = browserSession.getSnapshot()
  vi.spyOn(browserSession, 'getSnapshot').mockReturnValue({ ...before })
  act(() => {
    result.current.retry()
    vi.runAllTimers()
  })
  expect(action).toHaveBeenCalledTimes(1)
  expect(result.current.error).toMatch(/Account changed/)
  act(() => {
    void result.current.run(() => {
      throw Error('Invalid')
    }, 'done')
    vi.runAllTimers()
  })
  expect(result.current.retryable).toBe(false)
})
