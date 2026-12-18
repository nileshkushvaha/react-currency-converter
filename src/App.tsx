import { useCallback, useEffect, useId, useState } from 'react'
import { day, money, nameOf, rate } from './format'
import { CODES, fetchRates, parseAmount, rateBetween, savedRates } from './rates'
import Rosette from './Rosette'

const POPULAR = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'AUD', 'JPY']

export default function App() {
  const [rates, setRates] = useState(savedRates)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [amountText, setAmountText] = useState('100')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('INR')
  const amountId = useId()

  const load = useCallback(() => {
    fetchRates().then(
      (fresh) => {
        setRates(fresh)
        setStatus('ready')
      },
      () => setStatus('failed')
    )
  }, [])
  useEffect(load, [load])

  function retry() {
    setStatus('loading')
    load()
  }

  const amount = parseAmount(amountText)
  const codes = rates ? CODES.filter((code) => code.toLowerCase() in rates.usd) : CODES
  const convert = (code: string) =>
    rates && amount !== undefined ? money(amount * rateBetween(rates, from, code), code) : '–'

  // Choosing the currency that is already on the other side swaps the two.
  function choose(side: 'from' | 'to', code: string) {
    const other = side === 'from' ? to : from
    if (code === other) return swap()
    if (side === 'from') setFrom(code)
    else setTo(code)
  }

  function swap() {
    setFrom(to)
    setTo(from)
  }

  return (
    <main>
      <h1>Currency converter</h1>

      <section className="note" aria-label="Convert">
        <Rosette />
        <div className="side">
          <CurrencySelect label="From" value={from} codes={codes} onChange={(code) => choose('from', code)} />
          <label className="hidden" htmlFor={amountId}>Amount</label>
          <input
            id={amountId}
            className="figure"
            inputMode="decimal"
            autoComplete="off"
            maxLength={15}
            value={amountText}
            onChange={(event) => setAmountText(event.target.value)}
            aria-invalid={amount === undefined}
            aria-describedby={`${amountId}-help`}
          />
          <p id={`${amountId}-help`} className="help">
            {amount === undefined && 'Enter a number, for example 1,500.50'}
          </p>
        </div>

        <button className="swap" onClick={swap} aria-label={`Swap ${from} and ${to}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9h15l-5-5M20 15H5l5 5" />
          </svg>
        </button>

        <div className="side">
          <CurrencySelect label="To" value={to} codes={codes} onChange={(code) => choose('to', code)} />
          <output className="figure" htmlFor={amountId}>{convert(to)}</output>
        </div>
      </section>

      <div className="status" role="status">
        {rates && (
          <p>
            1 {from} = {rate(rateBetween(rates, from, to))} {to}. Rates from {day(rates.date)}.
          </p>
        )}
        {!rates && status === 'loading' && <p>Getting today’s rates…</p>}
        {status === 'failed' && (
          <p className="problem">
            {rates
              ? 'Could not get newer rates, so these are the last saved ones.'
              : 'Could not get the rates. Check your connection.'}{' '}
            <button className="text" onClick={retry}>Try again</button>
          </p>
        )}
      </div>

      {rates && amount !== undefined && (
        <section>
          <h2>{money(amount, from)} elsewhere</h2>
          <ul>
            {POPULAR.filter((code) => code !== from && code !== to && codes.includes(code)).map((code) => (
              <li key={code}>
                <button onClick={() => setTo(code)}>
                  <span>{nameOf(code)}</span>
                  <strong>{convert(code)}</strong>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer>
        Daily reference rates, without any bank or card fee. Check with your bank before you send money.
      </footer>
    </main>
  )
}

type SelectProps = { label: string; value: string; codes: string[]; onChange: (code: string) => void }

function CurrencySelect({ label, value, codes, onChange }: SelectProps) {
  return (
    <label className="currency">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {codes.map((code) => (
          <option key={code} value={code}>{code} – {nameOf(code)}</option>
        ))}
      </select>
    </label>
  )
}
