import { ConnectWallet } from "@/components/web3/ConnectWallet";
import { TokenBalances } from "@/components/web3/TokenBalances";
import { getDict } from "@/lib/i18n/server";

export async function WalletSection() {
  const dict = await getDict();
  return (
    <section id="wallet" aria-labelledby="wallet-heading" className="scroll-mt-24">
      <h2 id="wallet-heading" className="font-display text-xl text-text-primary">
        {dict.profile.wallet.title}
      </h2>
      <p className="mt-1 text-xs text-text-secondary">{dict.profile.wallet.subtitle}</p>

      <div className="mt-6 rounded-lg border border-border bg-bg-surface p-6">
        <ConnectWallet />
      </div>

      <div className="mt-6">
        <TokenBalances />
      </div>
    </section>
  );
}
