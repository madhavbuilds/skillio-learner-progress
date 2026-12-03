import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import type { LearnerProgress, LearnerSummary } from './types'

const learners: LearnerSummary[] = [
  { id: 1, name: 'Alex Rivera' },
  { id: 2, name: 'Riley Chen' },
]

function progressFor(name: string, lessonsCompleted: number): LearnerProgress {
  const lessonsTotal = 10
  return {
    learner: { id: name === 'Alex Rivera' ? 1 : 2, name },
    program: { id: 1, name: 'Full-Stack Web Development' },
    lessons_completed: lessonsCompleted,
    lessons_total: lessonsTotal,
    progress_percent: lessonsCompleted === 0 ? 0 : 100,
    modules_completed: lessonsCompleted === 0 ? 0 : 1,
    modules_total: 2,
    last_activity_at: lessonsCompleted === 0 ? null : '2025-08-22T09:00:00',
    weekly_activity:
      lessonsCompleted === 0
        ? []
        : [{ week_start: '2025-08-18', lessons_completed: lessonsCompleted }],
    modules: [
      {
        id: 1,
        title: 'Frontend Basics',
        position: 1,
        lessons_completed: lessonsCompleted === 0 ? 0 : 4,
        lessons_total: 4,
        progress_percent: lessonsCompleted === 0 ? 0 : 100,
        completed: lessonsCompleted !== 0,
      },
      {
        id: 2,
        title: 'JavaScript Essentials',
        position: 2,
        lessons_completed: 0,
        lessons_total: 3,
        progress_percent: 0,
        completed: false,
      },
    ],
  }
}

function mockFetch(failProgress = false) {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/api/learners')) {
        return Promise.resolve(jsonResponse(learners))
      }
      if (url.endsWith('/progress')) {
        if (failProgress) {
          return Promise.resolve(jsonResponse({ detail: 'nope' }, 500))
        }
        const id = url.includes('/2/') ? 2 : 1
        const learner = learners.find((item) => item.id === id) ?? learners[0]
        const completed = learner.name === 'Riley Chen' ? 10 : 0
        return Promise.resolve(jsonResponse(progressFor(learner.name, completed)))
      }
      return Promise.reject(new Error(`Unexpected ${url}`))
    }),
  )
}

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  }
}

describe('Learner progress card', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('shows a loading skeleton before learners arrive', async () => {
    let resolveLearners: (value: unknown) => void = () => {}
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/learners')) {
          return new Promise((resolve) => {
            resolveLearners = resolve
          })
        }
        return Promise.resolve(jsonResponse(progressFor('Alex Rivera', 0)))
      }),
    )
    render(<App />)
    expect(screen.getByRole('status', { name: /loading learners/i })).toBeInTheDocument()
    resolveLearners(jsonResponse(learners))
    expect(await screen.findByRole('heading', { name: 'Alex Rivera' })).toBeInTheDocument()
  })

  it('shows learner, program, and backend progress', async () => {
    mockFetch()
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Alex Rivera' })).toBeInTheDocument()
    expect(screen.getByText('Full-Stack Web Development')).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'Overall lesson progress' }),
    ).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText(/has not started yet/i)).toBeInTheDocument()
    expect(screen.getByText(/not completed any lessons yet/i)).toBeInTheDocument()
    const modules = screen.getByRole('region', { name: 'Modules' })
    expect(within(modules).getByText('Frontend Basics')).toBeInTheDocument()
  })

  it('steps to the next learner with the keyboard-accessible button', async () => {
    mockFetch()
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'Alex Rivera' })
    expect(screen.getByRole('button', { name: 'Previous learner' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Next learner' }))

    expect(await screen.findByRole('heading', { name: 'Riley Chen' })).toBeInTheDocument()
    expect(screen.getByText('Learner 2 of 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next learner' })).toBeDisabled()
  })

  it('searches and switches learners', async () => {
    mockFetch()
    const user = userEvent.setup()
    render(<App />)

    const search = await screen.findByRole('combobox', { name: /search learners/i })
    await user.clear(search)
    await user.type(search, 'Riley')
    const listbox = await screen.findByRole('listbox', { name: /learners/i })
    await user.click(within(listbox).getByRole('option', { name: /Riley Chen/i }))

    expect(await screen.findByRole('heading', { name: 'Riley Chen' })).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'Overall lesson progress' }),
    ).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getAllByText('Aug 18').length).toBeGreaterThan(0)
  })

  it('selects an employee from the dropdown with the keyboard', async () => {
    mockFetch()
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'Alex Rivera' })
    const trigger = screen.getByRole('button', { name: 'Employee Alex Rivera' })
    await user.click(trigger)

    const listbox = screen.getByRole('listbox', { name: 'Employees' })
    expect(within(listbox).getAllByRole('option')).toHaveLength(learners.length)
    expect(within(listbox).getByRole('option', { name: /Alex Rivera/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await user.keyboard('{ArrowDown}{Enter}')
    expect(await screen.findByRole('heading', { name: 'Riley Chen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Employee Riley Chen' })).toHaveFocus()
  })

  it('shows an error when progress cannot be loaded', async () => {
    mockFetch(true)
    render(<App />)

    expect(
      await screen.findByText(/could not load this learner’s progress/i),
    ).toBeInTheDocument()
  })

  it('retries loading progress after an API error', async () => {
    mockFetch(true)
    const user = userEvent.setup()
    render(<App />)

    const retry = await screen.findByRole('button', { name: 'Try again' })
    mockFetch()
    await user.click(retry)

    expect(await screen.findByRole('heading', { name: 'Alex Rivera' })).toBeInTheDocument()
  })

  it('reads out a week from the chart with the keyboard', async () => {
    mockFetch()
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'Alex Rivera' })
    await user.click(screen.getByRole('button', { name: 'Next learner' }))
    await screen.findByRole('heading', { name: 'Riley Chen' })

    const week = screen.getByRole('button', { name: 'Week of Aug 18 – 24: 10 lessons' })
    expect(week).toHaveAttribute('tabindex', '0')
    await user.click(week)
    expect(week).toHaveFocus()
    expect(await screen.findByText('Aug 18 – 24')).toBeInTheDocument()
  })

  it('toggles the dark theme from the keyboard-accessible control', async () => {
    mockFetch()
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'Alex Rivera' })
    const dark = screen.getByRole('button', { name: 'Dark' })
    await user.click(dark)

    expect(document.documentElement).toHaveClass('dark')
    expect(dark).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('module filter', () => {
  it('filters to completed modules', async () => {
    mockFetch()
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'Alex Rivera' })
    await user.click(screen.getByRole('tab', { name: 'Completed' }))

    const modules = screen.getByRole('region', { name: 'Modules' })
    await waitFor(() => {
      expect(within(modules).queryByText('Frontend Basics')).not.toBeInTheDocument()
    })
    expect(within(modules).getByText(/no modules in this view/i)).toBeInTheDocument()
  })
})
