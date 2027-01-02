// A made-up exchange for the checks of /trade: the order service, the database, the RPCs of
// Solana and Base and one wallet, all answered here. The addresses, the key, the nonce and the
// clock are those of the engine's vectors (test/exchange/intents.test.ts), so what the wallet is
// asked to sign can be compared with them byte by byte. Nothing leaves the machine.
import { readFileSync } from "node:fs";
import { signAsync } from "@noble/ed25519";
import { base58 } from "@scure/base";
import { decodeFunctionData, encodeFunctionResult, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { BUILD_ENV } from "../../scripts/build-env.mjs";
import { WALLET } from "./lib.mjs";

/** An order for one day placed now expires when the vectors' orders do. */
const NOW = 1_800_000_000;
const SOLANA_KEY = new Uint8Array(32).fill(7);
const SOLANA_WALLET = "GmaDrppBC7P5ARKV8g3djiwP89vz1jLK23V2GBjuAEGB";
const SOLANA_ASSET = "8qbHbw2BbbTHBW1sbeqakYXVKRQM8Ne7pLK7m6CVfeR";
const SOLANA_NONCE = "0123456789abcdef0123456789abcdef";
const EVM = privateKeyToAccount(`0x${"11".repeat(32)}`);
const EVM_ASSET = "0x000000000000000000000000000000000000e001";
const EVM_NONCE = "fedcba9876543210fedcba9876543210";
const SETTLEMENT = { "solana-devnet": BUILD_ENV.NEXT_PUBLIC_SOLANA_DEVNET_PROGRAM_ID, "base-sepolia": BUILD_ENV.NEXT_PUBLIC_BASE_SEPOLIA_SETTLEMENT };
const USDT = { "solana-devnet": BUILD_ENV.NEXT_PUBLIC_SOLANA_DEVNET_USDT_MINT, "base-sepolia": BUILD_ENV.NEXT_PUBLIC_BASE_SEPOLIA_USDT };

const source = readFileSync(new URL("../exchange/intents.test.ts", import.meta.url), "utf8");
/** One of the engine's vectors, by its name in the test file. */
export function vector(name) {
  const value = source.match(new RegExp(`\\b${name}:\\s*"([^"]+)"`))?.[1];
  if (!value) throw new Error(`test/exchange/intents.test.ts has no vector ${name}`);
  return value;
}

const iso = (secondsAgo) => new Date((NOW - secondsAgo) * 1000).toISOString();

function orderService(chain, path) {
  const solana = chain === "solana-devnet";
  const [asset, lot] = solana ? [SOLANA_ASSET, "1000000"] : [EVM_ASSET, "1000000000000000000"];
  const lots = (n) => (BigInt(n) * BigInt(lot)).toString();
  const order = {
    id: "order-open", seq: 2, chain, asset, wallet: solana ? SOLANA_WALLET : EVM.address, side: solana ? "buy" : "sell", quantity: lots(5), lotSize: lot, limitPrice: "25000000",
    paymentAsset: USDT[chain], nonce: solana ? SOLANA_NONCE : EVM_NONCE, expiresAt: NOW + 86_400, timeInForce: "GTC", displayQuantity: null, visibleQuantity: null,
    filledQuantity: "0", remaining: lots(5), settledQuantity: "0", releasedQuantity: "0", voidedQuantity: "0", status: "open", cancelReason: null, createdAt: iso(3_600),
  };
  const filled = { ...order, id: "order-filled", seq: 1, quantity: lots(1_200), limitPrice: "1234500000", nonce: "a".repeat(32), filledQuantity: lots(1_200), remaining: "0", settledQuantity: lots(1_200), status: "filled", createdAt: iso(90_000) };
  const match = {
    id: "match-1", matchId: "match-1", sequence: 1, chain, asset, paymentAsset: USDT[chain], buyOrderId: "order-filled", sellOrderId: "other", makerOrderId: "other", orderId: "order-filled",
    takerSide: "buy", side: order.side, role: "taker", quantity: lots(1_200), lotSize: lot, price: "1234500000", paymentAmount: "1481400000000", expiresAt: NOW, matchedAt: iso(89_000), status: "settled",
    settlement: { status: "confirmed", attempts: 1, txHash: "5xis", error: null, settledAt: iso(88_900) },
  };
  const trades = Array.from({ length: 30 }, (_, i) => ({
    matchId: `trade-${i}`, sequence: 30 - i, price: String(1_234_500_000 + ((i * 37) % 11) * 2_500_000), quantity: lots(1 + ((i * 7) % 1_300)), lotSize: lot, paymentAmount: "1",
    takerSide: i % 3 ? "buy" : "sell", matchedAt: iso(900 * i + 60), settledAt: iso(900 * i), txHash: `5xis${i}`,
  }));
  if (path === "/v1/markets") {
    const markets = (id) => ({
      id, kind: id === "solana-devnet" ? "solana" : "evm", caip2: "", evmChainId: null, settlementProgram: SETTLEMENT[id], quoteAsset: { asset: USDT[id], assetDecimals: 6, symbol: "USDT", name: "USDT" },
      minOrderNotional: "1000000", maxIntentValiditySecs: 2_592_000, ordersAccepted: true, settlementEnabled: true,
      markets: [{ asset: id === "solana-devnet" ? SOLANA_ASSET : EVM_ASSET, symbol: "XIS3", name: "Xis", assetDecimals: id === "solana-devnet" ? 6 : 18, lotSize: id === "solana-devnet" ? "1000000" : "1000000000000000000", status: "approved" }],
    });
    return { testnet: true, chains: [markets("solana-devnet"), markets("base-sepolia")] };
  }
  if (path === "/v1/orders") return { orders: [order, filled], next: null };
  if (path === "/v1/orders/order-filled") return { order: filled, matchIds: ["match-1"], matches: [match] };
  if (path.startsWith("/v1/orders/order-open")) return { order, matchIds: [], matches: [] };
  if (path === "/v1/matches") return { matches: [match], next: null };
  if (path.startsWith("/v1/trades/")) return { trades, next: null };
  return null;
}

/** The two tables the site reads from the database. */
function database(chain, path) {
  const solana = chain === "solana-devnet";
  const lot = solana ? "1000000" : "1000000000000000000";
  if (path.endsWith("/listings")) return [{ chain_id: chain, asset: solana ? SOLANA_ASSET : EVM_ASSET, issuer: solana ? SOLANA_WALLET : EVM.address, asset_class: "equity", status: "approved", cashback_eligible: true, asset_decimals: solana ? 6 : 18, lot_size: lot, tx_hash: null }];
  const level = (side, price, lots, orders) => ({ side, price: String(price), quantity: (BigInt(lots) * BigInt(lot)).toString(), orders, lot_size: lot });
  return [level("sell", 1_245_250_000, 1_250, 3), level("sell", 1_240_000_000, 48, 1), level("buy", 1_234_500_000, 12_400, 12), level("buy", 1_230_000_000, 7, 1)];
}

function solanaRpc({ method, params }) {
  if (method === "getGenesisHash") return "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
  if (method !== "getAccountInfo") return null;
  const account = (owner, data) => ({ context: { slot: 1 }, value: { lamports: 1, owner, executable: false, rentEpoch: 0, space: 200, data } });
  if (params[1].encoding !== "jsonParsed") {
    const config = Buffer.alloc(173);
    config.set([155, 12, 170, 224, 30, 250, 204, 130]);
    config.set(base58.decode(USDT["solana-devnet"]), 8 + 4 * 32);
    config.writeUInt16LE(50, 168);
    config.writeUInt16LE(2_000, 170);
    return account(SETTLEMENT["solana-devnet"], [config.toString("base64"), "base64"]);
  }
  const parsed = (type, info) => account("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb", { program: "spl-token-2022", space: 200, parsed: { type, info } });
  if (params[0] === USDT["solana-devnet"] || params[0] === SOLANA_ASSET) {
    return parsed("mint", { decimals: 6, extensions: [{ extension: "tokenMetadata", state: params[0] === SOLANA_ASSET ? { name: "Xis", symbol: "XIS3" } : { name: "USDT", symbol: "USDT" } }] });
  }
  return parsed("account", { tokenAmount: { amount: "1234567890000" }, state: "initialized" });
}

const ABI = parseAbi([
  "function decimals() view returns (uint8)", "function symbol() view returns (string)", "function name() view returns (string)", "function balanceOf(address) view returns (uint256)",
  "function allowance(address, address) view returns (uint256)", "function feeBps() view returns (uint16)", "function feeToken() view returns (address)", "function paused() view returns (bool)",
]);
function evmRpc({ method, params }) {
  if (method === "eth_chainId") return "0x14a34";
  if (method !== "eth_call") return "0x1";
  const { functionName } = decodeFunctionData({ abi: ABI, data: params[0].data });
  const isUsdt = params[0].to.toLowerCase() === USDT["base-sepolia"];
  const result = { decimals: isUsdt ? 6 : 18, symbol: isUsdt ? "USDT" : "XIS3", name: "Xis", balanceOf: 10n ** 24n, allowance: 0n, feeBps: 50, feeToken: USDT["base-sepolia"], paused: false }[functionName];
  return encodeFunctionResult({ abi: ABI, functionName, result });
}

/**
 * Everything above, for one page. `signed` fills with what the wallet is asked to sign: the
 * bytes in hex on Solana, the typed data on Base.
 */
export async function withExchange(page, chain = "solana-devnet") {
  const signed = [];
  await page.clock.setFixedTime(NOW * 1000);
  await page.context().route(/127\.0\.0\.1:8787\//, async (route) => {
    const request = route.request();
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, apikey, content-type, solana-client", "access-control-allow-methods": "*" };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/supabase/")) return route.fulfill({ headers, json: database(chain, pathname) });
    if (pathname === "/solana" || pathname === "/base") {
      const call = request.postDataJSON();
      return route.fulfill({ headers, json: { jsonrpc: "2.0", id: call.id, result: pathname === "/solana" ? solanaRpc(call) : evmRpc(call) } });
    }
    const answer = request.method() === "GET" ? orderService(chain, pathname) : null;
    return route.fulfill({ status: answer ? 200 : 503, headers, json: answer ?? { error: "unavailable" } });
  });
  await page.exposeFunction("niaraSignMessage", async (bytes) => {
    signed.push(Buffer.from(bytes).toString("hex"));
    return [...(await signAsync(Uint8Array.from(bytes), SOLANA_KEY))];
  });
  await page.exposeFunction("niaraSignTypedData", async (json) => {
    const { domain, types, primaryType, message } = JSON.parse(json);
    const signature = await EVM.signTypedData({ domain, types, primaryType, message });
    signed.push(signature);
    return signature;
  });
  await page.addInitScript(({ nonce, name, solana, evm }) => {
    const random = crypto.getRandomValues.bind(crypto);
    // The site's nonce is the only thing it draws 16 bytes for.
    crypto.getRandomValues = (array) => {
      if (!(array instanceof Uint8Array) || array.length !== 16) return random(array);
      array.set(nonce.match(/../g).map((byte) => parseInt(byte, 16)));
      return array;
    };
    const icon = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>";
    const account = { address: solana.address, publicKey: Uint8Array.from(solana.publicKey), chains: ["solana:devnet"], features: ["solana:signMessage", "solana:signTransaction"] };
    const wallet = {
      version: "1.0.0", name, icon, chains: ["solana:devnet"], accounts: [],
      features: {
        "standard:connect": { version: "1.0.0", connect: async () => ({ accounts: [account] }) },
        "standard:events": { version: "1.0.0", on: () => () => {} },
        "solana:signMessage": { version: "1.1.0", signMessage: async ({ message }) => [{ signedMessage: message, signature: Uint8Array.from(await window.niaraSignMessage([...message])) }] },
        "solana:signTransaction": { version: "1.0.0", supportedTransactionVersions: ["legacy", 0], signTransaction: async () => { throw Object.assign(new Error("User rejected the request."), { code: 4001 }); } },
      },
    };
    const register = (api) => api.register(wallet);
    window.addEventListener("wallet-standard:app-ready", (event) => register(event.detail));
    window.dispatchEvent(new CustomEvent("wallet-standard:register-wallet", { detail: register }));

    let granted = [];
    const provider = {
      request: async ({ method, params }) => {
        if (method === "eth_chainId") return "0x14a34";
        if (method === "eth_accounts") return granted;
        if (method === "eth_requestAccounts") return (granted = [evm]);
        if (method === "wallet_requestPermissions") {
          granted = [evm];
          return [{ parentCapability: "eth_accounts", caveats: [{ type: "restrictReturnedAccounts", value: [evm] }] }];
        }
        if (method === "eth_signTypedData_v4") return window.niaraSignTypedData(params[1]);
        throw Object.assign(new Error("User rejected the request."), { code: 4001 });
      },
      on() {},
      removeListener() {},
    };
    const detail = Object.freeze({ info: { uuid: "6f1c1f0e-0000-4000-8000-000000000002", name, rdns: "test.wallet", icon }, provider });
    const announce = () => window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail }));
    window.addEventListener("eip6963:requestProvider", announce);
    announce();
  }, { name: WALLET, nonce: chain === "solana-devnet" ? SOLANA_NONCE : EVM_NONCE, evm: EVM.address, solana: { address: SOLANA_WALLET, publicKey: [...base58.decode(SOLANA_WALLET)] } });
  return signed;
}
