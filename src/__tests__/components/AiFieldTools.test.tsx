import { useState } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AiProvider } from '@/components/ai/AiProvider'
import { AiFieldTools } from '@/components/ai/AiFieldTools'

function Field({ initial = '3 bed clean $550' }: { initial?: string }) {
  const [v, setV] = useState(initial)
  return (
    <>
      <textarea aria-label="field" value={v} onChange={(e) => setV(e.target.value)} />
      <AiFieldTools value={v} onChange={setV} purpose="quote_description" />
    </>
  )
}

const mockFetch = (body: unknown, ok = true) => {
  const fn = jest.fn().mockResolvedValue({ ok, json: async () => body })
  ;(global as unknown as { fetch: unknown }).fetch = fn
  return fn
}

describe('AiFieldTools', () => {
  it('renders nothing when AI is off (no provider)', () => {
    const { container } = render(<Field />)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('renders nothing when both flags are off', () => {
    const { container } = render(<AiProvider flags={{ voice: false, assist: false }}><Field /></AiProvider>)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('shows only the tools that are switched on', () => {
    render(<AiProvider flags={{ voice: false, assist: true }}><Field /></AiProvider>)
    expect(screen.getByLabelText('Improve wording')).toBeInTheDocument()
    expect(screen.queryByLabelText('Dictate')).toBeNull()
  })

  it('improves in one tap, then restores the original on request', async () => {
    const fetchFn = mockFetch({ ok: true, text: 'A 3 bedroom clean for $550.', warning: null })
    render(<AiProvider flags={{ voice: true, assist: true }}><Field /></AiProvider>)
    fireEvent.click(screen.getByLabelText('Improve wording'))
    await waitFor(() => expect(screen.getByLabelText('field')).toHaveValue('A 3 bedroom clean for $550.'))
    expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toEqual({ text: '3 bed clean $550', action: 'improve', purpose: 'quote_description' })
    expect(screen.getByText(/Not saved yet/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('Restore original'))
    expect(screen.getByLabelText('field')).toHaveValue('3 bed clean $550')
  })

  it('leaves the text alone and says so when AI fails', async () => {
    mockFetch({ ok: false, error: 'AI is not available right now. Your text has not been changed.' }, false)
    render(<AiProvider flags={{ voice: false, assist: true }}><Field /></AiProvider>)
    fireEvent.click(screen.getByLabelText('Improve wording'))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/has not been changed/))
    expect(screen.getByLabelText('field')).toHaveValue('3 bed clean $550')
  })

  it('does not call AI for an empty field', () => {
    const fetchFn = mockFetch({})
    render(<AiProvider flags={{ voice: false, assist: true }}><Field initial="" /></AiProvider>)
    fireEvent.click(screen.getByLabelText('Improve wording'))
    expect(fetchFn).not.toHaveBeenCalled()
    expect(screen.getByText('Type or dictate something first.')).toBeInTheDocument()
  })

  it('buttons never submit the surrounding form', () => {
    render(<AiProvider flags={{ voice: true, assist: true }}><Field /></AiProvider>)
    for (const b of screen.getAllByRole('button')) expect(b).toHaveAttribute('type', 'button')
  })
})
