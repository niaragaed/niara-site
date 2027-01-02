// The interface copy in English, the default language. Its shape is the type of every
// dictionary (`Dictionary`): pt.ts does not compile with a key missing. Components never
// import it: they read the visitor's language with `useDict()` (client) or `getDict()`
// (server). The landing's copy is in landing.en.ts and landing.pt.ts.

import type { SignedTxCheckCode } from "../exchange/solana-tx-check";
import type { SiteErrorCode } from "../site-error";
import { landingEn } from "./landing.en";
import type { Lang } from "./languages";

const copy = {
  common: {
    amount: {
      ambiguous: (typed: string, low: string, high: string) => `“${typed}” can be read in two ways. Type ${low} or ${high}.`,
      otherLanguage: "In English the decimal sign is a point, and a comma separates thousands: 1,234.56.",
      invalid: "Type only a number, for example 1234.56.",
    },
    demoLabel: "Demonstration",
    createAccount: "Create account",
    siteDescription:
      "Niara is an exchange for tokenized securities, with self-custody and curated listing. It runs on public test networks: test tokens, no real value.",
    disclaimer:
      "This content is for informational purposes only. It does not constitute an offer, investment recommendation, or solicitation to buy or sell securities. Project under development.",
    copyright: "© 2026 Niara",
    notFound: {
      title: "Page not found",
      text: "This address does not exist, or the page has moved.",
      home: "Go to the home page",
    },
    error: {
      title: "This page could not be shown",
      text: "Something failed while loading it. If you had just sent an order or a transaction, check it in /trade before you try again.",
      retry: "Try again",
    },
  },

  announcement: {
    text: "Niara — the global 24/7 tokenized-asset exchange. Under construction.",
    learnMore: "Learn more",
    dismiss: "Dismiss announcement",
  },

  nav: {
    language: "Language",
    trade: "Trade",
    exchange: "Exchange",
    assets: "Assets",
    profile: "Profile",
    about: "About",
    docsLabel: "Docs & FAQs",
    docsDescription: "Learn about Niara's product, technology, and business model.",
    contactLabel: "Contact",
    contactDescription: "Reach out to Niara for partnerships, asset issuance, or support.",
    mainAriaLabel: "Main navigation",
    mobileAriaLabel: "Mobile navigation",
    footerAriaLabel: "Footer links",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    futures: "Futures",
    register: "Register",
    smes: "SMEs",
    wallet: "Wallet",
    otherProducts: "Other Niara products",
    externalHint: "(opens another Niara site)",
  },

  futures: {
    metaTitle: "Futures — Niara",
    metaDescription: "Futures on Niara are planned and not available.",
    heading: "Futures",
    status: "Planned — not available",
    body: [
      "Niara does not offer futures. There is no futures market on this site: no contracts, no prices, no order book and nothing to trade.",
      "Futures are on Niara's plans. There is no launch date. Anything about them will be announced here first, and nothing will be tradable before it is.",
    ],
    cta: "Go to the testnet terminal",
  },

  wallets: {
    heading: "Use Niara Wallet or the self-custody wallet you prefer",
    close: "Close",
    connect: "Connect wallet",
    connecting: "Connecting…",
    niaraWallet: "Niara Wallet",
    comingSoon: "Coming soon",
    detected: "Detected in this browser",
    noneDetected: "No wallet announced itself in this browser. Install one below, or use a mobile wallet.",
    genericWallet: "The wallet",
    mobile: "Mobile wallet",
    walletConnectName: "WalletConnect",
    walletConnectHint: "Scan a QR code with your phone's wallet",
    walletConnectOff: "WalletConnect is not configured in this deployment.",
    solanaMobile:
      "Solana on mobile: open this site in your wallet's in-app browser (for example Phantom or Solflare), where it is detected directly.",
    getWallet: "Get a wallet",
    officialSite: "(official site, opens in a new tab)",
    hardware: "Hardware wallets",
    hardwareNote:
      "Ledger, Trezor and Tangem keep your keys on a device. They do not connect to websites directly: pair the device with a software wallet (for example MetaMask, Rabby, Phantom or Solflare, or the vendor's own app) and connect that wallet here, or through WalletConnect.",
    disclaimer:
      "Links go to each provider's official site. Niara has no partnership with these providers and does not endorse them. Only install wallets from official sources, and never share your recovery phrase.",
    family: { evm: "EVM", solana: "Solana" },
    familiesAria: "Networks",
    connectOn: (wallet: string, network: string) => `Connect ${wallet} on ${network}`,
    connectsOn: (network: string) => `Connects on ${network}`,
    connectFamily: (wallet: string, family: string) => `Connect ${wallet} for ${family}`,
    missingFamily: (family: string) => `No ${family} provider detected`,
    missingFamilyDetail: (wallet: string, family: string, network: string) =>
      `${wallet} did not expose a ${family} provider in this browser, and ${network} needs one. Turn on ${family} in ${wallet}, or pick another wallet.`,
    waiting: (wallet: string) => `Waiting for ${wallet}…`,
    switchingTo: (network: string) => `Switching to ${network}…`,
    connectedOther: (wallet: string, family: string, network: string) =>
      `${wallet} is connected for ${family}. This page is on ${network}: select a ${family} network to use it.`,
    errorHeading: "The wallet did not connect",
    switchErrorHeading: "The network did not switch",
    errors: {
      timeout: (wallet: string, secs: number) => `${wallet} did not answer within ${secs} seconds.`,
      timeoutAction: (wallet: string) =>
        `Open ${wallet}: a request may be waiting for approval, or the wallet may be locked. Unlock it, approve or close the request, then try again.`,
      phantomTimeoutAction:
        "Open Phantom: a request may be waiting for approval, or the wallet may be locked. For Niara's testnets, also turn on Testnet Mode (Settings → Developer Settings → Testnet Mode), then try again.",
      switchTimeout: (wallet: string, network: string, secs: number) =>
        `${wallet} did not switch to ${network} within ${secs} seconds.`,
      rejected: (wallet: string) => `The request was rejected in ${wallet}.`,
      rejectedAction: "Try again and approve the request in the wallet.",
      switchRejected: (wallet: string, network: string) => `The switch to ${network} was rejected in ${wallet}.`,
      switchRejectedAction: (network: string) => `Try again and approve the network switch, or select ${network} in the wallet.`,
      pending: (wallet: string) => `${wallet} already has a request waiting.`,
      pendingAction: (wallet: string) => `Open ${wallet}, approve or close that request, then try again.`,
      unsupportedChain: (wallet: string, network: string) => `${network} is not available in ${wallet}.`,
      unsupportedChainAction: (network: string) =>
        `Add ${network} to the wallet or turn on its test networks, then try again. A wallet that can add custom networks (for example MetaMask or Rabby) works on every Niara EVM testnet.`,
      phantomTestnets: (network: string) =>
        `Phantom lists EVM testnets only with Testnet Mode on (Settings → Developer Settings → Testnet Mode), and supports only some of them. Turn it on and try again; if ${network} is still not offered, use a wallet that can add custom networks, such as MetaMask or Rabby.`,
      locked: (wallet: string) => `${wallet} is locked or has not authorized this site.`,
      lockedAction: (wallet: string) => `Unlock ${wallet} and try again.`,
      notFound: (wallet: string) => `${wallet} is no longer available in this browser.`,
      notFoundAction: "Check that the extension is enabled, reload the page and try again.",
      noAccount: (wallet: string) => `${wallet} did not share a Solana account.`,
      noAccountAction: (wallet: string) => `Create or select a Solana account in ${wallet}, then try again.`,
      other: (wallet: string, detail: string | null) => `${wallet} could not connect${detail ? `: ${detail}` : "."}`,
      switchOther: (wallet: string, network: string, detail: string | null) =>
        `${wallet} could not switch to ${network}${detail ? `: ${detail}` : "."}`,
      otherAction: "Try again. If it keeps failing, unlock the wallet or reload the page.",
    },
  },

  landing: landingEn,

  testnet: {
    label: "TESTNET — no real value",
    text: "Test tokens on public test networks. No real assets, no real money, no regulatory authorization.",
    networkLabel: "Network",
    walletLabel: "Wallet",
    notConnected: "not connected",
    unknownNetwork: (id: number) => `unsupported network (chain ${id})`,
    walletOn: (network: string) => `wallet on ${network}`,
    /** What a wallet app says about this site when it connects through WalletConnect. */
    siteInWallet: "Niara testnet exchange. Test tokens only, no real value.",
  },

  trade: {
    metaTitle: "Trade — Niara (testnet)",
    metaDescription:
      "Niara Exchange on testnets: approved Equity listings, the aggregated order book and signed order intents settled on-chain.",
    terminalLabel: "Exchange terminal",
    marketNotListed: (name: string) => `${name} is not listed on Niara yet`,
    marketNotListedDetail: (name: string) =>
      `You cannot trade ${name} here. The terminal below shows the testnet listings Niara has approved, which are different assets.`,
    flowNote:
      "Off-chain matching, atomic on-chain settlement, self-custody. Your tokens stay in your wallet until a match settles. Order intents are verified by the order service; the settlement operator is still a trusted party until intents are verified on-chain.",

    chainSelector: {
      ariaLabel: "Settlement network",
      notConfigured: "not configured",
      notConfiguredDetail: (problems: string) => `This network is not configured in this deployment: ${problems}.`,
      problems: {
        rpc: "RPC URL not set",
        settlement: "settlement program or contract not set or invalid",
        usdt: "USDT address not set or invalid",
        explorer: "explorer URL template ({tx}) not set",
        chain_id: "chain id not set or not the one of this network",
      },
    },

    wallet: {
      connect: "Connect wallet",
      connecting: "Connecting…",
      disconnect: "Disconnect",
      switchTo: (network: string) => `Switch to ${network}`,
      switching: "Switching…",
      wrongNetwork: (network: string) => `Your wallet is on another network. Orders here are signed for ${network}.`,
      solanaNetworkNote:
        "Your wallet signs; approval transactions are sent through this site's devnet RPC (genesis hash checked), whatever network the wallet shows.",
    },

    listings: {
      title: "Listings",
      empty: "No approved Equity listing on this network yet.",
      loading: "Loading listings…",
      lotSize: "Lot",
      issuer: "Issuer",
      cashbackEligible: "Issuer cashback eligible",
      unknownSymbol: "symbol not published",
      selectAria: "Select listing",
      asset: "Asset",
      address: "Address",
      approvalTx: "Listing approval transaction",
    },

    priceChart: {
      title: "Price chart",
      timeframeAria: "Timeframe",
      indicators: "Indicators",
      searchIndicatorLabel: "Search indicator",
      searchIndicatorPlaceholder: "Search indicator…",
      removeIndicator: (label: string) => `Remove indicator ${label}`,
      overlayGroup: "Overlay",
      paneGroup: "Separate pane",
      bollinger: "Bollinger Bands (20/2)",
      donchian: "Donchian Channel (20)",
      stochastic: "Stochastic (14/3/3)",
      notEnoughData: (have: number, need: number) => `not enough data (${have}/${need} candles)`,
      notEnoughDetail: (label: string, have: number, need: number) =>
        `${label} needs at least ${need} intervals with settled trades; this timeframe has ${have}. Nothing is drawn until there are enough.`,
      ohlc: { open: "O", high: "H", low: "L", close: "C" },
      timeframes: { "5m": "5m", "15m": "15m", "1h": "1h", "4h": "4h", "1D": "1D", "1W": "1W" },
      volume: "Vol",
      lots: "lots",
      noTrades: "no trade in this interval",
      source: (n: number, partial: boolean) =>
        `${n} settled trade${n === 1 ? "" : "s"} from the order service${partial ? " (most recent only)" : ""}. Intervals without trades are left blank. Volume colored by taker side.`,
      truncated: (slots: number) => `Showing the most recent ${slots} intervals.`,
    },

    chart: {
      title: "Trade history",
      loading: "Loading settled trades…",
      empty: "No trade history yet.",
      emptyDetail:
        "No trade of this market has settled on-chain yet. Candles are built only from settled trades, so there is nothing to chart. Nothing here is invented.",
      tableCaption: "Most recent settled trades",
      time: "Time",
      price: "Price / lot",
      lots: "Lots",
      taker: "Taker",
      tx: "Tx",
      viewTx: "View the settlement transaction",
    },

    book: {
      title: "Order book",
      source: "Aggregated price levels from the exchange database (live orders only, no wallets).",
      updatedAt: (time: string) => `Read at ${time}`,
      lots: "Lots",
      price: "Price / lot (USDT)",
      orders: "Orders",
      asks: "Asks",
      bids: "Bids",
      emptySide: "No orders",
      loading: "Loading order book…",
      spread: "Spread",
    },

    ticket: {
      title: "New order",
      sideGroupLabel: "Order side",
      buy: "Buy",
      sell: "Sell",
      lotsLabel: "Quantity (lots)",
      lotsHint: (perLot: string, symbol: string) => `1 lot = ${perLot} ${symbol}`,
      priceLabel: "Limit price per lot (USDT)",
      orderTypeGroup: "Order type",
      limitTab: "Limit (GTC)",
      marketTab: "Market",
      limitNote: "Good till cancelled: the part that does not match now rests in the book until it fills, you cancel it, or it expires.",
      iceberg: {
        toggle: "Iceberg",
        toggleHint: "Show only part of the order in the book at a time.",
        approvalNote: "The book shows only the visible part. The on-chain approval is public and covers the whole order.",
        visibleLabel: "Visible quantity (lots)",
        invalidVisible: "Enter a whole number of visible lots, digits only (at least 1).",
        visibleNotBelow: "The visible quantity must be less than the order quantity.",
        visibleBelowMin: (min: string) =>
          `The visible part at this price is below this network's minimum order value (${min}). Show more lots at a time or raise the price.`,
        accepted: (visible: string, total: string) => `Iceberg: the book shows at most ${visible} of your ${total} lots at a time.`,
      },
      market: {
        best: (side: "buy" | "sell") => (side === "buy" ? "Best ask" : "Best bid"),
        slippageLabel: "Slippage tolerance (%)",
        slippageHint: "1% by default, at most 5%.",
        slippagePresetsAria: "Slippage presets",
        invalidSlippage: "Enter a slippage from 0% to 5%, with at most 2 decimals.",
        cap: (side: "buy" | "sell") =>
          side === "buy" ? "Price cap per lot (the most you pay)" : "Price floor per lot (the least you receive)",
        total: (side: "buy" | "sell") => (side === "buy" ? "Maximum total cost" : "Minimum total received"),
        depth: (lots: string) => `Book depth at or better than the cap, at the last read: ${lots} lots`,
        ioc: "A market order is immediate or cancel (IOC): it matches now against the book, at the makers' prices and never beyond the cap. Any part that cannot fill at or better than the cap is cancelled, not left in the book.",
        emptySide: (side: "buy" | "sell") =>
          side === "buy"
            ? "Market buy is unavailable: there is no ask in the book to buy from. Place a limit order instead."
            : "Market sell is unavailable: there is no bid in the book to sell to. Place a limit order instead.",
        bookLoading: "Reading the order book…",
        bookError: "The order book could not be read, so a market order's cap cannot be computed.",
        capMoved: (cap: string) =>
          `The book changed before signing: the cap is now ${cap} per lot. Review it and place the order again.`,
        validity: "Signed validity: 1 day, the time its matches have to settle. An IOC never rests in the book.",
        place: "Sign and place market order",
      },
      iocResult: (filled: string, cancelled: string) =>
        `Immediate or cancel: ${filled} lots matched; ${cancelled} lots could not fill within the cap and were cancelled, not left in the book.`,
      iocNothing: "Nothing could fill at or better than the cap, so the whole order was cancelled. Nothing will settle and nothing rests in the book.",
      expiryLabel: "Expires in",
      expiry: { "3600": "1 hour", "86400": "1 day", "604800": "7 days", "2592000": "30 days" },
      notional: "Order value",
      feeLabel: "Trading fee (seller pays, in USDT)",
      feeValue: (pct: string) => `${pct} (on-chain rate)`,
      cashbackLabel: "Issuer cashback",
      cashbackValue: (pct: string) => `${pct} of the trading fee`,
      cashbackNone: "not eligible",
      minNotional: (value: string) => `Minimum order value: ${value}`,
      approvalLabel: "On-chain approval",
      approvalWhy:
        "Your token account has a single approval for the exchange, and a new approval replaces the previous amount instead of adding to it. So it must cover all your open orders on this token plus this one, or the older orders would no longer be covered and could fail to settle.",
      openOrdersNeed: (n: number) => `Your open orders on this token (${n})`,
      thisOrderNeed: "This order",
      totalNeed: "Approval needed",
      approvalExact: (amount: string, spender: string) =>
        `Your wallet will be asked to approve exactly ${amount} to the ${spender} — nothing more.`,
      approvalCovered: "Your current approval already covers your open orders and this one: no new approval.",
      explain: {
        title: "Before your wallet opens: the approval",
        what: (amount: string, token: string, spender: string, spenderAddress: string) =>
          `Your wallet will ask you to approve ${amount} (token ${token}) to the ${spender} (${spenderAddress}). That lets it move up to this amount from your wallet, only to settle your orders on this token when they match. Your tokens stay in your wallet until a trade settles.`,
        why: "The amount covers your open orders on this token plus this one, because a new approval replaces the previous one instead of adding to it. You can revoke it in your wallet at any time.",
        solanaExtras:
          "Your wallet may add priority-fee and safety-check instructions to the transaction. This site accepts only those and refuses any other change.",
        warning:
          "Wallets often show a warning for approvals requested by sites they have not verified, as this testnet site is. Before approving, check that the token, amount and spender in your wallet match the ones above.",
        continue: "Continue in wallet",
        cancel: "Cancel",
      },
      delegatedElsewhere:
        "This token account currently delegates to another program. Approving here replaces that delegation.",
      balanceLabel: "Wallet balance",
      currentApproval: "Current approval",
      vaultLabel: "program vault",
      settlementLabel: "NiaraSettlement contract",
      place: "Sign and place order",
      connectFirst: "Connect a wallet for this network to place an order.",
      invalidLots: "Enter a whole number of lots, digits only (at least 1).",
      invalidPrice: (decimals: number) => `Enter a positive price with at most ${decimals} decimals.`,
      belowMin: "The order value is below this network's minimum.",
      insufficientBalance: "Your wallet balance does not cover this order.",
      balanceBelowTotal:
        "Your balance covers this order but not all your open orders on this token: some of them may be marked stale.",
      tooManyOrders:
        "Your order history on this network is longer than this page reads, so the approval your open orders need cannot be computed safely. Ordering is disabled.",
      icebergTotalUnknown:
        "One of your open iceberg orders on this token was placed from another device or browser, so its hidden total is not known here and the approval your open orders need cannot be computed safely. Place this order from the device that placed the iceberg, or cancel that iceberg first.",
      overflow: "Amounts are too large for this network.",
      engineNotConfigured: "The order service URL is not configured in this deployment.",
      blocked: {
        engine_not_configured: "Ordering is disabled: the order service URL is not configured in this deployment.",
        engine_unreachable:
          "Ordering is disabled: the order service cannot be reached (it may be offline, or not accept requests from this site).",
        orders_not_accepted:
          "Ordering is disabled on this network: the order service does not accept orders here yet (no settlement program or USDT configured).",
        settlement_disabled:
          "Ordering is disabled on this network: the order service would accept and match orders, but its settlement worker does not settle on this network, so matches would never settle.",
        config_mismatch:
          "Ordering is disabled: this site's configuration does not match the order service (settlement program or USDT differ).",
        paused: "Ordering is disabled: the settlement program is paused on-chain.",
      },
      steps: {
        sign: "Sign the order intent in your wallet",
        explain: "Read what the approval does, then continue",
        approve: "Approve the exact amount in your wallet",
        confirming: "Waiting for the approval to confirm on-chain",
        submit: "Submitting the signed intent to the order service",
      },
      rejected: "You rejected the request in your wallet. Nothing was sent.",
      approvalCancelled: "You cancelled before the approval. Nothing was sent and the order was not submitted.",
      approvalTx: "Approval transaction",
      failed: "The order was not placed.",
      accepted: "Order accepted by the order service.",
      acceptedStatus: (status: string, matches: number) =>
        `Status: ${status}. ${matches === 0 ? "No match yet." : `${matches} match${matches === 1 ? "" : "es"} — see Your orders for settlement.`}`,
      reset: "New order",
      signedText: "What your wallet signs",
      /** Beside the signed text, never inside it: the order service rebuilds that text byte by byte. */
      meaning: {
        title: "What it means",
        note: "Only the text your wallet shows is signed. It is always in English, and its quantities and prices are in the smallest unit of each token.",
        noteTypedData: "Your wallet shows these fields with their names in English, and quantities and prices in the smallest unit of each token. Only what it shows is signed.",
        action: "Action",
        network: "Network",
        asset: "Asset",
        quantity: "Quantity",
        lots: (lots: string, amount: string) => `${lots} lots (${amount})`,
        price: (side: "buy" | "sell") => (side === "buy" ? "Most you pay per lot" : "Least you receive per lot"),
        validity: "Time in force",
        gtc: "GTC: stays in the book until filled, cancelled or expired",
        ioc: "IOC: matches now, and the rest is cancelled",
        visible: "Visible in the book",
        payment: "Paid in",
        nonce: "Nonce",
        nonceValue: "a random number that makes this order unique",
        expires: "Expires",
        expiresValue: (period: string) => `${period} after you place it`,
      },
      unnamedAsset: "asset",
      loadingChain: "Reading the network…",
    },

    registerRecord: {
      label: "Register record",
      title: "This settlement's record in the Niara Register's global registry",
      srHint: "(the settlement's record in the Niara Register, opens in a new tab)",
    },

    session: {
      title: "Your orders and settlements",
      ordersTab: "Orders",
      settlementsTab: "Settlements",
      connect: "Connect a wallet for this network to see your orders and settlements.",
      loading: "Loading…",
      empty: "This wallet has no order on this network.",
      noSettlements: "This wallet has no match on this network yet.",
      truncated: "Showing your most recent orders only.",
      publicNote:
        "Testnet: the order service lists a wallet's orders by address, without sign-in. A mainnet deployment will require signing in.",
      lots: "lots",
      limit: (price: string) => `limit ${price}`,
      limitTitle: {
        buy: "Signed limit per lot, in USDT: the most this order pays per lot (for a market order, its price cap). Not the price paid.",
        sell: "Signed limit per lot, in USDT: the least this order accepts per lot (for a market order, its price floor). Not the price received.",
      },
      avgFill: (price: string, approx: boolean) => `Avg fill ${approx ? "≈ " : ""}${price}/lot`,
      fillTotal: {
        buy: {
          settled: (total: string) => `paid ${total}`,
          pending: (total: string) => `${total} to pay on settlement`,
        },
        sell: {
          settled: (total: string) => `received ${total} before the trading fee`,
          pending: (total: string) => `${total} before the trading fee, on settlement`,
        },
      },
      fillsTitle: "From the fills the order service reports for this order; fills whose settlement failed are not counted.",
      fillsLoading: "Reading this order's fills…",
      filled: (filled: string, remaining: string) => `Filled ${filled} · remaining ${remaining} lots`,
      filledOnly: (filled: string) => `Filled ${filled} lots`,
      iceberg: {
        badge: "Iceberg",
        badgeTitle: "Iceberg: only a visible slice rests in the book at a time",
        visibleOf: (visible: string, remaining: string) => `Iceberg · visible ${visible} of ${remaining} lots`,
        visibleOfTitle:
          "The total is the one your wallet signed, kept in this browser; the order service does not publish it.",
        hidden: (visible: string) => `Iceberg · visible ${visible} · total hidden`,
        hiddenTitle:
          "The order service does not publish an iceberg's total, and this browser does not have the total your wallet signed (the order was placed from another device or browser).",
      },
      placed: "Placed",
      expires: "Expires",
      noMatches: "No match yet: the order rests in the book.",
      matchQty: (lots: string, price: string) => `${lots} lots at ${price}/lot`,
      matchStatus: {
        pending: "Matched off-chain — waiting for settlement",
        settling: "Settlement in progress",
        settled: "Settled on-chain",
        failed: "Settlement failed",
      },
      role: { maker: "maker", taker: "taker" },
      viewTx: "View transaction",
      settlementError: (detail: string) => detail,
      attempts: (n: number) => `${n} attempt${n === 1 ? "" : "s"}`,
      cancel: "Cancel (signed)",
      cancelling: "Sign the cancellation in your wallet…",
      cancelNote:
        "Cancelling removes the order from the book off-chain. The on-chain guarantee is revoking your approval in your wallet.",
      cancelMeaning: (network: string) =>
        `The text your wallet signs is always in English. It means: cancel this one order on ${network}, identified by its nonce. It moves no tokens.`,
      cancelReason: {
        by_wallet: "cancelled by you",
        self_trade_prevention: "cancelled: would trade with your own order",
        below_min_notional: "cancelled: below the minimum order value",
        ioc_unfilled: "IOC unfilled",
      },
      timeInForce: { GTC: "GTC", IOC: "IOC" },
      timeInForceTitle: {
        GTC: "Good till cancelled: rests in the book until filled, cancelled or expired",
        IOC: "Immediate or cancel: matched at once; the unfilled part is cancelled",
      },
      noMatchesIoc: "No match: nothing could fill within the limit, and an IOC never rests in the book.",
      orderStatus: {
        open: "Open",
        partially_filled: "Partially filled",
        filled: "Filled",
        cancelled: "Cancelled",
        expired: "Expired",
        stale: "Stale (approval or balance no longer covers it)",
      },
    },

    errors: {
      unreachable: (url: string) =>
        `Could not reach the order service at ${url}. It may be offline, or it does not accept requests from this site (CORS).`,
      marketData: "Could not load market data from the exchange database.",
      marketNotConfigured: "The exchange database (Supabase) is not configured in this deployment.",
      chainRead: "Could not read this network's RPC.",
      generic: (message: string) => `Something went wrong: ${message}`,
      /** A text of ours plus what the service or the chain answered, which is always in English. */
      withDetail: (text: string, detail: string) => `${text} (${detail})`,
      unknownCode: (code: string, detail: string | null) =>
        `The order service answered with an error this page does not know: ${code}${detail ? ` (${detail})` : ""}.`,
      signedTx: (_code: SignedTxCheckCode, detail: string) =>
        `Your wallet returned a transaction that differs from the approval this site built, beyond the priority-fee and safety-check instructions wallets may add, so it was not sent. ${detail}.`,
      delegationMismatch:
        "The approval confirmed on-chain, but your token account does not show exactly the intended delegation to the program vault (it may have changed in the meantime, for example if an order settled). The order was not submitted.",
      codes: {
        delegate_not_covered: "The order service found that your on-chain approval or balance does not cover the order.",
        duplicate_nonce: "This order intent was already submitted.",
        too_many_open_orders: "Too many open orders for this wallet on this network.",
        bad_signature: "The order service rejected the signature.",
        expired: "The intent expired before it reached the order service.",
        display_below_min_notional: "The visible part of the iceberg is below this network's minimum order value.",
        invalid_display_quantity: "The visible quantity is not valid: whole lots, at least one, and less than the order quantity.",
        iceberg_requires_gtc: "An iceberg order must be a limit (GTC) order.",
        expiry_too_far: "The expiry is further than this network allows.",
        chain_not_ready: "This network is not ready for orders on the order service.",
        wrong_settlement: "The intent names a different settlement program or contract than the order service.",
        wrong_payment_asset: "The intent names a different USDT than the order service.",
        chain_unavailable: "The order service could not read the chain. Try again.",
        allowance_not_covered: "The order service found that your on-chain approval does not cover the order.",
        not_live: "The order is no longer live.",
        unknown_order: "The order service does not know this order.",
        unavailable: "The order service is temporarily unavailable.",
        starting: "The order service is starting. Try again in a moment.",
        stopping: "The order service is restarting. Try again in a moment.",
        rate_limited: "Too many requests to the order service. Wait a moment and try again.",
        internal_error: "The order service failed while handling the request. Check your orders before you try again.",
        not_found: "The order service does not have what was asked for.",
        body_too_large: "The order service refused the request: it is too large.",
        malformed: "The order service could not read the request.",
        malformed_json: "The order service could not read the request.",
        invalid_limit: "The order service refused the size of the page asked for.",
        invalid_cursor: "The order service refused the position asked for in the list.",
        invalid_since: "The order service refused the date asked for.",
        invalid_chain: "The order service does not know this network.",
        unknown_chain: "The order service does not know this network.",
        unknown_market: "The order service does not know this market.",
        unknown_match: "The order service does not know this match.",
        unknown_orders: "The order service does not know these orders.",
        invalid_wallet: "The wallet address is not valid on this network.",
        invalid_address: "An address in the order is not valid on this network.",
        wrong_chain: "The signature is for another network.",
        wrong_signature_scheme: "The order service does not accept this kind of signature on this network.",
        invalid_signature_format: "The signature is not in the format the order service expects.",
        webauthn_not_enabled: "Signing with a passkey is not enabled on this network.",
        webauthn_not_supported: "Signing with a passkey is not supported on this network.",
        not_a_niara_wallet: "This address is not a Niara Wallet account.",
        unknown_passkey: "This passkey does not belong to the account.",
        unsupported_version: "The order service does not accept this version of the order.",
        invalid_side: "The side of the order is not valid.",
        invalid_amount: "An amount in the order is not valid.",
        invalid_price: "The price of the order is not valid.",
        invalid_slippage: "The slippage is not valid.",
        empty_side: "There is no order on the other side of the book.",
        amount_overflow: "Amounts are too large for this network.",
        not_whole_lots: "The quantity is not a whole number of lots.",
        invalid_nonce: "The nonce of the order is not valid.",
        invalid_expiry: "The expiry of the order is not valid.",
        invalid_time_in_force: "The time in force of the order is not valid.",
      },
      site: {
        not_configured: "This network is not configured in this deployment.",
        wrong_rpc: "This site's RPC answers for another network, so nothing was sent.",
        bad_wallet_signature: "The signature your wallet returned does not match your address, so it was not used.",
        different_message: "Your wallet signed a text different from the one this site asked for, so it was not used.",
        wallet_not_connected: "The wallet is no longer connected. Connect it and try again.",
        no_versioned_transactions: "Your wallet does not sign versioned (v0) Solana transactions. Use another wallet.",
        approval_failed: "The approval transaction failed on-chain. The order was not submitted.",
        unreadable_account: "An account read from the network is not the one this site expects.",
      } satisfies Record<SiteErrorCode, string>,
    },
  },

  exchange: {
    metaTitle: "Exchange — Niara",
    metaDescription:
      "Niara's simulated currency converter — reference rates between reais, dollars, euros, and crypto.",
    demoBanner: "reference rates, simulated. Not market values.",
    heading: "Exchange",
    subheading:
      "Convert between fiat currencies and crypto using simulated reference rates.",

    converter: {
      from: "From",
      to: "To",
      fromCurrencyLabel: "Source currency",
      toCurrencyLabel: "Target currency",
      invert: "Invert source and target currencies",
      unitRateSuffix: "(simulated reference)",
      estimatedFee: "Estimated Niara fee (0.1%)",
      estimatedNet: "Estimated net amount",
      convert: "Convert",
      disclaimer: "Demonstration — no real conversion is performed.",
    },

    rateGrid: {
      title: "Major pairs",
      subtitle: "Reference rates — simulation, not market values.",
    },
  },

  assets: {
    metaTitle: "Assets — Niara",
    metaDescription:
      "Niara's simulated asset portfolio and full catalog of assets available for trading.",
    demoBanner: "simulated portfolio. Does not reflect real positions or values.",
    heading: "Assets",
    sectionsAriaLabel: "Asset sections",
    myPortfolioTab: "My portfolio",
    availableAssetsTab: "Available assets",

    summary: {
      totalEquity: "Total equity",
      investedValue: "Invested value",
      totalPl: "Total profit/loss",
      periodReturn: "Return for period",
      last12Months: "last 12 months",
      simulatedHint: "Simulated — not from your connected wallet",
    },

    evolution: {
      title: "Portfolio evolution",
      periodAriaLabel: "Period",
      max: "Max",
      investedValue: "Invested value",
      capitalGain: "Capital gain",
      description: (months: number) =>
        `Text description of the chart: invested value and accumulated capital gain, month by month, over the last ${months} months — the same data appears in the positions table below.`,
    },

    classes: {
      Stocks: "Stocks",
      ETFs: "ETFs",
      Commodities: "Commodities",
      Crypto: "Crypto",
      Stablecoins: "Stablecoins",
    },
    regions: { BR: "BR", US: "US", EU: "EU", Global: "Global" },
    /** Names that are not proper names. The others are in mock-assets.ts. */
    names: {
      SPY: "S&P 500 ETF",
      QQQ: "Nasdaq 100 ETF",
      GOLD: "Tokenized gold",
      SILVER: "Tokenized silver",
    },

    allocation: {
      title: "Allocation",
      viewAriaLabel: "View allocation",
      byClass: "By class",
      byAsset: "By asset",
      byRegion: "By country/region",
    },

    holdings: {
      title: "Positions",
      empty: "No positions in the simulated portfolio.",
      asset: "Asset",
      quantity: "Quantity",
      avgPrice: "Avg. price",
      currentPrice: "Current price",
      totalValue: "Total value",
      pctOfPortfolio: "% of portfolio",
      pl: "P/L",
    },

    catalog: {
      searchLabel: "Search asset",
      searchPlaceholder: "Search by name or symbol",
      classFilterLabel: "Filter by class",
      regionFilterLabel: "Filter by region",
      allClasses: "All classes",
      allRegions: "All regions",
      empty: "No assets found.",
      asset: "Asset",
      assetClass: "Class",
      price: "Price",
      change24h: "24h change",
      volume24h: "24h volume",
      actions: "Actions",
      trade: "Trade",
    },
  },

  profile: {
    metaTitle: "Profile — Niara",
    metaDescription: "Personal data, investor profile, and wallet.",
    demoBanner:
      "illustrative form. No data is sent to servers or stored permanently.",
    heading: "Profile",
    sectionsAriaLabel: "Profile sections",

    nav: {
      personalData: "Personal data",
      investorProfile: "Investor profile",
      wallet: "Wallet",
    },

    pendingAlert: {
      title: "Investor profile assessment pending",
      suffix: "— required to trade.",
      cta: "Answer now",
    },

    personalData: {
      notVerified: "Not verified",
      kycNote:
        "Identity verification (KYC) will be required once the product goes live. No approval is simulated here.",
      investorPending: "Investor profile: pending",
      investorLabelPrefix: "Investor profile:",
      avatar: {
        changeLabel: "Change",
        removeLabel: "Remove",
        hint: "JPG or PNG, up to 2MB. The image is never uploaded — it stays in your browser.",
        invalidType: "Please select an image file.",
        tooLarge: "The image must be at most 2MB.",
        photoAlt: "Profile photo",
        selectLabel: "Select profile photo",
      },
      savedConfirmation:
        "Data saved — simulated confirmation, nothing was sent to a server.",
      personalSection: "Personal",
      addressSection: "Address",
      fullName: "Full name",
      dob: "Date of birth",
      email: "Email",
      phone: "Phone",
      street: "Street",
      number: "Number",
      complement: "Complement",
      neighborhood: "Neighborhood",
      city: "City",
      cityState: "City / State",
      notInformed: "Not informed",
      edit: "Edit",
      save: "Save (simulation)",
      cancel: "Cancel",
      saveHint:
        "When you save, the data stays only on this page (browser state) — this is a simulation, nothing is sent to a server.",

      // country: the section's first field; it determines the document/date/
      // phone/address fields that follow
      country: "Country",
      selectCountry: "Select a country",
      searchCountryPlaceholder: "Search country...",
      noCountriesFound: "No country found.",
      // the order of the fields is the one of the country, not of the language
      dateFormats: { DMY: "DD/MM/YYYY", MDY: "MM/DD/YYYY", YMD: "YYYY-MM-DD" },

      // identity document label + placeholder per country (ISO alpha-2).
      // Countries not in the map fall back to genericDocument.
      // Extend as new markets are served.
      documents: {
        BR: { label: "CPF", placeholder: "000.000.000-00" },
        US: { label: "SSN / ITIN", placeholder: "000-00-0000" },
        GB: { label: "National Insurance Number", placeholder: "QQ 12 34 56 C" },
        PT: { label: "NIF", placeholder: "123456789" },
        DE: { label: "Steuer-ID", placeholder: "00 000 000 000" },
        FR: { label: "Numéro fiscal", placeholder: "00 00 000 000 000" },
        ES: { label: "DNI / NIE", placeholder: "00000000-X" },
        IT: { label: "Codice Fiscale", placeholder: "XXXXXX00X00X000X" },
        CA: { label: "SIN", placeholder: "000-000-000" },
        AU: { label: "Tax File Number (TFN)", placeholder: "000 000 000" },
        MX: { label: "RFC", placeholder: "XXXX000000XXX" },
        AR: { label: "CUIT", placeholder: "00-00000000-0" },
        CL: { label: "RUT", placeholder: "00.000.000-0" },
        JP: { label: "My Number", placeholder: "0000 0000 0000" },
        SG: { label: "NRIC / FIN", placeholder: "S0000000A" },
        AE: { label: "Emirates ID", placeholder: "000-0000-0000000-0" },
        CH: { label: "AHV / AVS Number", placeholder: "756.0000.0000.00" },
        NL: { label: "BSN", placeholder: "123456789" },
      },
      genericDocument: { label: "Tax ID / National ID", placeholder: "" },

      // regional labels that vary by country (postal code and state/
      // province); BR and US have their own, the rest use the default
      postalLabels: { BR: "CEP", US: "ZIP code" },
      postalLabelDefault: "Postal code",
      regionLabelBR: "State",
      regionLabelDefault: "State / Province / Region",
      selectState: "Select",

      errors: {
        fullName: "Enter your full name.",
        dob: "Invalid date, or you must be 18 or older.",
        email: "Invalid email.",
        phone: "Invalid phone number.",
        street: "Enter the street.",
        number: "Enter the number.",
        neighborhood: "Enter the neighborhood.",
        city: "Enter the city.",
        country: "Select a country.",
        document: (label: string) => `Invalid ${label}.`,
        postalCode: (label: string) => `Invalid ${label}.`,
        region: (label: string) => `Enter the ${label}.`,
      },
    },

    investorProfile: {
      title: "Investor profile",
      intro:
        "Equivalent to Brazil's API (Investor Profile Assessment) required by the CVM. In production, this assessment would be mandatory before trading, and registration is only complete after answering it — here, since this is a demo, the rest of the site remains accessible.",
      questionCounter: (current: number, total: number) =>
        `Question ${current} of ${total}`,
      back: "Back",
      next: "Next",
      seeResult: "See result",
      assessedOn: (date: string) => `Assessed on ${date}`,
      whatItMeans: "What this profile means",
      riskReaction: "Reaction to risk and volatility",
      assetClasses: "Most suitable asset classes",
      disclaimer:
        "Illustrative result. This does not constitute investment advice or replace the investor profile assessment required by regulation.",
      retake: "Retake assessment",
      // market (CVM) naming
      categories: {
        conservador: {
          label: "Conservative",
          summary: "Prioritizes capital preservation and predictability, with low tolerance for losses.",
          riskReaction: "Tends to react to sharp drops by quickly reducing exposure, even if it means taking a loss.",
          assetClasses: "Best suited to stablecoins, tokenized fixed income, and low-volatility assets.",
        },
        moderado: {
          label: "Moderate",
          summary:
            "Seeks a balance between growth and safety, accepting moderate fluctuations for better returns than fixed income.",
          riskReaction:
            "Usually tolerates temporary drops without panicking, but reassesses the strategy if volatility persists.",
          assetClasses:
            "Best suited to a diversified mix combining tokenized ETFs, stocks, and a smaller allocation to crypto.",
        },
        arrojado: {
          label: "Aggressive",
          summary: "Prioritizes maximizing long-term returns and accepts high volatility as part of the process.",
          riskReaction:
            "Tends to hold or even increase positions during drops, trusting a recovery within the investment horizon.",
          assetClasses:
            "Best suited to greater exposure to growth stocks and crypto assets, with more concentrated positions.",
        },
      },
      // the options are in the order of the weights in investor-profile.ts
      questions: {
        objetivo: {
          prompt: "What is the main goal of your investment?",
          options: [
            "Preserve the capital I already have",
            "Supplement income with predictability",
            "Balanced growth over the medium term",
            "Maximize return, accepting fluctuations",
          ],
        },
        horizonte: {
          prompt: "How long do you plan to hold this investment?",
          options: ["Less than 1 year", "1 to 3 years", "3 to 5 years", "More than 5 years"],
        },
        experiencia: {
          prompt: "What is your experience with stocks and crypto assets?",
          options: [
            "Never invested in stocks or crypto",
            "Invested in stocks, but not crypto",
            "Invested in stocks and crypto occasionally",
            "Actively invest in stocks and crypto for years",
          ],
        },
        "percentual-patrimonio": {
          prompt: "What percentage of your wealth do you plan to invest?",
          options: ["Up to 10%", "10% to 30%", "30% to 60%", "More than 60%"],
        },
        "renda-mensal": {
          prompt: "What is your approximate monthly income?",
          options: ["Up to 2 minimum wages", "2 to 5 minimum wages", "5 to 15 minimum wages", "More than 15 minimum wages"],
        },
        "reserva-emergencia": {
          prompt: "What does your emergency fund look like?",
          options: [
            "I don't have an emergency fund",
            "Covers less than 3 months of expenses",
            "Covers 3 to 6 months of expenses",
            "Covers more than 6 months of expenses",
          ],
        },
        "reacao-queda": {
          prompt: "If your portfolio dropped 20% in a month, what would you do?",
          options: [
            "Sell everything to avoid further losses",
            "Sell part of it to reduce risk",
            "Hold the position and wait for a recovery",
            "Take the opportunity to buy more",
          ],
        },
        "tolerancia-risco": {
          prompt: "How would you describe your risk tolerance?",
          options: [
            "None — I don't accept losing invested money",
            "Low — I accept small fluctuations",
            "Moderate — I accept temporary losses for higher returns",
            "High — I seek returns even with risk of significant losses",
          ],
        },
      },
    },

    wallet: {
      title: "Wallet",
      subtitle:
        "Connect a real wallet (MetaMask, Sepolia testnet) to link it to your profile. Read-only — no on-chain transaction happens here.",
    },
  },

  docs: {
    metaTitle: "Docs & FAQs — Niara",
    metaDescription:
      "Niara's institutional documentation: what it is, how tokenization works, issuer cashback, revenue model, and technology.",
    heading: "Documentation",
    subheading:
      "What Niara is, how tokenization works, and what stage the project is at today.",
    navAriaLabel: "Documentation navigation",

    sections: {
      whatIs: "What is Niara",
      tokenization: "How tokenization works",
      cashback: "Issuer cashback",
      revenue: "Revenue model",
      technology: "Technology",
      faq: "FAQ",
    },

    whatIs:
      "Niara is a self-custody exchange for tokenized securities: your assets stay in your own wallet, and Niara never holds them. A company creates its own token from its own wallet, and that token is the security itself: equity, fixed income or credit. Niara approves every listing. Orders are matched off-chain and each match settles on-chain. Today it runs only on public test networks, with test tokens that have no real value.",

    tokenizationSteps: [
      {
        title: "Direct issuance",
        text: "The company creates the token from its own wallet. The token is the security, not a receipt for something kept elsewhere.",
      },
      {
        title: "Direct listing of businesses and companies",
        text: "The company that issued the asset asks Niara to list it. Niara approves every listing, and the asset can be traded only after that. Niara controls what is listed, not who holds it.",
      },
      {
        title: "Off-chain matching",
        text: "You sign an order with your wallet, and Niara's order engine matches it with another one. Your tokens stay in your wallet until a match settles.",
      },
      {
        title: "On-chain settlement",
        text: "A settlement operator sends each match to the contract, which exchanges the tokens and the USDT in a single transaction. If any part fails, nothing moves.",
      },
    ],

    cashback:
      "20% of the trading fee goes back to the company that issued the traded asset. The contract credits it in USDT when an eligible trade settles, and the company withdraws it. The listing fee earns no cashback, and neither do currency trades. This is what sets Niara apart for companies: when their asset trades, they earn a part of the fee.",

    revenueItems: [
      {
        title: "Trading fee",
        text: "0.1% to 0.5% of each trade, in USDT, paid by whoever receives USDT (the seller, in the order book). The contracts cap it at 0.5%.",
      },
      {
        title: "Listing fee",
        text: "0.1% to 1% of the issuer's valuation, in USDT, paid by the company once per listing. The contracts cap it at 1%.",
      },
    ],

    technology:
      "Niara has contracts for Solana and for EVM networks. Orders are messages you sign with your wallet; Niara's order engine, which is centralized by design, matches them off-chain, and each match settles on-chain in a single transaction. The settlement operator that sends it is run by Niara and is a trusted party until the contracts verify signed orders themselves. Equity trades in an order book. Fixed income, credit and currency are designed for peer-to-peer deals, with an escrow contract for each one. In the long run, the vision is a dedicated blockchain (L1) for tokenized assets.",
    technologyNoteLabel: "Current stage:",
    technologyNote:
      "public test networks only (Solana devnet, Base Sepolia, Robinhood Chain testnet and Tempo testnet). There are no contracts in production on mainnet, no published security audit and no regulatory authorization at this time.",

    faqTitle: "Frequently asked questions",

    faqItems: [
      {
        question: "What is a tokenized asset?",
        answer:
          "On Niara, it is a security that exists as a token: equity, fixed income or credit. The company that issues it creates the token from its own wallet, and the token is the instrument itself, not a receipt for something kept elsewhere.",
      },
      {
        question: "Who holds my tokens?",
        answer:
          "You do, in your own wallet. Niara never holds them. To sell or buy in the order book, you approve the exact amount your open orders need, and the contract can move it only to settle your trades.",
      },
      {
        question: "What do I have to trust Niara with?",
        answer:
          "Three things: which assets are listed, how orders are matched, and the settlement operator, which sends matched trades to the contract. The operator is a trusted party until the contracts verify signed orders on-chain.",
      },
      {
        question: "Do I need a wallet to trade?",
        answer:
          "Yes, a self-custody wallet for the network you choose: Solana devnet or one of the three EVM test networks. You connect it on the Trade page and use test tokens.",
      },
      {
        question: "What are the fees?",
        answer:
          "There are two, both in USDT: a trading fee of 0.1% to 0.5% of each trade, and a listing fee of 0.1% to 1% of the issuer's valuation, paid once per listing. There is no fee for holding assets.",
      },
      {
        question: "How does a company list its asset on Niara?",
        answer:
          "The company creates its token from its own wallet and asks for a listing. Niara reviews the asset, and it can be traded only after Niara approves the listing. The pages for this are not on the site yet: use the Contact page to talk about a listing.",
      },
      {
        question: "What stage is the project at?",
        answer:
          "Niara is under development and runs on test networks. The Trade page is the real flow, with signed orders and on-chain settlement, using test tokens. The Exchange and Assets pages are demonstrations with simulated data, and they say so. Nothing here has real value.",
      },
    ],
  },

  contact: {
    metaTitle: "Contact — Niara",
    metaDescription: "Reach out to Niara for partnerships, asset issuance, or support.",
    heading: "Contact",
    subheading:
      "Partnerships, asset issuance, press, or support — pick a topic and tell us about it.",
    directTitle: "Get in touch directly",

    form: {
      nameLabel: "Name",
      emailLabel: "Email",
      interestLabel: "Type of inquiry",
      messageLabel: "Message",
      interestOptions: ["Issuing company", "Investor", "Press", "Support", "Other"],
      nameError: "Enter your name.",
      emailError: "Enter an email address.",
      emailInvalid: "Invalid email format.",
      messageError: "Write a message.",
      disclaimer: (email: string) =>
        `There's no automatic sending yet — submitting will open your default email client with the message pre-filled to ${email}.`,
      submit: "Open email",
      subjectPrefix: (interest: string, name: string) =>
        `[Niara] Contact — ${interest} — ${name}`,
      body: (name: string, email: string, interest: string, message: string) =>
        `Name: ${name}\nEmail: ${email}\nType of inquiry: ${interest}\n\nMessage:\n${message}`,
    },
  },

  pilot: {
    metaTitle: "Wallet Pilot — Niara",
    metaDescription: "Technical pilot for real wallet connection on the Sepolia testnet.",
    heading: "Wallet connection pilot",
    subheading:
      "Real-independence pilot: connect a real wallet via MetaMask on Sepolia and sign real test transactions. Isolated environment — the rest of the site still uses simulated data.",
    bannerLabel: "Sepolia Testnet",
    bannerText:
      "Test network only. Tokens have no economic value. This is a technical demonstration environment, not a financial product.",
    connect: "Connect wallet",
    connecting: "Connecting…",
    disconnect: "Disconnect",
    switchNetwork: "Switch to Sepolia",
    switching: "Switching…",
    wrongNetwork: "Wrong network",
    rejected: "Connection request rejected.",
    panelTitle: "Connection details",
    addressLabel: "Address",
    chainIdLabel: "Chain ID",
    networkLabel: "Network",
    statusLabel: "Status",
    statusConnected: "Connected",
    statusDisconnected: "Not connected",
    notConnectedHint: "Connect your wallet to see the details here.",
  },

  web3: {
    balances: {
      title: "On-chain balances",
      badge: "Sepolia testnet — real",
      testnetNote:
        "Real balances read directly from the Sepolia testnet. These are test tokens with no economic value — not a price or market feed.",
      notConnected: "Connect your wallet to see on-chain balances.",
      wrongNetworkText:
        "These balances are read from the Sepolia testnet. Switch networks to see them.",
      retry: "Retry",
    },

    approve: {
      title: "Approve USDT spending",
      badge: "Real signed transaction — Sepolia",
      description:
        "This authorizes the NiaraSettlement contract to spend up to the amount you enter, from your mUSDT balance. This prepares settlement, which is a later step — no settlement happens here.",
      warning:
        "This is a REAL transaction on the Sepolia testnet: you will sign it with your wallet, it costs test gas, and it cannot be undone. The token has no economic value.",
      notConnected: "Connect your wallet to approve USDT spending.",
      wrongNetworkText:
        "Approving requires the Sepolia testnet. Switch networks before continuing.",
      spenderLabel: "Spender (NiaraSettlement)",
      tokenLabel: "Token (mUSDT)",
      amountLabel: "Amount to approve",
      balanceLabel: "Available balance",
      loadingTokenData: "Loading token data from Sepolia…",
      submit: "Approve USDT",

      errorEmpty: "Enter an amount.",
      errorInvalid: "Enter a valid positive number.",
      errorZero: "Amount must be greater than zero.",
      errorExceedsBalance: "Amount exceeds your available mUSDT balance.",
      errorTooManyDecimals: "Too many decimal places for this token.",

      statusAwaitingSignature: "Waiting for your signature in MetaMask…",
      statusAwaitingConfirmation: "Transaction sent. Waiting for on-chain confirmation…",
      statusConfirmed: "Approval confirmed on-chain.",
      statusReverted: "The transaction was reverted on-chain — the approval did not take effect.",
      statusRejected: "You rejected the signature request in your wallet. No transaction was sent.",
      statusInsufficientFunds:
        "Insufficient Sepolia ETH to pay for gas. Get test ETH from a faucet and try again.",
      statusReceiptError:
        "Could not confirm the transaction status. Check the hash on Etherscan.",
      statusGenericError: "The transaction failed. Check the details on Etherscan.",

      hashLabel: "Transaction hash",
      viewOnEtherscan: "View on Etherscan",
      currentAllowanceLabel: "Current on-chain allowance",
      tryAgain: "Try again",
      newApproval: "New approval",
    },
  },

  styleguide: {
    title: "Niara — Style Guide",
    subtitle: "Internal reference for design tokens. Not marketing content.",
    surfaces: "Colors — Surfaces",
    text: "Colors — Text",
    accent: "Colors — Accent",
    semantic: "Colors — Semantic",
    typography: "Typography",
    typographyBody:
      "This paragraph uses Inter, the default body font. It's the family used for interface, long-form text, and general site content — legible at any size.",
    primaryGradient: "primary gradient",
    buttonsLinks: "Buttons and links",
    primaryButton: "Primary button",
    secondaryButton: "Secondary button",
    featuredLink: "Featured link",
    cards: "Cards",
    surfaceCardTitle: "bg-surface",
    surfaceCardText: "Default card over the base background, used for panels and content blocks.",
    elevatedCardTitle: "bg-elevated",
    elevatedCardText: "Elevated card, used on hover or to highlight an element over bg-surface.",
    niaOrb: "Nia-ORB",
    niaOrbText: "Icon for 16 to 48 px, animated drawing for larger sizes. The files are in design/.",
  },
} as const;

/** The same keys and the same parameters, with any text in them. */
type Translated<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Translated<R>
    : T extends object
      ? { readonly [K in keyof T]: Translated<T[K]> }
      : T;

/** `lang` says which language the copy is in, so numbers and dates can follow it. */
export type Dictionary = Translated<typeof copy> & { readonly lang: Lang };

export const en: Dictionary = { ...copy, lang: "en" };

/** A text kept in state: it is written when it is shown, in the language of the page then. */
export type Message = (dict: Dictionary) => string;
