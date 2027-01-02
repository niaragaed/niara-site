# The languages of the site

The interface is in English and Brazilian Portuguese. English is the default, and it is what a
first visit always gets, whatever language the browser asks for. The visitor changes it with the
EN / PT switch, and the cookie `niara_ui_lang` keeps the choice for a year.

- The list of languages is in `src/lib/i18n/languages.ts`, and nowhere else.
- The copy is in `src/lib/i18n/en.ts` and `pt.ts`; the landing page's is in `landing.en.ts` and
  `landing.pt.ts`. A key missing in one of them does not compile.
- Code, comments, docs and commits are in English only.
- The crash page (`src/app/global-error.tsx`) shows both languages: it replaces the whole
  document, and cannot know which one was chosen.

## Numbers, money and dates

They follow the language, never the currency (`src/lib/i18n/format.ts`).

| | English | Portuguese |
|---|---|---|
| Money | `US$ 1,234.50 USDT` | `US$ 1.234,50 USDT` |
| Quantity | `1,234.5` | `1.234,5` |
| Percentage | `0.5%` | `0,5%` |
| Date | `08/09/2026` | `09/08/2026` |

## Amounts a person types

`src/lib/i18n/amount.ts` reads them. The same text never means two amounts: what one language
reads as a thousand and the other as one is refused in both, with the two ways to type it.

| Typed | English | Portuguese |
|---|---|---|
| `1000` | 1000 | 1000 |
| `1,000` | refused: 1000 or 1.000? | refused: 1000 or 1,000? |
| `1.000` | refused: 1000 or 1.000? | refused: 1000 or 1,000? |
| `1,234.56` | 1234.56 | refused: the comma is the decimal sign |
| `1.234,56` | refused: the point is the decimal sign | 1234.56 |
| `0.5` | 0.5 | refused |
| `0,5` | refused | 0.5 |
| `1,000,000` | 1000000 | refused |
| `1.000.000` | refused | 1000000 |

When the language changes, an amount already typed is rewritten in the new one: `2.5` becomes
`2,5`. A text that could not be read is left as it was, and stays refused.

## What is never translated

What a wallet signs: the order, the cancellation and the approval. The order service rebuilds the
order's text byte by byte, so one changed letter makes the signature useless. Its meaning is shown
beside it, outside the signed text. The same goes for a text that only exists in English, such as
an error detail from the order service or a wallet: in Portuguese it is announced as
"Detalhe técnico, em inglês".

## Glossary

One term for one thing, on every page. `test/i18n/dictionary.test.ts` checks most of it.

### Trading

| English | Portuguese | Note |
|---|---|---|
| order book, book | livro de ofertas, livro | never "livro de ordens" or "book" |
| limit order | ordem limitada | |
| market order | ordem a mercado | never "ordem de mercado" |
| limit price, cap | preço limite | |
| bid, ask | oferta de compra, oferta de venda | |
| buy, sell | comprar, vender | |
| trade (noun) | negócio | |
| trade (verb), Trade page | negociar, página Negociar | |
| match | cruzamento; cruzar | two orders that met, not yet settled |
| fill | execução; executar | how much of one order was matched |
| settle, settlement | liquidar, liquidação | |
| settlement operator | operador de liquidação | |
| order service | serviço de ordens | the program this site talks to |
| order engine | motor de ordens | the part that matches |
| expiry | vencimento; vencer | |
| good till cancelled (GTC) | válida até ser cancelada (GTC) | |
| immediate or cancel (IOC) | imediata ou cancelada (IOC) | |
| iceberg, maker, taker, spread, slippage, candle | the same words | what Brazilian traders say |
| lot | lote | |
| order value | valor da ordem | |
| depth | profundidade | |
| stale order | ordem descoberta | the approval or the balance no longer covers it |
| trading fee | taxa de negociação | |
| listing fee | taxa de listagem | |
| issuer cashback | cashback do emissor | |
| futures | futuros | |

### Assets

| English | Portuguese | Note |
|---|---|---|
| tokenized security | valor mobiliário tokenizado | |
| equity | participação societária | "patrimônio" in "total equity" of a portfolio |
| fixed income, credit | renda fixa, crédito | |
| issuer | emissor; empresa emissora | |
| listing | listagem | never "listing" |
| issuer's valuation | valor de avaliação do emissor | |
| portfolio | portfólio | never "carteira", which is the wallet |
| holdings | posições | |
| stocks | ações | |
| crypto | criptoativos | |
| profit/loss | lucro/prejuízo | |

### Wallets and networks

| English | Portuguese | Note |
|---|---|---|
| self-custody | autocustódia | the only custody Niara talks about |
| wallet | carteira | "Niara Wallet" is a name |
| hardware wallet | carteira de hardware | |
| device | aparelho | never "dispositivo" |
| network | rede | |
| test network, testnet | rede de teste, testnet | |
| mainnet | rede principal | |
| approval, allowance | aprovação | |
| spender | endereço autorizado, contrato autorizado | |
| vault (of the program) | cofre do programa | |
| sign, signature | assinar, assinatura | |
| reject (in the wallet) | recusar | |
| recovery phrase | frase de recuperação | |
| on-chain, off-chain, token, hash, nonce, gas, passkey | the same words | |
| explorer | explorador | |
| escrow | contrato de garantia (escrow) | |

### The site

| English | Portuguese | Note |
|---|---|---|
| Exchange (the product) | Exchange | feminine: "a Exchange da Niara" |
| Exchange (currency page) | Câmbio | |
| Assets, Profile, About, Contact | Ativos, Perfil, Sobre, Contato | |
| SMEs | PMEs | |
| demo | demonstração | |
| coming soon | em breve | |
| try again, retry | tentar de novo | |
| instant payment | pagamento instantâneo | no brand name |

### How it is written

- The visitor is "você", and the text is direct: "Digite", "Confira", "Tente de novo".
- Short sentences. A colon or a full stop instead of a dash.
- "Recusado" for what the person refused in the wallet, "falhou" for what broke.
- What is not built says so: "planejado", "ainda não". No promise and no date.
- "AI agents" stays in English in the landing page's first line, as its brief fixed it. Anywhere
  else it is "agentes de IA".
