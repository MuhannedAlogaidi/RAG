import { expect, it } from 'vitest'
import { accounts, enter, register } from './store'
it('keeps simulated accounts out of the default runtime', () => {
  expect(accounts()).toEqual([])
  expect(() => enter('reviewer')).toThrow()
  expect(() => register('Test', 'test@example.test')).toThrow()
})
