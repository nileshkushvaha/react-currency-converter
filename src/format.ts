const names = new Intl.DisplayNames('en', { type: 'currency' })
export const nameOf = (code: string) => names.of(code) ?? code

/** The right number of decimals for the currency, and more when the amount would otherwise show as zero. */
export function money(value: number, code: string) {
  const standard = new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' })
  const smallest = 10 ** -(standard.resolvedOptions().maximumFractionDigits ?? 2)
  if (value === 0 || value >= smallest) return standard.format(value)
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: code,
    currencyDisplay: 'narrowSymbol',
    maximumSignificantDigits: 3,
  }).format(value)
}

export const rate = (value: number) => new Intl.NumberFormat('en', { maximumSignificantDigits: 6 }).format(value)

export const day = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
