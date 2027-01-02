// TradingView's Ticker Tape widget: the one place on the site with market values. They are
// TradingView's, drawn by TradingView's own code; Niara never reads, stores or proxies them.
// How each symbol was checked, and what the widget contacts: docs/market-data.md.
import type { Lang } from "../i18n/languages";

/**
 * The switch. Anything but "on" keeps the ticker with names only and TradingView out of the
 * page and the CSP. It must be off before mainnet unless TradingView agrees in writing.
 */
export const TRADINGVIEW_TICKER = process.env.NEXT_PUBLIC_TRADINGVIEW_TICKER === "on";

/** TradingView's widget host: the script, its parts and the frame that holds its data connection. */
export const TAPE_ORIGIN = "https://widgets.tradingview-widget.com";
/** TradingView's own codes for its languages. "br" is Brazilian Portuguese. */
const TAPE_LANG: Readonly<Record<Lang, string>> = { en: "en", pt: "br" };
/** The language of the widget is the one in the address of its script. */
export const tapeScript = (lang: Lang) => `${TAPE_ORIGIN}/w/${TAPE_LANG[lang]}/tv-ticker-tape.js`;

/** `index`: the official index. `cfd`: a broker's or TradingView's CFD. `spot`: a crypto pair. */
export interface TapeMarket {
  /** TradingView's symbol, EXCHANGE:TICKER. */
  symbol: string;
  /** Our name for it. A CFD is always named as one, never as the index it follows. */
  name: string;
  /** The same name in Portuguese, when it is not a proper name. */
  pt?: string;
  kind: "index" | "cfd" | "spot";
}

// Only symbols that were seen working in the widget (docs/market-data.md).
export const TAPE_MARKETS: readonly TapeMarket[] = [
  { symbol: "FOREXCOM:SPXUSD", name: "US 500 CFD", pt: "CFD de US 500", kind: "cfd" },
  { symbol: "FOREXCOM:NSXUSD", name: "US 100 CFD", pt: "CFD de US 100", kind: "cfd" },
  { symbol: "FOREXCOM:DJI", name: "US 30 CFD", pt: "CFD de US 30", kind: "cfd" },
  { symbol: "BMFBOVESPA:IBOV", name: "Ibovespa", kind: "index" },
  { symbol: "BITSTAMP:BTCUSD", name: "BTC/USD", kind: "spot" },
  { symbol: "BITSTAMP:USDCUSD", name: "USDC/USD", kind: "spot" },
  { symbol: "BITSTAMP:USDTUSD", name: "USDT/USD", kind: "spot" },
  { symbol: "TVC:GOLD", name: "Gold CFD", pt: "CFD de ouro", kind: "cfd" },
  { symbol: "FOREXCOM:US2000", name: "US 2000 CFD", pt: "CFD de US 2000", kind: "cfd" },
  { symbol: "TSX:TSX", name: "S&P/TSX Composite", kind: "index" },
  { symbol: "BCS:MXIPSAGC", name: "MSCI IPSA", kind: "index" },
  { symbol: "FOREXCOM:EU50", name: "EU 50 CFD", pt: "CFD de EU 50", kind: "cfd" },
  { symbol: "FOREXCOM:UKXGBP", name: "UK 100 CFD", pt: "CFD de UK 100", kind: "cfd" },
  { symbol: "XETR:DAX", name: "DAX", kind: "index" },
  { symbol: "EURONEXT:PX1", name: "CAC 40", kind: "index" },
  { symbol: "BME:IBC", name: "IBEX 35", kind: "index" },
  { symbol: "SIX:SMI", name: "SMI", kind: "index" },
  { symbol: "VIE:ATX", name: "ATX", kind: "index" },
  { symbol: "OMXSTO:OMXS30", name: "OMX Stockholm 30", kind: "index" },
  { symbol: "OMXCOP:OMXC25", name: "OMX Copenhagen 25", kind: "index" },
  { symbol: "OMXHEX:OMXH25", name: "OMX Helsinki 25", kind: "index" },
  { symbol: "GPW:WIG20", name: "WIG20", kind: "index" },
  { symbol: "PSECZ:PX", name: "PX", kind: "index" },
  { symbol: "BET:BUX", name: "BUX", kind: "index" },
  { symbol: "BVB:BET", name: "BET", kind: "index" },
  { symbol: "ATHEX:GD", name: "ATHEX Composite", kind: "index" },
  { symbol: "FOREXCOM:JPXJPY", name: "Japan 225 CFD", pt: "CFD de Japão 225", kind: "cfd" },
  { symbol: "SSE:000001", name: "SSE Composite", kind: "index" },
  { symbol: "HSI:HSI", name: "Hang Seng", kind: "index" },
  { symbol: "BSE:SENSEX", name: "Sensex", kind: "index" },
  { symbol: "FOREXCOM:AUXAUD", name: "Australia 200 CFD", pt: "CFD de Austrália 200", kind: "cfd" },
  { symbol: "IDX:COMPOSITE", name: "IDX Composite", kind: "index" },
  { symbol: "TASE:TA35", name: "TA-35", kind: "index" },
  { symbol: "EGX:EGX30", name: "EGX 30", kind: "index" },
  { symbol: "CSEMA:MASI", name: "MASI", kind: "index" },
  { symbol: "TVC:SILVER", name: "Silver CFD", pt: "CFD de prata", kind: "cfd" },
  { symbol: "TVC:PLATINUM", name: "Platinum CFD", pt: "CFD de platina", kind: "cfd" },
  { symbol: "TVC:PALLADIUM", name: "Palladium CFD", pt: "CFD de paládio", kind: "cfd" },
  { symbol: "OANDA:XCUUSD", name: "Copper CFD", pt: "CFD de cobre", kind: "cfd" },
  { symbol: "PEPPERSTONE:ALUMINIUM", name: "Aluminium CFD", pt: "CFD de alumínio", kind: "cfd" },
  { symbol: "TVC:USOIL", name: "WTI crude oil CFD", pt: "CFD de petróleo WTI", kind: "cfd" },
  { symbol: "TVC:UKOIL", name: "Brent crude oil CFD", pt: "CFD de petróleo Brent", kind: "cfd" },
  { symbol: "OANDA:NATGASUSD", name: "Natural gas CFD", pt: "CFD de gás natural", kind: "cfd" },
  { symbol: "OANDA:CORNUSD", name: "Corn CFD", pt: "CFD de milho", kind: "cfd" },
  { symbol: "OANDA:SOYBNUSD", name: "Soybean CFD", pt: "CFD de soja", kind: "cfd" },
  { symbol: "OANDA:WHEATUSD", name: "Wheat CFD", pt: "CFD de trigo", kind: "cfd" },
  { symbol: "PEPPERSTONE:CATTLE", name: "Live cattle CFD", pt: "CFD de boi gordo", kind: "cfd" },
  { symbol: "CAPITALCOM:COFFEEARABICA", name: "Coffee CFD", pt: "CFD de café", kind: "cfd" },
];

export const tapeName = ({ name, pt }: TapeMarket, lang: Lang): string => (lang === "pt" && pt) || name;

/** The `?market=` slug of a tape symbol: exactly what `tapeSymbolUrl` makes the widget open. */
export const tapeSlug = (symbol: string) => symbol.replace(":", "-");

/** The widget's documented `symbol-url` setting. It fills in the two tokens on a click. */
export const tapeSymbolUrl = (origin: string) => `${origin}/trade?market={tvexchange}-{tvsymbol}`;
