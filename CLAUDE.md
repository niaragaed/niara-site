# CLAUDE.md — niara-site

Standing instructions for Claude Code in this repository.
Read this file before writing any code.

---

## ⚠️ Next.js 16 (keep this)

This project uses **Next.js 16**, which has breaking changes compared to earlier
versions. Before writing new code, check the docs for the installed version in
`node_modules/next/dist/docs/`.

Things that have already bitten us:
- `params`, `searchParams`, `cookies` and `headers` are **async**: always `await` them.
- `next/image` defaults changed.
- React 19 runs effects twice in dev (StrictMode), so every `useEffect` with a
  canvas, WebGL, chart or listener needs a correct cleanup.

---

## The project

**Niara**: a peer-to-peer exchange for tokenized securities with **self-custody**
and **curated listing**. Reference spec:
`niara-exchange-solana/EXCHANGE-MULTICHAIN-DESIGN.md`.

- **Direct issuance, approved by Niara.** The issuer creates its own asset token
  (equity, fixed income or credit) from **its self-custody wallet**; the token
  *is* the instrument (native issuance). There is no 1:1 backing and no
  custodian: Niara never holds anyone's assets. An asset only becomes tradable
  after Niara approves its listing, so Niara controls eligibility, never custody.
- **Two trading modes, fixed on-chain by asset class:** `Equity` → order book
  (the owner approves the exact order amount as an SPL delegate / ERC-20
  allowance; tokens stay in the wallet); `FixedIncome`, `Credit` and
  `Currency` → P2P with a per-deal escrow.
- **Off-chain matching, atomic on-chain settlement.** Orders are wallet-signed
  intents, matched by the order engine (centralized by design) and settled
  on-chain by the settlement operator. **Do not describe it as a "decentralized
  exchange" or "fully on-chain".** Until the contract verifies intents
  on-chain, the operator is a documented trust assumption: never say "trustless".

Revenue: two fees, both in **USDT**. There is no custody fee.
- **Trading fee:** 0.1%–0.5% of each trade, paid by whoever receives USDT (the
  seller, in the order book). On-chain only the cap is enforced: **0.5%**
  (`MAX_FEE_BPS = 50`); the 0.1% floor is pricing policy.
- **Listing fee:** 0.1%–1% of the issuer's valuation, once per listing
  (on-chain cap 1%).

Differentiator: **issuer cashback** = **20% of the trading fee**
(`cashback_bps = 2000`), credited in USDT to the issuer of the traded asset
through the contract. The listing fee earns no cashback; `Currency` never does.

**Current stage: smart contracts live on testnets (Solana devnet; Base Sepolia,
Robinhood Chain testnet and Tempo testnet; HyperEVM not deployed yet) + an
off-chain order engine (`niara-exchange-engine`: order API, matching and
settlement worker; Supabase `niara-exchange-dev`).** `/trade` runs the real
flow on testnet; the rest of the site is still institutional/prototype with
illustrative data. Everything is testnet: test tokens, no real value, no
regulatory authorization. Every screen that touches a wallet says so.

---

## 🔴 Main rule: nothing simulated may look real

This is the project's most important rule. It is a financial product; an
interface that looks like it operates but doesn't harms the user and creates
regulatory risk.

- All mock data gets a comment: `// illustrative data: replace with [real source]`.
- Every screen with simulated data shows a visible demo notice.
- **Never** label anything as "live", "real time" or "market quote".
- Actions that don't exist (executing an order, converting, sending a form,
  connecting a wallet) stay disabled or are explicitly labeled as a simulation.
  Never fake a successful transaction.
- Don't make up audits, partnerships, regulatory licenses, user counts,
  contract addresses or financial institutions' logos.
- `test/copy/honesty.test.ts` fails if any text in `src/` claims 1:1 backing, custody other
  than self-custody, or decentralization.
- Don't show third-party logos (Goldman Sachs, asset managers, etc.); they
  would suggest partnerships that don't exist. One exception: TradingView's own logo and
  attribution line in its Ticker Tape widget on `/`. Their terms require them, so they stay
  exactly as delivered: never restyled, and never hidden while its data shows. The logos of
  exchanges stay off (`hide-logo`).

