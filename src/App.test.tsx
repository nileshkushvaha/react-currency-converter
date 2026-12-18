import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

const good = { date: '2026-12-17', usd: { usd: 1, inr: 90, eur: 0.9 } }
const online = () => vi.stubGlobal('fetch', vi.fn(async () => Response.json(good)))
const offline = () => vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))
const result = () => screen.getAllByRole('status').find((element) => element.tagName === 'OUTPUT')!.textContent
const type = (value: string) => fireEvent.change(screen.getByLabelText('Amount'), { target: { value } })

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

it('converts, swaps, and never keeps an old result', async () => {
  online()
  render(<App />)
  await screen.findByText(/Rates from 17 December 2026/)
  expect(result()).toBe('₹9,000.00')

  type('0')
  expect(result()).toBe('₹0.00')
  type('abc')
  expect(result()).toBe('–')
  screen.getByText(/Enter a number/)

  type('90')
  fireEvent.click(screen.getByRole('button', { name: 'Swap USD and INR' }))
  expect(result()).toBe('$1.00')
})

it('swaps when both sides would be the same currency', async () => {
  online()
  render(<App />)
  await screen.findByText(/Rates from/)
  fireEvent.change(screen.getByLabelText('From'), { target: { value: 'INR' } })
  expect(screen.getByLabelText<HTMLSelectElement>('To').value).toBe('USD')
})

it('uses the last saved rates when the service is down, and says so', async () => {
  localStorage.setItem('usd-rates', JSON.stringify(good))
  offline()
  render(<App />)
  await screen.findByText(/last saved ones/)
  expect(result()).toBe('₹9,000.00')
  screen.getByText(/Rates from 17 December 2026/)
})

it('shows no made-up result without rates, and recovers on "Try again"', async () => {
  offline()
  render(<App />)
  await screen.findByText(/Could not get the rates/)
  expect(result()).toBe('–')
  online()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  await screen.findByText(/Rates from/)
  expect(result()).toBe('₹9,000.00')
})
