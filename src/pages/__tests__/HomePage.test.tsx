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
    expect(screen.getByRole('heading', { name: /Open opportunities/ })).toBeInTheDocument()
  })

  it('combines keywords and location, focuses results and clears all filters', () => {
    const router = createMemoryRouter([{ path: '/', element: <HomePage /> }])
    render(<RouterProvider router={router} />)
    const search = screen.getByLabelText('Search opportunities')
    const city = screen.getByLabelText('Filter by location')
    fireEvent.change(search, { target: { value: 'shared project' } })
    fireEvent.change(city, { target: { value: 'New York, NY' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    expect(screen.getByRole('heading', { name: /Open opportunities/ })).toHaveFocus()
    expect(screen.getByRole('link', { name: 'View details' })).toHaveAttribute(
      'href',
      '/applicant?opportunity=Project%20Access'
    )
    fireEvent.change(city, { target: { value: 'Chicago, IL' } })
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(city).toHaveValue('')
    expect(search).toHaveValue('')
  })
})
