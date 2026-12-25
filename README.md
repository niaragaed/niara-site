This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Dependency audit

Run both before every release. Each must report **0 vulnerabilities**:

```bash
npm run audit:prod   # npm audit --omit=dev --audit-level=low
npm run audit:all    # npm audit --audit-level=low, dev dependencies included
```

They ask the npm registry, so they need the network and are not part of `npm test`. Fix what they report with an upgrade or a narrow entry in `overrides`, never with `npm audit fix --force`, an ignore list or a higher `--audit-level`.

After any change to the lockfile, `npm ci` must pass with **both** npm 10.9.9 and npm 11 (they resolve optional peers differently), and `npm ls --all` must report nothing `invalid`.

Why each entry of `overrides` exists, and when to drop it:

| Entry | Why | Drop it when |
|---|---|---|
| `jayson` 5 | `@solana/web3.js` 1.x asks for jayson 4, which brings vulnerable `stream-json` and `uuid`. | `@solana/web3.js` 1.x asks for jayson 5, or the site leaves 1.x. |
| `es-toolkit@^1` | WalletConnect pins 1.44.0 and 1.45.1, vulnerable below 1.53.1. | Every `@walletconnect/core` and `universal-provider` in the tree asks for 1.53.1 or later. |
| `semver` under `@reown/appkit` | Pinned to 7.7.2, vulnerable below 7.8.6. | `@reown/appkit` asks for 7.8.6 or later. |
| `zod` 4 under `@reown/appkit-wallet` | Pinned to 3.22.4, vulnerable below 4.6.6. The package uses zod only for the messages of Reown's embedded email/social wallet, which this site does not load. | `@reown/appkit-wallet` asks for 4.6.6 or later. |
| `utf-8-validate` 6 under the `ws` of `jayson` and `@walletconnect/jsonrpc-ws-connection` | Not a vulnerability. Those two copies of `ws` 7 name `utf-8-validate` 5 as an optional peer, but the tree has 6 (from `rpc-websockets`), and npm 10 then refuses the lockfile. | The package that asks for `ws` 7 moves to `ws` 8 (each entry on its own). |
| `@base-org/account` 2.4.0 | Not a vulnerability. `@reown/appkit-utils` pins 2.4.0, but the optional peer of `@wagmi/connectors` asks for `^2.5.1`, and npm 10 then refuses the lockfile. The site does not use wagmi's Base Account connector. | `@reown/appkit-utils` asks for 2.5.1 or later. |

`test/deps/` loads these packages and checks them: the zod schemas against verdicts recorded with zod 3, and a real `Connection` over jayson 5. After `npm run build`, `npm run test:csp` checks the CSP nonce and the security headers on every page.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
