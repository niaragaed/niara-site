# Market values on the home ticker: TradingView's Ticker Tape widget

The ticker on `/` can show market values. They come from TradingView's official
[Ticker Tape][tape] Web Component, drawn in the visitor's browser by TradingView's own code.
Niara never reads, stores or proxies them, and no value is written in this file: the repository
is public.

## The switch

`NEXT_PUBLIC_TRADINGVIEW_TICKER=on` turns it on. It is read at build time, so changing it needs a
new deploy. Any other value, or none, keeps the ticker with names only and takes TradingView out
of the page and out of the CSP.

**It must be off before mainnet, unless TradingView agrees in writing.** Their
[terms][terms] (section 3) do not permit commercial use of their services except under a separate
agreement, and forbid using their data as a price reference, for order verification or for
anything else that is not display. While it is on:

- the values are for reading only. Nothing in the order form, the order engine or the contracts
  may use them;
- TradingView's logo and attribution line stay exactly as they come (section 4 of the terms);
- the page says "Market data by TradingView. Not Niara prices." and that names such as SPX500
  are CFDs;
- the words "live" and "real time" are not used. Most indices are delayed or end-of-day.

If the widget is blocked, fails to load or gets no data within 15 seconds, the names stay.
The space is the same in every case, so nothing moves.

## The widget's language

TradingView's script comes in one language, set by the code in its address. English is `w/en/`
and Portuguese is `w/br/` (`tapeScript` in `src/lib/landing/tradingview.ts`). On January 2, 2027,
the real widget was opened on the built site in both: in Portuguese its label, its decimal comma
and its "mil" for thousands are Portuguese, and the symbols are the same. A document runs the
script once, so changing the language on `/` loads the page again.

## Discovery, December 27, 2026

Every symbol was opened in the real widget, in a normal Chrome window, and judged by eye.
"Delay" is the letter the widget itself puts beside the symbol (D = delayed, E = end of day),
which agrees with TradingView's [list of markets][markets]. That list calls forex, CFDs and crypto
real-time; this was not measured. December 27 was a Sunday, so only BTC was seen changing.

On Tuesday, December 29, 2026, with the US market open, twelve symbols were opened in the widget
and looked at twice, 60 seconds apart (19:07:32 and 19:08:32 UTC). Ten showed another value or
change: `FOREXCOM:SPXUSD`, `FOREXCOM:NSXUSD`, `FOREXCOM:US2000`, `BMFBOVESPA:IBOV`, `TSX:TSX`,
`TVC:GOLD`, `TVC:USOIL`, `BITSTAMP:BTCUSD`, `FOREXCOM:EU50` and `OANDA:NATGASUSD`. Two showed the
same: `FOREXCOM:DJI` and `OANDA:CORNUSD`.

It was repeated on Wednesday, December 30, 2026, on the built site, on `/`, with the US market open:
two readings 60 seconds apart (20:03:37 and 20:04:37 UTC), and every symbol watched for 240 seconds.

- `FOREXCOM:DJI` works. It was updated 91 times in those 240 seconds. Two readings a minute apart
  can be equal by chance, which is the likely reason for the 29th.
