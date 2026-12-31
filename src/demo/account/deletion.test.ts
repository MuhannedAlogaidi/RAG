import { expect, it, vi } from 'vitest'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { enter, current } from '../store'
import { lookup, deleteDemoAccount, samplePassword } from '../auth/simulation'
it('preserves the only admin and rejects different users or invalid passwords', () => {
  enter('reviewer')
  expect(() => deleteDemoAccount('reviewer', samplePassword)).toThrow(/administrator/)
  enter('lee')
  expect(() => deleteDemoAccount('applicant', samplePassword)).toThrow()
  expect(() => deleteDemoAccount('lee', 'wrong')).toThrow()
  expect(current().id).toBe('lee')
})
it('signs out and clears only the deleted account storage', () => {
  enter('lee')
  const address = current().email
  sessionStorage.setItem('orbit.files.lee', '[]')
  sessionStorage.setItem('orbit.files.applicant', '[]')
  deleteDemoAccount('lee', samplePassword)
  expect(lookup(address)).toBeUndefined()
  expect(() => current()).toThrow()
  expect(sessionStorage.getItem('orbit.files.lee')).toBeNull()
  expect(sessionStorage.getItem('orbit.files.applicant')).toBe('[]')
})
