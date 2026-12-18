import { afterEach, describe, expect, it, vi } from 'vitest'
import { money } from './format'
import { fetchRates, parseAmount, parseRates, rateBetween, savedRates } from './rates'

const good = { date: '2026-12-17', usd: { usd: 1, inr: 90, eur: 0.9 } }

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

it.each([
  ['1500', 1500],
  ['1,500.50', 1500.5],
  ['1,00,000', 100000], // Indian grouping
  ['.5', 0.5],
  ['0', 0],
  ['1,5', undefined], // 1.5 or 15? Ask instead of guessing.
  ['-5', undefined],
  ['1e5', undefined],
  ['abc', undefined],
  ['.', undefined],
  ['', undefined],
])('reads the amount %j as %j', (text, expected) => {
  expect(parseAmount(text)).toBe(expected)
})

it('works out any pair through the dollar', () => {
  expect(rateBetween(parseRates(good), 'EUR', 'INR')).toBeCloseTo(100)
  expect(rateBetween(parseRates(good), 'INR', 'INR')).toBe(1)
})

it('drops rates that cannot be right', () => {
  const { usd } = parseRates({ ...good, usd: { ...good.usd, gbp: 0, jpy: '150', aud: null, bitcoin: 0.00001 } })
  expect(usd).toEqual(good.usd)
})

it.each([null, {}, { date: 'soon', usd: good.usd }, { date: '2026-12-17' }, { date: '2026-12-17', usd: {} }])(
  'refuses %j',
  (data) => expect(() => parseRates(data)).toThrow()
)

it('shows decimals that fit the currency, and never a false zero', () => {
  expect(money(1234.5, 'USD')).toBe('$1,234.50')
  expect(money(1234.5, 'JPY')).toBe('¥1,235')
  expect(money(0.000038, 'USD')).toBe('$0.000038')
  expect(money(0, 'USD')).toBe('$0.00')
})

describe('getting rates', () => {
  it('asks the second source when the first is down, and saves the answer', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response('', { status: 503 })).mockResolvedValueOnce(Response.json(good))
    vi.stubGlobal('fetch', fetch)
    expect(await fetchRates()).toEqual(good)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(savedRates()).toEqual(good)
  })

  it('ignores damaged saved data', () => {
    localStorage.setItem('usd-rates', '{"date":')
    expect(savedRates()).toBeUndefined()
  })
})
