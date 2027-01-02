"use client";

// Real terminal on testnet. DOM order = mobile order (single column):
// listing, chart, book, ticket, trade history, your orders. On desktop,
// wide column on the left (chart, history, orders), narrow one on the right.

import { CHAINS } from "@/lib/exchange/chains";
import { CHAIN_LABEL } from "@/lib/exchange/config";
import { TestnetBanner } from "@/components/web3/TestnetBanner";
import { evmNetworkName } from "@/lib/web3/config";
import { useConnection } from "wagmi";
import { useDict } from "@/context/LanguageContext";
import { NetworkWalletBar } from "./NetworkWalletBar";
import { ListingsPanel } from "./ListingsPanel";
import { OrderBookPanel } from "./OrderBookPanel";
import { OrderTicket } from "./OrderTicket";
import { PriceChart } from "./PriceChart";
import { TradeHistory } from "./TradeHistory";
import { YourOrders } from "./YourOrders";
import { TradeProvider, useTrade } from "./TradeContext";

function Banner() {
  const dict = useDict();
  const { chain, wallet } = useTrade();
  const evm = useConnection();
  let network = CHAIN_LABEL[chain];
  // EVM: also shows the network the wallet is on, if it differs.
  if (CHAINS[chain].kind === "evm" && evm.isConnected && evm.chainId !== CHAINS[chain].evmChainId) {
    const actual = evm.chainId === undefined ? null : (evmNetworkName(evm.chainId) ?? dict.testnet.unknownNetwork(evm.chainId));
    if (actual) network = `${network} — ${dict.testnet.walletOn(actual)}`;
  }
  return <TestnetBanner network={network} wallet={wallet} />;
}

function Layout() {
  return (
    <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,2fr)_380px]">
      <div className="lg:col-start-2 lg:row-start-1">
        <ListingsPanel />
      </div>
      <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <PriceChart />
      </div>
      <div className="min-h-[240px] lg:col-start-2 lg:row-start-2">
        <OrderBookPanel />
      </div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-3">
        <OrderTicket />
      </div>
      <div className="lg:col-start-1 lg:row-start-3">
        <TradeHistory />
      </div>
      <div className="min-h-[240px] lg:col-start-1 lg:row-start-4">
        <YourOrders />
      </div>
    </div>
  );
}

/** `unlistedMarket`: a market the visitor asked for that Niara does not list. */
export function ExchangeTerminal({ initialAsset, unlistedMarket }: { initialAsset?: string; unlistedMarket?: string }) {
  const dict = useDict();
  return (
    <TradeProvider initialAsset={initialAsset}>
      <div className="flex min-h-[70vh] flex-col bg-bg-base">
        <Banner />
        {unlistedMarket && (
          <div role="note" className="border-b border-border bg-bg-elevated px-4 py-3 sm:px-6">
            <div className="mx-auto w-full max-w-[1600px]">
              <p className="font-semibold text-text-primary">{dict.trade.marketNotListed(unlistedMarket)}</p>
              <p className="mt-0.5 text-sm text-text-secondary">{dict.trade.marketNotListedDetail(unlistedMarket)}</p>
            </div>
          </div>
        )}
        <NetworkWalletBar />
        <p className="mx-auto w-full max-w-[1600px] px-4 pt-3 text-xs text-text-muted sm:px-6">{dict.trade.flowNote}</p>
        <Layout />
      </div>
    </TradeProvider>
  );
}
