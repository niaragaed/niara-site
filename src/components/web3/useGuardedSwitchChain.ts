"use client";

// "Switch to <network>" for an already connected EVM wallet, with the same timeout
// and visible error as the connect dialog (lib/web3/wallet-errors.ts): a wallet that
// ignores the request or does not support the network must not leave the button
// spinning forever.

import { useCallback, useState } from "react";
import { useConnection, useSwitchChain } from "wagmi";
import { useDict } from "@/context/LanguageContext";
import type { EvmChainId } from "@/lib/web3/config";
import { brandKey } from "@/lib/web3/wallet-brands";
import { SWITCH_TIMEOUT_MS, describeWalletError, withTimeout, type WalletErrorMessage } from "@/lib/web3/wallet-errors";

export function useGuardedSwitchChain() {
  const dict = useDict();
  const connection = useConnection();
  const { mutateAsync } = useSwitchChain();
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<{ cause: unknown; wallet: string | undefined; network: string } | null>(null);
  const walletName = connection.connector?.name;

  const switchTo = useCallback(
    async (chainId: EvmChainId, network: string) => {
      setPending(true);
      setFailure(null);
      try {
        await withTimeout(mutateAsync({ chainId }), SWITCH_TIMEOUT_MS);
      } catch (e) {
        setFailure({ cause: e, wallet: walletName, network });
      } finally {
        setPending(false);
      }
    },
    [mutateAsync, walletName],
  );

  const clearError = useCallback(() => setFailure(null), []);

  let error: WalletErrorMessage | null = null;
  if (failure) {
    const wallet = failure.wallet ?? dict.wallets.genericWallet;
    error = describeWalletError(failure.cause, { wallet, brand: brandKey(wallet), phase: "switch", network: failure.network }, dict);
  }

  return { switchTo, pending, error, clearError };
}
