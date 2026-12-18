# React currency converter

Convert between 39 currencies with daily rates. **It keeps working when the rate service does not, and it never shows a number it is not sure about.**

**[Try the live demo →](https://nileshkushvaha.github.io/react-currency-converter/)**

![React 19](https://img.shields.io/badge/React-19-12352b) ![TypeScript](https://img.shields.io/badge/TypeScript-6-12352b) [![25 tests](https://img.shields.io/github/actions/workflow/status/nileshkushvaha/react-currency-converter/tests.yml?branch=main&label=25%20tests)](https://github.com/nileshkushvaha/react-currency-converter/actions/workflows/tests.yml) [![MIT licence](https://img.shields.io/badge/licence-MIT-b3361f)](LICENSE)

<a href="https://nileshkushvaha.github.io/react-currency-converter/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dark.png">
  <img src="docs/light.png" alt="100 US dollars shown as Indian rupees on a banknote-style card, with the same amount in five other currencies below">
</picture>
</a>

- **Reliable:** a second source, then saved rates with their date
- **Instant:** one download covers every pair, so swapping needs no waiting
- **Honest:** broken rates are dropped, and an unclear amount gets a question instead of a guess
- **For everyone:** works on phones and by keyboard, labels every control for screen readers, and has light and dark mode
- **Light:** React is the only library it ships

## Run it

You need Node.js 22.12 or newer. No account or API key.

```bash
git clone https://github.com/nileshkushvaha/react-currency-converter.git
cd react-currency-converter
npm install
npm run dev
```

Open http://localhost:5173.

## When the rate service fails

```mermaid
flowchart TD
    A[Open the app] --> B{First source<br>answers in 8 s?}
    B -- Yes --> C[Check the data<br>and save it]
    B -- No --> D{Second source<br>answers?}
    D -- Yes --> C
    C --> E[Show result<br>and date]
    D -- No --> F{Saved rates<br>in the browser?}
    F -- Yes --> G[Show saved rates<br>and say so]
    F -- No --> H[Show no result<br>and offer a retry]
```

Data from outside is never trusted. Rates that are missing, zero or not numbers are dropped before they reach the screen. Broken data counts as no answer, so the next source is asked.

The code for all of this is in [`src/rates.ts`](src/rates.ts).

## Small things that are easy to get wrong

- **One download covers every pair.** Rates are stored against the US dollar, so changing or swapping currencies is instant and needs no new request.
- **No old results.** The result is calculated from what is on screen, never stored, so it cannot fall behind the amount.
- **Amounts people really type.** `1,500.50` and `1,00,000` both work. `1,5` could mean two things, so the app asks.
- **Decimals that fit the currency.** Yen have none. One Vietnamese dong is `$0.0000382`, not `$0.00`.

## Where things are

```text
src/rates.ts     Getting, checking and saving rates, and the maths
src/format.ts    Money, rates and dates as text
src/App.tsx      The screen
src/Rosette.tsx  The banknote pattern, drawn from one formula
```

## Tests

```bash
npm test
npm run lint
```

The tests never call the rate service, so they also pass offline.

## Good to know

Rates come from the free [exchange-api](https://github.com/fawazahmed0/exchange-api) project. They are daily reference rates, without bank or card fees. For prices, invoices or payments, use a paid rate provider and do the conversion on your server.

---

Built by [Nilesh Kushvaha](https://nileshkushvaha.com), founder of [Cloudsoft Zone](https://www.cloudsoftzone.com).

**Need an outside service connected to your app?** [Tell me about it](https://nileshkushvaha.com/#contact).
