// Daily rates from https://github.com/fawazahmed0/exchange-api (free, no key).
// The second address is the project's own fallback for when the first one is down.
const SOURCES = [
  'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
  'https://latest.currency-api.pages.dev/v1/currencies/usd.json',
]
const STORAGE_KEY = 'usd-rates'

// The service also lists cryptocurrencies and currencies that no longer exist. These are in daily use.
export const CODES = (
  'AED ARS AUD BDT BRL CAD CHF CNY CZK DKK EGP EUR GBP HKD HUF IDR ILS INR ' +
  'JPY KES KRW LKR MXN MYR NGN NOK NPR NZD PHP PKR PLN SAR SEK SGD THB TRY USD VND ZAR'
).split(' ')

/** How much of each currency one US dollar buys, and the day these rates are from. */
export type Rates = { date: string; usd: Record<string, number> }

/** Checks data from outside (the service or the browser's storage) and keeps only what is usable. */
export function parseRates(data: unknown): Rates {
  const { date, usd } = (data ?? {}) as { date?: unknown; usd?: Record<string, unknown> }
  if (typeof date !== 'string' || Number.isNaN(Date.parse(date)) || typeof usd !== 'object' || !usd) {
    throw new Error('Unexpected rates format')
  }
  const valid = CODES.flatMap((code) => {
    const rate = usd[code.toLowerCase()]
    return typeof rate === 'number' && Number.isFinite(rate) && rate > 0 ? [[code.toLowerCase(), rate]] : []
  })
  if (valid.length < 2) throw new Error('No usable rates')
  return { date, usd: Object.fromEntries(valid) }
}

export async function fetchRates(): Promise<Rates> {
  let lastError: unknown
  for (const source of SOURCES) {
    try {
      const response = await fetch(source, { signal: AbortSignal.timeout(8000) })
      if (!response.ok) throw new Error(`Rates answered ${response.status}`)
      const rates = parseRates(await response.json())
      saveRates(rates)
      return rates
    } catch (error) {
      lastError = error
    }
  }
  throw lastError
}

export function savedRates(): Rates | undefined {
  try {
    return parseRates(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'))
  } catch {
    return undefined
  }
}

function saveRates(rates: Rates) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rates))
  } catch {
    // Storage is full or blocked. The converter works without it.
  }
}

/** Every pair goes through the dollar, so one download covers all of them. */
export const rateBetween = ({ usd }: Rates, from: string, to: string) =>
  usd[to.toLowerCase()] / usd[from.toLowerCase()]

/** Reads "1500", "1,500.50" or "1,00,000". Anything unclear, such as "1,5", is not a number. */
export function parseAmount(text: string): number | undefined {
  const clean = text.trim()
  if (!/^(\d+|\d{1,3}(,\d{2,3})*,\d{3})?(\.\d*)?$/.test(clean) || !/\d/.test(clean)) return undefined
  return Number(clean.replaceAll(',', ''))
}
