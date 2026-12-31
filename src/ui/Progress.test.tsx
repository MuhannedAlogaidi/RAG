import { render, screen, within } from '@testing-library/react'
import { it, expect } from 'vitest'
import ProgressDemo from '../demo/examples/69'
it('names every progress cue and marks the current step', () => {
  render(<ProgressDemo />)
  expect(screen.getByRole('button', { name: 'Uploading' })).toHaveAttribute('aria-busy', 'true')
  expect(screen.getByRole('status')).toHaveTextContent('Loading preview')
  expect(screen.getByRole('progressbar', { name: 'Upload progress' })).toHaveValue(10)
  const steps = screen.getByRole('list', { name: 'Transfer steps' })
  expect(within(steps).getByText('Prepare')).toHaveAttribute('aria-current', 'step')
})
