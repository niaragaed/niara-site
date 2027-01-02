"use client";

import { useConnection } from "wagmi";
import { sepolia } from "wagmi/chains";
import { useDict } from "@/context/LanguageContext";
import type { Dictionary } from "@/lib/i18n/en";

function networkName(chainId: number | undefined, { pilot }: Dictionary) {
  if (chainId === undefined) return "—";
  if (chainId === sepolia.id) return sepolia.name;
  return `${pilot.wrongNetwork} (${chainId})`;
}

export function ConnectionPanel() {
  const dict = useDict();
  const connection = useConnection();

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    {
      label: dict.pilot.statusLabel,
      value: connection.isConnected ? dict.pilot.statusConnected : dict.pilot.statusDisconnected,
    },
    {
      label: dict.pilot.addressLabel,
      value: connection.address ?? "—",
      mono: true,
    },
    {
      label: dict.pilot.chainIdLabel,
      value: connection.chainId?.toString() ?? "—",
      mono: true,
    },
    {
      label: dict.pilot.networkLabel,
      value: connection.isConnected ? networkName(connection.chainId, dict) : "—",
    },
  ];

  return (
    <div className="rounded-lg border border-border bg-bg-surface p-4 sm:p-6">
      <h2 className="font-display text-sm text-text-primary">{dict.pilot.panelTitle}</h2>

      <dl className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 text-sm">
            <dt className="text-text-muted">{row.label}</dt>
            <dd
              className={
                row.mono
                  ? "font-mono tabular-nums text-text-primary break-all text-right"
                  : "text-text-primary text-right"
              }
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {!connection.isConnected && (
        <p className="mt-4 text-xs text-text-muted">{dict.pilot.notConnectedHint}</p>
      )}
    </div>
  );
}
