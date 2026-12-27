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

## Discovery, December 27, 2026

Every symbol was opened in the real widget, in a normal Chrome window, and judged by eye.
"Delay" is the letter the widget itself puts beside the symbol (D = delayed, E = end of day),
which agrees with TradingView's [list of markets][markets]. That list calls forex, CFDs and crypto
real-time; this was not measured. December 27 was a Sunday, so only BTC was seen changing.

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

The official versions of these indices fail too, which is why their CFD is used: `SP:SPX`,
`NASDAQ:NDX`, `DJ:DJI`, `TVC:DJI`, `TVC:RUT`, `TVC:SX5E`, `TVC:UKX`, `FTSE:UKX`, `TVC:NI225`,
`ASX:XJO`. Also only on TradingView: `TVC:CAC40`, `TVC:IBEX35`, `TVC:SSMI`, `TVC:HSI`, `CME:LE1!`,
`ICEUS:KC1!`, `CBOT:ZC1!`, `COMEX:GC1!`.

VIX, Nifty 50, KOSPI, USDC and USDT are in the strip of names and were not tested for the tape.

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
  - someone who comes to `/` through a link inside the site sees the names, because the page
    still has the CSP of the page they came from. A reload shows the widget.

## Behavior

- It loads after the page has painted, like the 3D scene.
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
[ipsa]: https://www.msci.com/indexes/index/767564/msci-ipsa-index