- `TVC:USOIL` was equal this time, by chance too: 41 updates in the same 240 seconds.
- `OANDA:CORNUSD` had no update: its market was closed. [OANDA's hours][oanda] for corn have a break
  every day from 13:19 to 19:01 in Chicago (19:19 to 01:01 UTC in winter). After it reopened (01:09:16
  and 01:10:17 UTC on the 31st) it changed. It works, but it is slow: 15 updates in 240 seconds, and
  half of the readings a minute apart were equal. On the 29th its market was open, so that is the
  likely reason.

A symbol that fails says "This symbol is only available on TradingView": the exchange does not
allow it in widgets.

### On the page

| Market | Symbol | Shown by the widget as | What it is | Delay |
|---|---|---|---|---|
| S&P 500 | `FOREXCOM:SPXUSD` | SPX500 | broker CFD | not marked |
| Nasdaq 100 | `FOREXCOM:NSXUSD` | NAS100 | broker CFD | not marked |
| Dow | `FOREXCOM:DJI` | US30 | broker CFD | not marked |
| Russell 2000 | `FOREXCOM:US2000` | US2000 | broker CFD | not marked |
| TSX | `TSX:TSX` | TSX | official index | D |
| Ibovespa | `BMFBOVESPA:IBOV` | IBOV | official index | D |
| IPSA | `BCS:MXIPSAGC` | MXIPSAGC | official index, see note 1 | D |
| Euro Stoxx 50 | `FOREXCOM:EU50` | EU50 | broker CFD | not marked |
| FTSE 100 | `FOREXCOM:UKXGBP` | UK100 | broker CFD | not marked |
| DAX | `XETR:DAX` | DAX | official index | E |
| CAC 40 | `EURONEXT:PX1` | PX1 | official index | D |
| IBEX 35 | `BME:IBC` | IBC | official index | D |
| SMI | `SIX:SMI` | SMI | official index | E |
| ATX | `VIE:ATX` | ATX | official index | E |
| OMX Stockholm 30 | `OMXSTO:OMXS30` | OMXS30 | official index | D |
| OMX Copenhagen 25 | `OMXCOP:OMXC25` | OMXC25 | official index | D |
| OMX Helsinki 25 | `OMXHEX:OMXH25` | OMXH25 | official index | D |
| WIG20 | `GPW:WIG20` | WIG20 | official index | E |
| PX (Prague) | `PSECZ:PX` | PX | official index | E |
| BUX (Budapest) | `BET:BUX` | BUX | official index | D |
| BET (Bucharest) | `BVB:BET` | BET | official index | D |
| ATHEX Composite | `ATHEX:GD` | GD | official index | D |
| Nikkei 225 | `FOREXCOM:JPXJPY` | JP225 | broker CFD, see note 2 | not marked |
| SSE Composite | `SSE:000001` | 000001 | official index | E |
| Hang Seng | `HSI:HSI` | HSI | official index | E |
| Sensex | `BSE:SENSEX` | SENSEX | official index | E |
| ASX 200 | `FOREXCOM:AUXAUD` | AUS200 | broker CFD | not marked |
| IDX Composite | `IDX:COMPOSITE` | COMPOSITE | official index | E |
| TA-35 | `TASE:TA35` | TA35 | official index | D |
| EGX 30 | `EGX:EGX30` | EGX30 | official index | D |
| MASI | `CSEMA:MASI` | MASI | official index | D |
| Gold | `TVC:GOLD` | GOLD | TradingView CFD | not marked |
| Silver | `TVC:SILVER` | SILVER | TradingView CFD | not marked |
| Platinum | `TVC:PLATINUM` | PLATINUM | TradingView CFD | not marked |
| Palladium | `TVC:PALLADIUM` | PALLADIUM | TradingView CFD | not marked |
| Copper | `OANDA:XCUUSD` | XCUUSD | broker CFD | not marked |
| Aluminium | `PEPPERSTONE:ALUMINIUM` | ALUMINIUM | broker CFD | not marked |
| WTI | `TVC:USOIL` | USOIL | TradingView CFD | not marked |
| Brent | `TVC:UKOIL` | UKOIL | TradingView CFD | not marked |
| Natural gas | `OANDA:NATGASUSD` | NATGASUSD | broker CFD | not marked |
| Corn | `OANDA:CORNUSD` | CORNUSD | broker CFD | not marked |
| Soybean | `OANDA:SOYBNUSD` | SOYBNUSD | broker CFD | not marked |
| Wheat | `OANDA:WHEATUSD` | WHEATUSD | broker CFD | not marked |
| Live cattle | `PEPPERSTONE:CATTLE` | CATTLE | broker CFD | not marked |
| Coffee | `CAPITALCOM:COFFEEARABICA` | COFFEE | broker CFD | not marked |
| BTC | `BITSTAMP:BTCUSD` | BTCUSD | spot price of one exchange | not marked |
| USDC | `BITSTAMP:USDCUSD` | USDCUSD | spot price of one exchange | not marked |
| USDT | `BITSTAMP:USDTUSD` | USDTUSD | spot price of one exchange | not marked |

1. MSCI has run the IPSA since September 1, 2026, as the [MSCI IPSA][ipsa]. TradingView names this
   symbol "MSCI IPSA Index (with dividends)". The old `BCS:SP_IPSA` now leads to it.
2. `INDEX:NKY` also works, but TradingView calls it "Japan 225 Index", does not say who publishes
   it and does not list its source among the markets for widgets. The CFD is clearer.

TradingView's own page for `FOREXCOM:SPXUSD` is titled "S&P 500 Index". It is still FOREX.com's
CFD, and Niara calls it "US 500 CFD". The widget has no setting to change the names it shows, so
the text beside it says which kind they are, and `/trade` uses our name.

The commodity symbols were chosen for their unit. Several brokers quote grains, copper, cattle
and coffee in cents, which the widget labels "USD"; the ones above are in dollars.

### Not on the page

| Market | Symbols tried | Result |
|---|---|---|
| Merval | `BYMA:IMV`, `BCBA:IMV` | only on TradingView |
| | `BCBA:M`, `BCBA:MERVAL`, `BYMA:MERVAL` | do not exist |
| ADX | `ADX:FADGI`, `ADX:FADX15` | only on TradingView |
| | `ADX:GENERAL` | does not exist |

**Decided on December 30, 2026: VIX, KOSPI, Merval, Nifty 50 and ADX have no value on the site.** No
official symbol with a clear publisher works for any of them. VIX, KOSPI and Nifty 50 stay in the
strip of names, without a number. Merval and ADX were never in it. A broker's version is never added
under the index's name. What was tried, on December 29, 2026:

| Market | Official, only on TradingView | Works, but not used, and why |
|---|---|---|
| VIX | `TVC:VIX`, `CBOE:VIX` | `CAPITALCOM:VIX` and `PEPPERSTONE:VIX`: broker symbols whose values differ |
| Nifty 50 | `NSE:NIFTY`, `NSEIX:NIFTY1!` | none found |
| KOSPI | `KRX:KOSPI`, `KRX:KOSPI200`, `TVC:KOSPI` | `INDEX:KSIC`: TradingView calls it the KOSPI without saying who publishes it (see note 2) |
| Merval | `BYMA:IMV`, `BCBA:IMV`, `SP:IMV` | `INDEX:IAR`: "S&P MERVAL ARGENTINA INDEX", which may be another index than the S&P Merval |
| ADX | `ADX:FADGI`, `ADX:FADX15`, `FTSE:FADGI` | none found |

To open this again, one of the symbols in the second column must start working in the widget, or its
publisher must confirm another one.

These do not exist: `NSE:NIFTY50`, `OANDA:NIFTY`, `PEPPERSTONE:NIFTY`, `CAPITALCOM:NIFTY50`,
`CAPITALCOM:INDIA50`, `FTSE:KOSPI`, `BCBA:IAR`, `BYMA:IAR`, `ADX:FTFADGI`, `ADX:FADX`,
`COINBASE:USDCUSD`.

The official versions of these indices fail too, which is why their CFD is used: `SP:SPX`,
`NASDAQ:NDX`, `DJ:DJI`, `TVC:DJI`, `TVC:RUT`, `TVC:SX5E`, `TVC:UKX`, `FTSE:UKX`, `TVC:NI225`,
`ASX:XJO`. Also only on TradingView: `TVC:CAC40`, `TVC:IBEX35`, `TVC:SSMI`, `TVC:HSI`, `CME:LE1!`,
`ICEUS:KC1!`, `CBOT:ZC1!`, `COMEX:GC1!`.

## What the browser contacts

| Host | From | What for |
|---|---|---|
| `widgets.tradingview-widget.com` | the page | the script and its parts |
| `widgets.tradingview-widget.com` | the page | one hidden frame that holds the data connection. It receives the page's address |
| `widgetdata.tradingview.com` | inside that frame, over WebSocket | the values |

These are **not** contacted:

- `s3-symbol-logo.tradingview.com`: the logos of the exchanges. The widget's `hide-logo` setting
  turns them off, and the CSP does not allow them. TradingView's own logo is not affected.
- `snowplow-collector-sandbox.xstaging.tv`: usage tracking, tried when a visitor uses the widget.
  The CSP blocks it, which leaves a message in the browser's console.

**Cookies:** none, from any of these hosts. TradingView's [FAQ][faq] says the same, and that it
handles the page's address, the widget type, the symbols and the visitor's IP address, which is
kept for a short time against attacks. Its links open tradingview.com in a new tab, and that site
does set cookies.

The site has no privacy page yet. When it gets one, it must say this.

**The documented address did not work.** TradingView's setup guide loads the script from
`www.tradingview-widget.com`. On this date that host answered 403 to everything, even for
TradingView's own documentation page. The site uses `widgets.tradingview-widget.com`, which
TradingView's release notes use for its newer Web Components.

## CSP and isolation

- `/` gets one addition: `frame-src https://widgets.tradingview-widget.com` (`src/proxy.ts`,
  `src/lib/security/csp.ts`). No other page gets it. Scripts keep the nonce and `'strict-dynamic'`,
  with no `'unsafe-inline'` or `'unsafe-eval'`: our own script adds TradingView's.
- **TradingView's script runs inside our page**, with the same rights as our own code. The Web
  Component works that way; it is not a frame. If TradingView's host were compromised, that code
  could change what `/` shows. So with the widget on:
  - a link from `/` to another page of the site loads a new document. The script never reaches
    `/trade`, where wallets sign;
  - a link from another page to `/` loads a new document too. The CSP belongs to the document, so
    without that the page would keep the CSP of the page they came from, and show only the names.

  `src/components/NewDocumentLinks.tsx` does both. The browser's back and forward need nothing:
  `/` and the other pages are never in the same document.

## Behavior

- It loads after the page has painted, like the 3D scene.
- While it loads, the widget is transparent (`opacity-0`), not only `invisible`. It draws its loading
  boxes with `visibility: visible`, which wins over the `visibility: hidden` around it: until
  December 30, 2026 the boxes were on top of the names.
- The names stay until the widget fires `tv-widget-ready`, which it does only when its data has
  arrived. That event is not in TradingView's documentation. If they remove it, the names stay
  for good and nothing else breaks.
- It stops under the pointer, with the pause button, while the keyboard focus is in it, and with
  reduced motion. Only the first and the last are the widget's own; the others use its
  `disable-scroll` setting.
- The keyboard cannot reach the widget's symbols, only its two TradingView links. The strip of
  names stays in the page for that: while one of its links has the focus,
  it covers the whole widget, so the values never show without their attribution.
- A click on a symbol opens `/trade?market=<exchange>-<ticker>` in a new tab, through the
  [`symbol-url`][links] setting. `/trade` says that the market is not listed on Niara yet.

To add a symbol: test it in the widget, add it to `TAPE_MARKETS` in
`src/lib/landing/tradingview.ts` and to the table above.

[tape]: https://www.tradingview.com/widget-docs/widgets/tickers/ticker-tape/
[links]: https://www.tradingview.com/widget-docs/tutorials/web-components/custom-links/
[markets]: https://www.tradingview.com/widget-docs/markets/
[faq]: https://www.tradingview.com/widget-docs/faq/general/
[terms]: https://www.tradingview.com/policies/
[oanda]: https://www.oanda.com/uk-en/trading/hours-of-operation/
[ipsa]: https://www.msci.com/indexes/index/767564/msci-ipsa-index
