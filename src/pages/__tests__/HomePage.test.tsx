import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import HomePage from '../HomePage'

describe('HomePage', () => {
  it('renders when routed to /', async () => {
    const router = createMemoryRouter([{ path: '/', element: <HomePage /> }], {
      initialEntries: ['/'],
    })

    render(<RouterProvider router={router} />)

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Open positions/ })).toBeInTheDocument()
  })

  it('combines keywords and location, focuses results and clears all filters', () => {
    const router = createMemoryRouter([{ path: '/', element: <HomePage /> }])
    render(<RouterProvider router={router} />)
    const search = screen.getByLabelText('Search roles')
    const city = screen.getByLabelText('Filter by location')
    fireEvent.change(search, { target: { value: 'React frontend' } })
    fireEvent.change(city, { target: { value: 'New York, NY' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search jobs' }))
    expect(screen.getByRole('heading', { name: /Open positions/ })).toHaveFocus()
    expect(screen.getByRole('link', { name: 'View role' })).toHaveAttribute(
      'href',
      '/applicant?job=Frontend%20Engineer'
    )
    fireEvent.change(city, { target: { value: 'Chicago, IL' } })
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(city).toHaveValue('')
    expect(search).toHaveValue('')
  })
})