### Real testnet flow (`/trade`)

- Every page that touches a wallet shows the connected network and the permanent
  **"TESTNET — no real value"** banner (`src/components/web3/TestnetBanner.tsx`).
- Market data comes only from the engine (`/v1/markets`, `/v1/trades`, `/v1/orders`,
  `/v1/matches`) and Supabase (`order_book`). Candles are built only from settled trades.
  Where no real history exists, show an **empty state**, never invented data.
- Order and cancel intents match the engine's `src/intents` **byte for byte**
  (`src/lib/exchange/intents`, with tests). Never change the format without
  changing the engine too.
- Approve only the **exact** delegate/allowance needed, never "infinite": the sum of the
  wallet's open orders on that token **plus** the new order, because a new approval
  replaces the previous amount (`src/lib/exchange/approvals.ts`, with tests).
- Never say an order executed before the engine answers; a settlement is only
  "settled" with the transaction hash and an explorer link.
- Operator keys and any secret **never** go in `NEXT_PUBLIC_*`. The Supabase
  anon key is public by design (RLS).

## 🔴 Sensitive data (LGPD)

- **Never** persist CPF, date of birth or address in `localStorage`. That data
  lives only in React state.
- Allowed to persist: currency preference, interface language (the `niara_ui_lang` cookie), theme, investor profile result
  (category), and the totals of this browser's iceberg orders (order id → quantity,
  order data only: `src/lib/exchange/iceberg.ts`; the engine's public reads hide them).
- Never commit `.env`, API keys or private keys. The repository is **public**.

---

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind **v4**
- Tailwind v4 is **CSS-first**: there is no `tailwind.config.js`; tokens live in
  `@theme` inside `src/app/globals.css`
- `next/font/google` (not a CDN) for fonts
- Libraries: `lightweight-charts` (candlesticks),
  `recharts` (donut/bars), `lucide-react` (icons), `flag-icons` (flags),
  `wagmi` + `viem` (EVM wallets), `@solana/web3.js` + Wallet Standard (Solana
  wallets), `@tanstack/react-query`, `vitest` (tests)
- State: React (`useState`, Context). No external state libraries.

---

## Design system

