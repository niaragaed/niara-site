# Pyth prices for the home ticker: discovery, December 27, 2026

**Status: stopped before any code.** The ticker still shows names and flags only. Two things
blocked it:

1. **Terms.** Pyth's subscription terms do not allow showing prices read from its on-chain
   accounts to third parties, except for a business customer with a plan (see "Terms").
2. **Data.** Of the 20 markets in `src/lib/landing/markets.ts`, only USDC and USDT have a feed
   that Pyth keeps updated on Solana mainnet. No index has an account at all.

No price is written in this file, on purpose: the repository is public.

## What was checked

The feeds are the ones in Pyth's documentation: [push feeds][push], [contract addresses][addresses]
and the [symbols API][symbols]. Each account address was derived from the feed id (shard 0)
for both programs Pyth documents, and read twice from Solana mainnet, 65 seconds apart, on
2026-12-27 at 13:29 and 13:30 UTC.

| Program | Owner of the price accounts | Derives their addresses |
|---|---|---|
| Pyth Core | `rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ` | `pythWSnswVUd12oZpeFP8e9CVaEqJg25g1Vtc2biRsT` |
| Pyth Core Compatible | `rec2HHDDnjLfj4kE7VyEtFA1HPGQLK33259532cRyHp` | `pyt2F414BA6dPttK6RddPZUdHfapoBN24GL5wbrPCou` |

## Feeds with an account

Every account below had the expected owner and feed id, full verification and exponent -8.
"Pushed by Pyth" is the documented schedule: an update every 60 seconds, or on a 0.5% move.

| Market | Program | Account | Pushed by Pyth | Last update (UTC) | Updated between reads | Technically usable |
|---|---|---|---|---|---|---|
| USDC | Core | `Dpw1EAVrSB1ibxiDQyTAW6Zip3J4Btk2x4SgApQCeFbX` | yes | 13:29:44 | yes | yes |
| USDC | Compatible | `6HAuqASbHEh4w4REJEUUUCginTLfj1kwCh215ZLtMkrT` | yes | 13:30:12 | yes | yes |
| USDT | Core | `HT2PLQBcG5EiCcNSaMHAjSgd9F98ecpATbk4Sk5oYuM` | yes | 13:30:05 | yes | yes |
| USDT | Compatible | `3XBYLaF9wisQLaCxTgchH6xeNJGchwDauGpot1GcRMZV` | yes | 13:30:00 | yes | yes |
| BTC | Core | `4cSM2e6rvbGQUFiJbqytoVMi5GgghSMr8LwVrT9VPSPo` | no, [stopped in November 2026][btc] | 13:24:23 | no | no: almost 6 minutes old |
| BTC | Compatible | `APgzQGGdv2qCgBkX6aHVkrGePtBVDDg68GiqaM7rmtf5` | no | 13:30:12 | yes | no: someone else updates it and can stop at any time |

Feed ids:

- USDC `eaa020c61cc479712813461ce153894a96a6c00b21ed0cfc2798d1f9a9e9c94a`
- USDT `2b89b9dc8fdf9f34709a5b106b472f0f39bb6ca9ce04b0fd7f2e971688e2e53b`
- BTC `e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43`

## Feeds without an account

Pyth publishes these symbols, but neither program has an account for them on Solana mainnet, so
there is nothing to read on-chain.

| Market | Pyth symbol | Feed id |
|---|---|---|
| S&P 500 | `Equity.Index.US500/USD` | `e266cf0bf9a358bb19c4269f59b3d2e6258ecda5b0707e758f00c087f4baa3e9` |
| NASDAQ | `Equity.Index.US100/USD` | `09a53e8f54215c0ad456ffbef1ed893f824eb65e15168b64151e52e53389be00` |
| DOW JONES | `Equity.Index.US30/USD` | `ffdb40ac3e5b24f32dd77736181bd43eed5fd0b5b019ba90f14901fcda0007d8` |
| NIKKEI 225 | `Equity.Index.JP225/JPY` | `a497c579ec3819d353229549cbe0468bebbb6718f4df1c5b26fad05e8cf882c7` |
| KOSPI | `Equity.Index.KR200/KRW` | `ae7d472396d728d458cb0e67111653a3bd045b597fabe24165509aa73c3f321c` |

These are Pyth's own prices, not the official indices, and KR200 is not the KOSPI. The other 12
markets of the ticker (Russell 2000, VIX, Euro Stoxx 50, DAX, FTSE 100, CAC 40, SSE, Hang Seng,
Nifty 50, Ibovespa, ASX 200 and TSX) have no Pyth index symbol.

## Terms

From the [Subscription Terms][terms] of Douro Labs, which runs pyth.com (updated December 1, 2026):

- **Section 1.4(q)** says users, customers or not, may not "redistribute, relay, or otherwise
  make available to any third party any Data obtained from any On-Chain Environment (including
  from any Pyth Contract), except as expressly permitted in Section 2.1".
- **Section 2.1(b)** permits display on a website to a **business customer**, during its
  subscription, and never as a data feed.
- **Section 2.5** requires the Pyth logo next to any price shown. This site shows no third-party
  logos (`CLAUDE.md`), so that needs a decision too.
- **Section 2.7** recognizes that data also reaches blockchains independently of the service, and
  is then outside Douro Labs' control.

The [pricing page][pricing] agrees: "Showing data to your users or running it in a product needs a
Business plan." On this date, display rights started at 500 USD a month for crypto and at 2,500 USD a
month for equities. What the terms call a "Pyth Index Product" needs a separate signed order form.

Whether these terms bind a site that only reads a public blockchain is a legal question, and this
file does not answer it. Pyth's own disclaimers for [price feeds][d1] and [sponsored feeds][d2] set
no limit on display.

## Before this can continue

1. Written permission from Pyth or Douro Labs to show on-chain prices on niaraglobal.com, or a
   Business plan.
2. A decision on whether USDC and USDT alone are worth it: both stay close to 1 USD.
3. A new run of this check. Pyth changes the list of pushed feeds often.

[push]: https://docs.pyth.network/pro/sponsored-feeds#solana
[addresses]: https://docs.pyth.network/pro/contract-addresses#solana
[symbols]: https://docs.pyth.network/pro/price-feed-ids
[btc]: https://dev-forum.pyth.network/t/863
[terms]: https://www.dourolabs.xyz/Subscription-Terms.pdf
[pricing]: https://app.pyth.com/products?audience=business
[d1]: https://www.pyth.network/legal/disclaimer-for-pyth-network-price-feeds
[d2]: https://www.pyth.network/legal/disclaimer-for-pyth-network-sponsored-feeds