Use **only** `@theme` tokens. Never hardcoded colors.
If something needs a hex value (Recharts, lightweight-charts, the landing's WebGL),
read the CSS vars with `getComputedStyle`.

**Surfaces:** `bg-base` #05070E · `bg-surface` #0A0E1A · `bg-elevated` #111728 · `border` #1C2438
**Text:** `text-primary` #F4F6FB · `text-secondary` #A6B0C3 · `text-muted` #838EA1 (WCAG AA on every surface; never with an opacity)
**Accent:** `accent-blue` #2E6BFF · `accent-violet` #7B3FE4 · `accent-cyan` #38BDF8
**Primary gradient:** `bg-gradient-primary` (135deg, blue → violet)
**Semantic:** `positive` #16C784 (buy) · `negative` #F6465D (sell) · `warning` #F0B90B

**Typography:** Space Grotesk (`--font-display`, headings) · Inter (`--font-sans`,
body) · JetBrains Mono (`--font-mono`, numbers and prices, always with `tabular-nums`)

**Radius:** sm 6px · md 10px · lg 16px · full

Note: the text tokens generate classes like `text-text-primary`. That's
intentional; it avoids clashing with Tailwind's native utilities.

Living visual reference: `/styleguide`.

Aesthetic: dark, spacey, dense (density reference: terminals like Hyperliquid).
We adapt the **structure** of external references, never their look or copy.

---

## Language

- **English is the standard for everything in this repo:** identifiers,
  comments, docs, commit messages and PR descriptions. This applies to all
  Niara repositories.
- The interface is in **English and Portuguese**. English is the default and always what a first visit
  gets: never read `Accept-Language` or `navigator.language`. The EN / PT switch writes the cookie
  `niara_ui_lang` (`src/lib/i18n/languages.ts`, the only list of languages); anything but a known
  language in it counts as English. The name `niara_lang` belongs to Niara Wallet: never use it here.
- The server renders the chosen language, with the right `<html lang>`. Copy comes from
  `useDict()` in client components and `await getDict()` in server ones; never import `en` or `pt`
  in a component, never read copy at module level, and never keep a translated text in state (keep
  the key, or a `Message`), or it stays in the old language after a switch.
- All copy is in `src/lib/i18n/en.ts` and `pt.ts` (a typed dictionary by area: `nav`, `home`, `trade`,
  `exchange`, `assets`, `profile`, `docs`, `contact`, `pilot`, `common`, etc.); the landing's is in
  `landing.en.ts` and `landing.pt.ts`. A missing key does not compile. Change both languages together;
  don't hardcode interface strings in JSX.
- The Portuguese is Brazilian, and uses the terms of the glossary in `docs/language.md`: one term for
  one thing on every page. `test/i18n/dictionary.test.ts` checks it, and that no English is left. A new
  term goes into the glossary first.
- Numbers, money and dates follow the language, whatever the currency: EN `US$ 1,234.50 USDT`, PT
  `US$ 1.234,50 USDT` (`src/lib/i18n/format.ts`). Nowhere else call `toLocaleString`,
  `toFixed` or `Intl` for a text on screen: the server's and the browser's can differ, which breaks hydration.
- A typed amount never changes meaning with the language (`src/lib/i18n/amount.ts`). `1,000` and
  `1.000` are refused in both, because each is a thousand in one language and one in the other; so is
  the other language's form. Every field for an amount uses `useAmountText`, which rewrites the text
  when the language changes, and `parseAmount`.
- **What a wallet signs is never translated**: the order service rebuilds it byte by byte. Its meaning
  goes beside it, outside the signed text. Errors are kept as codes and written by the dictionary;
  a text that only exists in English (a service's detail) is announced as such in Portuguese.

## No AI attribution (hard rule)

Nothing in this repository credits an AI tool, anywhere:

- no `Co-Authored-By: Claude` or `Claude-Session:` trailers, and no "Generated with Claude Code"
  line, in commit messages;
- no AI tool as a commit author or committer: commits use the project identity
  (`git config user.name`/`user.email` = `Niara <niaragaed@gmail.com>`, set in every clone and
  environment before the first commit — some environments default to `Claude <noreply@anthropic.com>`);
- no "Generated with/by Claude Code" footer in pull request descriptions, comments, issues or files.

It's enforced in two layers: the versioned `.claude/settings.json` turns Claude Code's commit
and PR attribution off (`"attribution": {"commit": "", "pr": ""}`), and the `No AI attribution`
GitHub Actions check (`.github/workflows/no-ai-attribution.yml`) fails on any commit or pull
request description that carries it. Some hosted environments append a footer to PR
descriptions by themselves; if the check flags one, delete that line in the GitHub UI. The rule
applies to every Niara repository, including new ones: copy both files when creating a repo.

---

## Routes

| Route | What it is |
|---|---|
| `/` | Landing: hero over a 3D space scene, then Exchange (with the globe), SME, Wallet and Register, one per screen |
| `/futures` | Futures: planned, not available (no trading UI, no prices) |
| `/trade` | **Real testnet terminal**: engine listings and book, signed-intent order form, settlement status. `?asset=` preselects a listing; `?market=<slug>` (home ticker) says that market is not listed yet |
| `/exchange` | Currency exchange: converter + pairs table |
| `/assets` | Simulated portfolio (Recharts) + asset catalog |
| `/profile` | User profile (personal data, investor profile, wallet) |
| `/pilot` | Real wallet pilot on Sepolia (connect, read balances, sign a real USDT approve) |
| `/docs` | Institutional docs + FAQ |
| `/contact` | Contact form |
| `/styleguide` | Internal design system reference |

Nav (`src/components/nav-items.ts`, shared by Header and Footer):
Trade · Futures · Exchange · Assets · Profile · About (submenu: Docs & FAQs, Contact), plus
external links to the other Niara products (Register, SMEs) from `NEXT_PUBLIC_REGISTER_URL` /
`NEXT_PUBLIC_SMES_URL` (`src/lib/site-links.ts`)

"Cashback" was removed from the nav: it's a selling point for issuing companies
and will get its own issuer-facing page.

---

## Layout

```
src/
  app/                 routes (App Router)
  components/
    landing/           landing page; landing/scene/ is its WebGL (no React, no 3D library)
    trade/             terminal
    exchange/          currency exchange
    portfolio/         /assets
    profile/           profile
    about/             docs and contact
    web3/              wallets (wagmi, Solana Wallet Standard), testnet banner
    ui/                shared (e.g. Flag.tsx)
  lib/
    i18n/              languages and cookie, copy dictionaries (en.ts, pt.ts) and the landing's (landing.*.ts)
    landing/           ticker markets and feed slot, AI entries
    globe/             country dots (generated) and the country → level input
    web3/              wagmi config, ABIs, token list
    exchange/          /trade real flow: intents, engine API, Supabase reads, chains
    mocks, validators, nav-items, rates
  context/             CurrencyContext, InvestorProfileContext
```

---

## Conventions

- **Currency:** the internal source of truth is always **USDT** (a stablecoin:
  readable prices for tokenized assets, without ETH/BTC volatility). **BTC** is
  the site's second main currency. USD, BRL and EUR are available only as
  reference display currencies; ETH is still available only in the currency
  converter (`/exchange`) and is no longer an internal unit. Conversion happens
  only at display time, through `CurrencyContext` (`format()`/`convert()`).
  Fixed rates live in `src/lib/rates.ts`, marked as simulated references. Fixed
  decimals per currency: USDT with 2, BTC with 8 (satoshis); the signs follow the language.
  Our own home ticker has names and flags only. A number needs a licensed feed, a source and a
  timestamp (`MarketFeed` in `src/lib/landing/markets.ts`); never type one in.
- **TradingView's widget** (`NEXT_PUBLIC_TRADINGVIEW_TICKER=on`, `src/lib/landing/tradingview.ts`)
  is the only source of market values, on `/` only, and only on testnet: it must be **off before
  mainnet** unless TradingView agrees in writing. Never read, store, proxy or trade on its data.
  A CFD is named as a CFD ("US 500 CFD"), never as the index. Test a symbol in the real widget
  before adding it, and record it in `docs/market-data.md`.
- **Numbers:** JetBrains Mono + `tabular-nums`, right-aligned in tables.
- **Flags:** `src/components/ui/Flag.tsx` (flag-icons), ~16–18px in lists, ~20px
  when highlighted. Crypto has no country → a lucide icon of the same size, so
  alignment doesn't break.
- **Client components:** anything that uses a canvas, WebGL, chart, listener or
  `localStorage` needs `"use client"` and a cleanup in `useEffect`.
- **Hydration:** when rehydrating from `localStorage`, render the default on the
  server and adjust in an effect; never cause a mismatch.
- **Accessibility:** labels tied to inputs, `aria-label` on icon buttons,
  visible focus, decorative charts with `aria-hidden` (the data also appears in
  a table/legend).
- **Responsive**, always: test desktop and mobile.
- **Landing scene:** `src/components/landing/scene/` is plain WebGL2 in a chunk of its own,
  loaded only on `/`, after the text has painted. It draws only when something changed, so a
  new animation needs a reason to run and a way to stop; what moves by itself (ticker, globe)
  also stops with `MotionToggle`. Without WebGL the static sky
  (`StaticSky`, `HeroHorizon`) and a 2D globe take over; with reduced motion nothing moves.
  Never put text on the globe, and never let the scene delay or hide the text.
- **Globe lights:** the input is `{ country, level }[]` and stays **empty until KYC is live**:
  no example data, not even as a fallback. The contract, with its 20-account floor, is in
  `docs/globe-data.md`; the dots come from `scripts/generate-globe-dots.mjs`.
- **AI entries and vendor names:** neutral icons, no vendor logo without written permission,
  nothing that suggests a partnership (`src/lib/landing/ai-entries.ts`).
- **CSP:** `src/proxy.ts` sends a per-request nonce CSP (`src/lib/security/csp.ts`); other
  security headers live in `next.config.ts`. A new external host the browser calls must be
  added to `connect-src` there, or it is blocked. No inline `<script>`, no `eval`. TradingView's
  host is allowed on `/` only, so with the widget on, links into and out of `/` load a new document
  (`NewDocumentLinks`).
- **Nia-ORB** (Niara's agent): the art is in `design/` and is never redrawn or recolored; the code
  strings come from `scripts/generate-nia-orb.mjs`. The floating button (`NiaOrbButton`, in the root
  layout) opens only a valid `NEXT_PUBLIC_AI_WHATSAPP_URL` and says "coming soon" without one: never
  invent a number, never add user data to the link. It must not cover anything at the end of a
  page (`--orb-room` in `globals.css`).
- **Crashed root layout:** `src/app/global-error.tsx` replaces the whole document, so it is on its own
  on purpose: no provider, dictionary or `globals.css`. Its copy (EN and PT) and its token colors are
  written in the file, and `test/ui/global-error.test.ts` checks them. A page that crashes shows
  `error.tsx`, inside the layout.
- **Wallets:** one connect dialog (`src/components/web3/WalletDialog.tsx`). EVM detected only
  through EIP-6963, mobile EVM through WalletConnect (lazy, project id in env), Solana through Wallet
  Standard. Never read or write `window.ethereum`. "Get a wallet" links only to official vendor
  sites (`src/lib/web3/wallet-directory.ts`, guarded by a test). Wallet logos come from two
  sources only, never redrawn or approximated: the icon the detected wallet announces
  (EIP-6963 / Wallet Standard), or the vendor's own brand-kit file shipped unmodified under
  `public/wallets/`, with its source noted in `wallet-directory.ts` (`src/lib/web3/wallet-icon.ts`).

---

## Workflow

1. Before coding, read the files involved; don't assume.
2. Run `tsc --noEmit` and `eslint` at the end; fix whatever comes up. The full gate is
   `npm run gate`; it needs `NIARA_ENGINE_DIR` and accepts no skipped test. It ends with the
   browser checks (`npm run test:browsers`: Chromium, Firefox and WebKit, in both languages, over https), which need
   Playwright's browsers installed once: see the top of `scripts/check-browsers.mjs`.
3. Check that the routes return 200 on the dev server.
4. **Local commit at the end of each task**, message in English using
   `feat:` / `fix:` / `refactor:` / `chore:`.
5. Never `--force`, never rewrite history, never push unless asked.
   2026-11-22: commit messages rewritten to English once, with the founder's authorization; the no-rewrite rule applies again from now on.
6. If something breaks or is ambiguous: **stop and explain**, don't improvise.

Git identity for this repository: `Niara <niaragaed@gmail.com>` (local, not `--global`).

---

## Known open items

- The full language selector (more languages than EN and PT) comes later.
- `/profile`: done (personal data, investor profile/suitability and wallet). It
  won't get security or preferences sections.
- Landing: no market feed is licensed (the ticker's only numbers are TradingView's widget, which needs their written agreement before mainnet), no AI entry has a URL, and
  the globe has no data until KYC is live
- Page for issuing companies (cashback at the center of the pitch)
- Replace the remaining mocks (`/assets`, `/exchange`) with real data
- Issuer flow (create mint, listing, listing fee, issuance batches, cashback
  withdrawal) and P2P escrow in the UI
- Real profile and KYC
- Solidity contracts (`AssetToken`, exchange, cashback) live in
  `niaragaed/niara-contracts`
- `README.md` is still the create-next-app default
- Deploy on Vercel: prepared (`docs/deploy-vercel.md`, https://niaraglobal.com, testnet only); domain, env and DNS are set by hand
- 2 moderate vulnerabilities from the template (don't run `npm audit fix --force`)
