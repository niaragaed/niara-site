// The interface copy in Brazilian Portuguese. The terms and their meaning are in
// docs/language.md: the same term for the same thing on every page. A key missing here does
// not compile.

import type { Dictionary } from "./en";
import { landingPt } from "./landing.pt";

const SIGNED_TX_REASONS: Readonly<Record<Parameters<Dictionary["trade"]["errors"]["signedTx"]>[0], string>> = {
  unreadable: "Não foi possível ler a transação devolvida.",
  version_changed: "A versão da transação mudou.",
  fee_payer_changed: "Quem paga a taxa da rede mudou.",
  blockhash_changed: "O blockhash recente foi trocado.",
  lookup_tables: "A transação usa tabelas de endereços, que este site não resolve.",
  extra_signers: "A transação passou a exigir outro número de assinaturas.",
  original_changed: "Uma instrução original sumiu ou foi alterada.",
  unknown_program: "A carteira acrescentou uma instrução de outro programa.",
  touches_token_accounts: "Uma instrução acrescentada mexe nas contas de token desta aprovação.",
  not_signed: "A transação voltou sem uma assinatura válida da sua carteira.",
};

export const pt: Dictionary = {
  lang: "pt",

  common: {
    amount: {
      ambiguous: (typed, low, high) => `“${typed}” pode ser lido de duas formas. Digite ${low} ou ${high}.`,
      otherLanguage: "Em português, a vírgula separa as casas decimais, e o ponto separa os milhares: 1.234,56.",
      invalid: "Digite só um número, por exemplo 1234,56.",
    },
    demoLabel: "Demonstração",
    createAccount: "Criar conta",
    siteDescription:
      "A Niara é uma exchange de valores mobiliários tokenizados, com autocustódia e listagem aprovada caso a caso. Ela roda em redes públicas de teste: tokens de teste, sem valor real.",
    disclaimer:
      "Este conteúdo é apenas informativo. Não é oferta, recomendação de investimento nem convite para comprar ou vender valores mobiliários. Projeto em desenvolvimento.",
    copyright: "© 2026 Niara",
    notFound: {
      title: "Página não encontrada",
      text: "Este endereço não existe, ou a página mudou de lugar.",
      home: "Ir para a página inicial",
    },
    error: {
      title: "Não foi possível mostrar esta página",
      text: "Algo falhou ao carregá-la. Se você tinha acabado de enviar uma ordem ou uma transação, confira em /trade antes de tentar de novo.",
      retry: "Tentar de novo",
    },
  },

  announcement: {
    text: "Niara — a exchange global de ativos tokenizados, 24 horas por dia. Em construção.",
    learnMore: "Saiba mais",
    dismiss: "Fechar o aviso",
  },

  nav: {
    language: "Idioma",
    trade: "Negociar",
    exchange: "Câmbio",
    assets: "Ativos",
    profile: "Perfil",
    about: "Sobre",
    docsLabel: "Documentação e dúvidas",
    docsDescription: "Conheça o produto, a tecnologia e o modelo de negócio da Niara.",
    contactLabel: "Contato",
    contactDescription: "Fale com a Niara sobre parcerias, emissão de ativos ou suporte.",
    mainAriaLabel: "Navegação principal",
    mobileAriaLabel: "Navegação no celular",
    footerAriaLabel: "Links do rodapé",
    openMenu: "Abrir o menu",
    closeMenu: "Fechar o menu",
    futures: "Futuros",
    register: "Register",
    smes: "PMEs",
    wallet: "Wallet",
    otherProducts: "Outros produtos da Niara",
    externalHint: "(abre outro site da Niara)",
  },

  futures: {
    metaTitle: "Futuros — Niara",
    metaDescription: "Os futuros na Niara estão planejados e não estão disponíveis.",
    heading: "Futuros",
    status: "Planejado — não disponível",
    body: [
      "A Niara não oferece futuros. Não há mercado futuro neste site: nenhum contrato, nenhum preço, nenhum livro de ofertas e nada para negociar.",
      "Os futuros estão nos planos da Niara, sem data de lançamento. Qualquer novidade será anunciada aqui primeiro, e nada poderá ser negociado antes disso.",
    ],
    cta: "Ir para o terminal de testnet",
  },

  wallets: {
    heading: "Use a Niara Wallet ou a carteira de autocustódia que preferir",
    close: "Fechar",
    connect: "Conectar carteira",
    connecting: "Conectando…",
    niaraWallet: "Niara Wallet",
    comingSoon: "Em breve",
    detected: "Detectadas neste navegador",
    noneDetected: "Nenhuma carteira se apresentou neste navegador. Instale uma das opções abaixo ou use uma carteira no celular.",
    genericWallet: "A carteira",
    mobile: "Carteira no celular",
    walletConnectName: "WalletConnect",
    walletConnectHint: "Leia um QR code com a carteira do seu celular",
    walletConnectOff: "O WalletConnect não está configurado nesta versão do site.",
    solanaMobile:
      "Solana no celular: abra este site no navegador interno da sua carteira (por exemplo, Phantom ou Solflare), onde ela é detectada diretamente.",
    getWallet: "Obter uma carteira",
    officialSite: "(site oficial, abre em uma nova aba)",
    hardware: "Carteiras de hardware",
    hardwareNote:
      "Ledger, Trezor e Tangem guardam suas chaves em um aparelho. Elas não se conectam direto a sites: pareie o aparelho com uma carteira de software (por exemplo, MetaMask, Rabby, Phantom ou Solflare, ou o aplicativo do próprio fabricante) e conecte essa carteira aqui ou pelo WalletConnect.",
    disclaimer:
      "Os links levam ao site oficial de cada fornecedor. A Niara não tem parceria com eles nem os recomenda. Instale carteiras só de fontes oficiais e nunca compartilhe sua frase de recuperação.",
    family: { evm: "EVM", solana: "Solana" },
    familiesAria: "Redes",
    connectOn: (wallet, network) => `Conectar ${wallet} na rede ${network}`,
    connectsOn: (network) => `Conecta na rede ${network}`,
    connectFamily: (wallet, family) => `Conectar ${wallet} para ${family}`,
    missingFamily: (family) => `Nenhum provedor ${family} detectado`,
    missingFamilyDetail: (wallet, family, network) =>
      `${wallet} não apresentou um provedor ${family} neste navegador, e a rede ${network} precisa de um. Ative ${family} em ${wallet} ou escolha outra carteira.`,
    waiting: (wallet) => `Aguardando ${wallet}…`,
    switchingTo: (network) => `Mudando para ${network}…`,
    connectedOther: (wallet, family, network) =>
      `${wallet} está conectada para ${family}. Esta página está na rede ${network}: selecione uma rede ${family} para usá-la.`,
    errorHeading: "A carteira não conectou",
    switchErrorHeading: "A rede não mudou",
    errors: {
      timeout: (wallet, secs) => `${wallet} não respondeu em ${secs} segundos.`,
      timeoutAction: (wallet) =>
        `Abra ${wallet}: pode haver um pedido esperando aprovação, ou a carteira pode estar bloqueada. Desbloqueie, aprove ou feche o pedido e tente de novo.`,
      phantomTimeoutAction:
        "Abra a Phantom: pode haver um pedido esperando aprovação, ou a carteira pode estar bloqueada. Para as redes de teste da Niara, ative também o Testnet Mode (Settings → Developer Settings → Testnet Mode) e tente de novo.",
      switchTimeout: (wallet, network, secs) => `${wallet} não mudou para ${network} em ${secs} segundos.`,
      rejected: (wallet) => `O pedido foi recusado em ${wallet}.`,
      rejectedAction: "Tente de novo e aprove o pedido na carteira.",
      switchRejected: (wallet, network) => `A mudança para ${network} foi recusada em ${wallet}.`,
      switchRejectedAction: (network) => `Tente de novo e aprove a mudança de rede, ou selecione ${network} na carteira.`,
      pending: (wallet) => `${wallet} já tem um pedido em espera.`,
      pendingAction: (wallet) => `Abra ${wallet}, aprove ou feche esse pedido e tente de novo.`,
      unsupportedChain: (wallet, network) => `${network} não está disponível em ${wallet}.`,
      unsupportedChainAction: (network) =>
        `Adicione ${network} à carteira ou ative as redes de teste dela e tente de novo. Uma carteira que aceita redes personalizadas (por exemplo, MetaMask ou Rabby) funciona em todas as redes de teste EVM da Niara.`,
      phantomTestnets: (network) =>
        `A Phantom só lista redes de teste EVM com o Testnet Mode ativado (Settings → Developer Settings → Testnet Mode), e aceita apenas algumas delas. Ative e tente de novo; se ${network} ainda não aparecer, use uma carteira que aceite redes personalizadas, como MetaMask ou Rabby.`,
      locked: (wallet) => `${wallet} está bloqueada ou não autorizou este site.`,
      lockedAction: (wallet) => `Desbloqueie ${wallet} e tente de novo.`,
      notFound: (wallet) => `${wallet} não está mais disponível neste navegador.`,
      notFoundAction: "Confira se a extensão está ativada, recarregue a página e tente de novo.",
      noAccount: (wallet) => `${wallet} não compartilhou uma conta Solana.`,
      noAccountAction: (wallet) => `Crie ou selecione uma conta Solana em ${wallet} e tente de novo.`,
      other: (wallet, detail) => `${wallet} não conseguiu conectar.${detail ? ` Resposta da carteira: “${detail}”.` : ""}`,
      switchOther: (wallet, network, detail) =>
        `${wallet} não conseguiu mudar para ${network}.${detail ? ` Resposta da carteira: “${detail}”.` : ""}`,
      otherAction: "Tente de novo. Se continuar falhando, desbloqueie a carteira ou recarregue a página.",
    },
  },

  landing: landingPt,

  testnet: {
    label: "TESTNET — sem valor real",
    text: "Tokens de teste em redes públicas de teste. Nenhum ativo real, nenhum dinheiro real, nenhuma autorização regulatória.",
    networkLabel: "Rede",
    walletLabel: "Carteira",
    notConnected: "não conectada",
    unknownNetwork: (id) => `rede não aceita (chain ${id})`,
    walletOn: (network) => `carteira em ${network}`,
    siteInWallet: "A Exchange da Niara em redes de teste. Só tokens de teste, sem valor real.",
  },

  trade: {
    metaTitle: "Negociar — Niara (testnet)",
    metaDescription:
      "A Exchange da Niara em redes de teste: listagens aprovadas de participação societária, livro de ofertas agregado e ordens assinadas com liquidação on-chain.",
    terminalLabel: "Terminal da Exchange",
    marketNotListed: (name) => `${name} ainda não está listado na Niara`,
    marketNotListedDetail: (name) =>
      `Não é possível negociar ${name} aqui. O terminal abaixo mostra as listagens de testnet que a Niara aprovou, que são outros ativos.`,
    flowNote:
      "Cruzamento de ordens off-chain, liquidação atômica on-chain, autocustódia. Seus tokens ficam na sua carteira até um cruzamento ser liquidado. O serviço de ordens verifica as ordens assinadas; o operador de liquidação ainda é uma parte em que é preciso confiar, até que as ordens sejam verificadas on-chain.",

    chainSelector: {
      ariaLabel: "Rede de liquidação",
      notConfigured: "não configurada",
      notConfiguredDetail: (problems) => `Esta rede não está configurada nesta versão do site: ${problems}.`,
      problems: {
        rpc: "falta a URL do RPC",
        settlement: "falta o programa ou contrato de liquidação, ou ele é inválido",
        usdt: "falta o endereço do USDT, ou ele é inválido",
        explorer: "falta o modelo de URL do explorador ({tx})",
        chain_id: "falta o chain id, ou ele não é o desta rede",
      },
    },

    wallet: {
      connect: "Conectar carteira",
      connecting: "Conectando…",
      disconnect: "Desconectar",
      switchTo: (network) => `Mudar para ${network}`,
      switching: "Mudando…",
      wrongNetwork: (network) => `Sua carteira está em outra rede. Aqui as ordens são assinadas para ${network}.`,
      solanaNetworkNote:
        "Sua carteira assina; as transações de aprovação são enviadas pelo RPC de devnet deste site (com o genesis hash conferido), qualquer que seja a rede mostrada na carteira.",
    },

    listings: {
      title: "Listagens",
      empty: "Ainda não há listagem de participação societária aprovada nesta rede.",
      loading: "Carregando as listagens…",
      lotSize: "Lote",
      issuer: "Emissor",
      cashbackEligible: "Com cashback para o emissor",
      unknownSymbol: "símbolo não publicado",
      selectAria: "Selecione a listagem",
      asset: "Ativo",
      address: "Endereço",
      approvalTx: "Transação de aprovação da listagem",
    },

    priceChart: {
      title: "Gráfico de preços",
      timeframeAria: "Intervalo",
      indicators: "Indicadores",
      searchIndicatorLabel: "Buscar indicador",
      searchIndicatorPlaceholder: "Buscar indicador…",
      removeIndicator: (label) => `Remover o indicador ${label}`,
      overlayGroup: "Sobre o preço",
      paneGroup: "Em painel separado",
      bollinger: "Bandas de Bollinger (20/2)",
      donchian: "Canal de Donchian (20)",
      stochastic: "Estocástico (14/3/3)",
      notEnoughData: (have, need) => `dados insuficientes (${have}/${need} candles)`,
      notEnoughDetail: (label, have, need) =>
        `${label} precisa de pelo menos ${need} intervalos com negócios liquidados; este tem ${have}. Nada é desenhado até haver o suficiente.`,
      ohlc: { open: "A", high: "Máx", low: "Mín", close: "F" },
      timeframes: { "5m": "5m", "15m": "15m", "1h": "1h", "4h": "4h", "1D": "1D", "1W": "1S" },
      volume: "Vol",
      lots: "lotes",
      noTrades: "nenhum negócio neste intervalo",
      source: (n, partial) =>
        `${n} ${n === 1 ? "negócio liquidado" : "negócios liquidados"} do serviço de ordens${partial ? " (só os mais recentes)" : ""}. Intervalos sem negócios ficam em branco. Volume colorido pelo lado do taker.`,
      truncated: (slots) => `Mostrando os ${slots} intervalos mais recentes.`,
    },

    chart: {
      title: "Histórico de negócios",
      loading: "Carregando os negócios liquidados…",
      empty: "Ainda não há histórico de negócios.",
      emptyDetail:
        "Nenhum negócio deste mercado foi liquidado on-chain ainda. Os candles vêm só de negócios liquidados, então não há o que desenhar. Nada aqui é inventado.",
      tableCaption: "Negócios liquidados mais recentes",
      time: "Data",
      price: "Preço / lote",
      lots: "Lotes",
      taker: "Taker",
      tx: "Tx",
      viewTx: "Ver a transação de liquidação",
    },

    book: {
      title: "Livro de ofertas",
      source: "Níveis de preço agregados do banco de dados da Exchange (só ordens abertas, sem carteiras).",
      updatedAt: (time) => `Lido às ${time}`,
      lots: "Lotes",
      price: "Preço / lote (USDT)",
      orders: "Ordens",
      asks: "Ofertas de venda",
      bids: "Ofertas de compra",
      emptySide: "Nenhuma ordem",
      loading: "Carregando o livro de ofertas…",
      spread: "Spread",
    },

    ticket: {
      title: "Nova ordem",
      sideGroupLabel: "Lado da ordem",
      buy: "Comprar",
      sell: "Vender",
      lotsLabel: "Quantidade (lotes)",
      lotsHint: (perLot, symbol) => `1 lote = ${perLot} ${symbol}`,
      priceLabel: "Preço limite por lote (USDT)",
      orderTypeGroup: "Tipo de ordem",
      limitTab: "Limitada (GTC)",
      marketTab: "A mercado",
      limitNote:
        "Válida até ser cancelada: a parte que não for cruzada agora fica no livro de ofertas até ser executada, você cancelar ou ela vencer.",
      iceberg: {
        toggle: "Iceberg",
        toggleHint: "Mostra só uma parte da ordem por vez no livro de ofertas.",
        approvalNote: "O livro mostra só a parte visível. A aprovação on-chain é pública e cobre a ordem inteira.",
        visibleLabel: "Quantidade visível (lotes)",
        invalidVisible: "Digite um número inteiro de lotes visíveis, só com algarismos (no mínimo 1).",
        visibleNotBelow: "A quantidade visível precisa ser menor que a quantidade da ordem.",
        visibleBelowMin: (min) =>
          `A parte visível, a este preço, fica abaixo do valor mínimo de ordem desta rede (${min}). Mostre mais lotes por vez ou aumente o preço.`,
        accepted: (visible, total) => `Iceberg: o livro mostra no máximo ${visible} dos seus ${total} lotes por vez.`,
      },
      market: {
        best: (side) => (side === "buy" ? "Melhor oferta de venda" : "Melhor oferta de compra"),
        slippageLabel: "Tolerância de slippage (%)",
        slippageHint: "1% por padrão, no máximo 5%.",
        slippagePresetsAria: "Valores prontos de slippage",
        invalidSlippage: "Digite um slippage de 0% a 5%, com no máximo 2 casas decimais.",
        cap: (side) => (side === "buy" ? "Preço máximo por lote (o máximo que você paga)" : "Preço mínimo por lote (o mínimo que você recebe)"),
        total: (side) => (side === "buy" ? "Custo total máximo" : "Total mínimo a receber"),
        depth: (lots) => `Profundidade do livro dentro do preço limite, na última leitura: ${lots} lotes`,
        ioc: "Uma ordem a mercado é imediata ou cancelada (IOC): ela é cruzada agora com o livro, aos preços dos makers e nunca além do preço limite. A parte que não puder ser executada dentro dele é cancelada, sem ficar no livro.",
        emptySide: (side) =>
          side === "buy"
            ? "A compra a mercado está indisponível: não há oferta de venda no livro. Envie uma ordem limitada."
            : "A venda a mercado está indisponível: não há oferta de compra no livro. Envie uma ordem limitada.",
        bookLoading: "Lendo o livro de ofertas…",
        bookError: "Não foi possível ler o livro de ofertas, então o preço limite da ordem a mercado não pode ser calculado.",
        capMoved: (cap) =>
          `O livro mudou antes da assinatura: o preço limite agora é ${cap} por lote. Confira e envie a ordem de novo.`,
        validity: "Validade assinada: 1 dia, o prazo para os cruzamentos serem liquidados. Uma IOC nunca fica no livro.",
        place: "Assinar e enviar ordem a mercado",
      },
      iocResult: (filled, cancelled) =>
        `Imediata ou cancelada: ${filled} lotes cruzados; ${cancelled} lotes não couberam no preço limite e foram cancelados, sem ficar no livro.`,
      iocNothing:
        "Nada pôde ser executado dentro do preço limite, então a ordem inteira foi cancelada. Nada será liquidado e nada fica no livro.",
      expiryLabel: "Vence em",
      expiry: { "3600": "1 hora", "86400": "1 dia", "604800": "7 dias", "2592000": "30 dias" },
      notional: "Valor da ordem",
      feeLabel: "Taxa de negociação (paga pelo vendedor, em USDT)",
      feeValue: (pct) => `${pct} (taxa on-chain)`,
      cashbackLabel: "Cashback do emissor",
      cashbackValue: (pct) => `${pct} da taxa de negociação`,
      cashbackNone: "não elegível",
      minNotional: (value) => `Valor mínimo de ordem: ${value}`,
      approvalLabel: "Aprovação on-chain",
      approvalWhy:
        "Sua conta de token tem uma única aprovação para a Exchange, e uma aprovação nova substitui a anterior em vez de somar. Por isso ela precisa cobrir todas as suas ordens abertas deste token mais esta; senão, as ordens antigas ficariam descobertas e poderiam não ser liquidadas.",
      openOrdersNeed: (n) => `Suas ordens abertas deste token (${n})`,
      thisOrderNeed: "Esta ordem",
      totalNeed: "Aprovação necessária",
      approvalExact: (amount, spender) => `Sua carteira vai pedir para você aprovar exatamente ${amount} para o ${spender}, e nada além disso.`,
      approvalCovered: "Sua aprovação atual já cobre suas ordens abertas e esta: não é preciso aprovar de novo.",
      explain: {
        title: "Antes de a carteira abrir: a aprovação",
        what: (amount, token, spender, spenderAddress) =>
          `Sua carteira vai pedir para você aprovar ${amount} (token ${token}) para o ${spender} (${spenderAddress}). Isso permite que ele movimente até esse valor da sua carteira, só para liquidar suas ordens deste token quando forem cruzadas. Seus tokens ficam na sua carteira até um negócio ser liquidado.`,
        why: "O valor cobre suas ordens abertas deste token mais esta, porque uma aprovação nova substitui a anterior em vez de somar. Você pode revogá-la na sua carteira quando quiser.",
        solanaExtras:
          "Sua carteira pode acrescentar à transação instruções de taxa de prioridade e de verificação de segurança. Este site aceita só essas e recusa qualquer outra mudança.",
        warning:
          "As carteiras costumam mostrar um alerta para aprovações pedidas por sites que elas não verificaram, como este site de testnet. Antes de aprovar, confira se o token, o valor e o endereço autorizado na sua carteira são os mostrados acima.",
        continue: "Continuar na carteira",
        cancel: "Cancelar",
      },
      delegatedElsewhere: "Esta conta de token hoje delega a outro programa. Aprovar aqui substitui essa delegação.",
      balanceLabel: "Saldo da carteira",
      currentApproval: "Aprovação atual",
      vaultLabel: "cofre do programa",
      settlementLabel: "contrato NiaraSettlement",
      place: "Assinar e enviar ordem",
      connectFirst: "Conecte uma carteira desta rede para enviar uma ordem.",
      invalidLots: "Digite um número inteiro de lotes, só com algarismos (no mínimo 1).",
      invalidPrice: (decimals) => `Digite um preço positivo com no máximo ${decimals} casas decimais.`,
      belowMin: "O valor da ordem está abaixo do mínimo desta rede.",
      insufficientBalance: "O saldo da sua carteira não cobre esta ordem.",
      balanceBelowTotal:
        "Seu saldo cobre esta ordem, mas não todas as suas ordens abertas deste token: algumas podem ser marcadas como descobertas.",
      tooManyOrders:
        "Seu histórico de ordens nesta rede é maior do que esta página lê, então não dá para calcular com segurança a aprovação de que suas ordens abertas precisam. O envio de ordens está desativado.",
      icebergTotalUnknown:
        "Uma das suas ordens iceberg abertas deste token foi enviada de outro aparelho ou navegador. O total oculto dela não é conhecido aqui, e não dá para calcular com segurança a aprovação de que suas ordens abertas precisam. Envie esta ordem do aparelho em que a iceberg foi criada, ou cancele aquela iceberg primeiro.",
      overflow: "Os valores são grandes demais para esta rede.",
      engineNotConfigured: "A URL do serviço de ordens não está configurada nesta versão do site.",
      blocked: {
        engine_not_configured:
          "O envio de ordens está desativado: a URL do serviço de ordens não está configurada nesta versão do site.",
        engine_unreachable:
          "O envio de ordens está desativado: não foi possível acessar o serviço de ordens (ele pode estar fora do ar ou não aceitar pedidos deste site).",
        orders_not_accepted:
          "O envio de ordens está desativado nesta rede: o serviço de ordens ainda não aceita ordens aqui (falta configurar o programa de liquidação ou o USDT).",
        settlement_disabled:
          "O envio de ordens está desativado nesta rede: o serviço de ordens aceitaria e cruzaria as ordens, mas não liquida nesta rede, então os cruzamentos nunca seriam liquidados.",
        config_mismatch:
          "O envio de ordens está desativado: a configuração deste site não bate com a do serviço de ordens (o programa de liquidação ou o USDT é outro).",
        paused: "O envio de ordens está desativado: o programa de liquidação está pausado on-chain.",
      },
      steps: {
        sign: "Assine a ordem na sua carteira",
        explain: "Leia o que a aprovação faz e continue",
        approve: "Aprove o valor exato na sua carteira",
        confirming: "Aguardando a confirmação da aprovação on-chain",
        submit: "Enviando a ordem assinada ao serviço de ordens",
      },
      rejected: "Você recusou o pedido na sua carteira. Nada foi enviado.",
      approvalCancelled: "Você cancelou antes da aprovação. Nada foi enviado, e a ordem não foi registrada.",
      approvalTx: "Transação de aprovação",
      failed: "A ordem não foi enviada.",
      accepted: "Ordem aceita pelo serviço de ordens.",
      acceptedStatus: (status, matches) =>
        `Situação: ${status}. ${matches === 0 ? "Nenhum cruzamento ainda." : `${matches} ${matches === 1 ? "cruzamento" : "cruzamentos"}: acompanhe a liquidação em Suas ordens.`}`,
      reset: "Nova ordem",
      signedText: "O que sua carteira assina",
      meaning: {
        title: "O que isso quer dizer",
        note: "Só o texto que a carteira mostra é assinado. Ele está sempre em inglês, e as quantidades e os preços aparecem na menor unidade de cada token.",
        noteTypedData:
          "Sua carteira mostra estes campos com os nomes em inglês, e as quantidades e os preços na menor unidade de cada token. Só o que ela mostra é assinado.",
        action: "Ação",
        network: "Rede",
        asset: "Ativo",
        quantity: "Quantidade",
        lots: (lots, amount) => `${lots} lotes (${amount})`,
        price: (side) => (side === "buy" ? "Máximo que você paga por lote" : "Mínimo que você recebe por lote"),
        validity: "Validade",
        gtc: "GTC: fica no livro até ser executada, cancelada ou vencer",
        ioc: "IOC: é cruzada agora, e o resto é cancelado",
        visible: "Visível no livro",
        payment: "Pagamento em",
        nonce: "Nonce",
        nonceValue: "um número aleatório que torna esta ordem única",
        expires: "Vencimento",
        expiresValue: (period) => `${period} depois do envio`,
      },
      unnamedAsset: "ativo",
      loadingChain: "Lendo a rede…",
    },

    registerRecord: {
      label: "Registro no Register",
      title: "O registro desta liquidação no registro global do Niara Register",
      srHint: "(o registro da liquidação no Niara Register, abre em uma nova aba)",
    },

    session: {
      title: "Suas ordens e liquidações",
      ordersTab: "Ordens",
      settlementsTab: "Liquidações",
      connect: "Conecte uma carteira desta rede para ver suas ordens e liquidações.",
      loading: "Carregando…",
      empty: "Esta carteira não tem ordens nesta rede.",
      noSettlements: "Esta carteira ainda não tem cruzamentos nesta rede.",
      truncated: "Mostrando só as suas ordens mais recentes.",
      publicNote:
        "Testnet: o serviço de ordens lista as ordens de uma carteira pelo endereço, sem login. Uma versão na rede principal vai exigir login.",
      lots: "lotes",
      limit: (price) => `limite ${price}`,
      limitTitle: {
        buy: "Limite assinado por lote, em USDT: o máximo que esta ordem paga por lote (em uma ordem a mercado, o preço máximo). Não é o preço pago.",
        sell: "Limite assinado por lote, em USDT: o mínimo que esta ordem aceita por lote (em uma ordem a mercado, o preço mínimo). Não é o preço recebido.",
      },
      avgFill: (price, approx) => `Preço médio ${approx ? "≈ " : ""}${price}/lote`,
      fillTotal: {
        buy: {
          settled: (total) => `${total} pagos`,
          pending: (total) => `${total} a pagar na liquidação`,
        },
        sell: {
          settled: (total) => `${total} recebidos, antes da taxa de negociação`,
          pending: (total) => `${total} a receber na liquidação, antes da taxa de negociação`,
        },
      },
      fillsTitle:
        "Calculado com as execuções que o serviço de ordens informa para esta ordem; execuções cuja liquidação falhou não entram na conta.",
      fillsLoading: "Lendo as execuções desta ordem…",
      filled: (filled, remaining) => `Executados ${filled} · restam ${remaining} lotes`,
      filledOnly: (filled) => `Executados ${filled} lotes`,
      iceberg: {
        badge: "Iceberg",
        badgeTitle: "Iceberg: só uma parte visível fica no livro por vez",
        visibleOf: (visible, remaining) => `Iceberg · visíveis ${visible} de ${remaining} lotes`,
        visibleOfTitle: "O total é o que sua carteira assinou, guardado neste navegador; o serviço de ordens não o publica.",
        hidden: (visible) => `Iceberg · visíveis ${visible} · total oculto`,
        hiddenTitle:
          "O serviço de ordens não publica o total de uma iceberg, e este navegador não tem o total que sua carteira assinou (a ordem foi enviada de outro aparelho ou navegador).",
      },
      placed: "Enviada em",
      expires: "Vence em",
      noMatches: "Nenhum cruzamento ainda: a ordem está no livro de ofertas.",
      matchQty: (lots, price) => `${lots} lotes a ${price}/lote`,
      matchStatus: {
        pending: "Cruzada off-chain, aguardando a liquidação",
        settling: "Liquidação em andamento",
        settled: "Liquidada on-chain",
        failed: "A liquidação falhou",
      },
      role: { maker: "maker", taker: "taker" },
      viewTx: "Ver a transação",
      settlementError: (detail) => `Detalhe técnico, em inglês: “${detail}”`,
      attempts: (n) => `${n} ${n === 1 ? "tentativa" : "tentativas"}`,
      cancel: "Cancelar (com assinatura)",
      cancelling: "Assine o cancelamento na sua carteira…",
      cancelNote:
        "Cancelar tira a ordem do livro, off-chain. A garantia on-chain é revogar a aprovação na sua carteira.",
      cancelMeaning: (network) =>
        `O texto que sua carteira assina está sempre em inglês. Ele quer dizer: cancelar só esta ordem na rede ${network}, identificada pelo nonce. Nenhum token é movimentado.`,
      cancelReason: {
        by_wallet: "cancelada por você",
        self_trade_prevention: "cancelada: seria cruzada com uma ordem sua",
        below_min_notional: "cancelada: abaixo do valor mínimo de ordem",
        ioc_unfilled: "IOC não executada",
      },
      timeInForce: { GTC: "GTC", IOC: "IOC" },
      timeInForceTitle: {
        GTC: "Válida até ser cancelada: fica no livro até ser executada, cancelada ou vencer",
        IOC: "Imediata ou cancelada: é cruzada na hora; a parte não executada é cancelada",
      },
      noMatchesIoc: "Nenhum cruzamento: nada pôde ser executado dentro do limite, e uma IOC nunca fica no livro.",
      orderStatus: {
        open: "Aberta",
        partially_filled: "Executada em parte",
        filled: "Executada",
        cancelled: "Cancelada",
        expired: "Vencida",
        stale: "Descoberta (a aprovação ou o saldo não cobre mais a ordem)",
      },
    },

    errors: {
      unreachable: (url) =>
        `Não foi possível acessar o serviço de ordens em ${url}. Ele pode estar fora do ar ou não aceitar pedidos deste site (CORS).`,
      marketData: "Não foi possível carregar os dados de mercado do banco de dados da Exchange.",
      marketNotConfigured: "O banco de dados da Exchange (Supabase) não está configurado nesta versão do site.",
      chainRead: "Não foi possível ler o RPC desta rede.",
      generic: (message) => `Algo deu errado. Detalhe técnico, em inglês: “${message}”`,
      withDetail: (text) => text,
      unknownCode: (code, detail) =>
        `O serviço de ordens respondeu com um erro que esta página não conhece: ${code}.${detail ? ` Detalhe técnico, em inglês: “${detail}”` : ""}`,
      signedTx: (code) =>
        `Sua carteira devolveu uma transação diferente da aprovação que este site montou, além das instruções de taxa de prioridade e de verificação de segurança que as carteiras podem acrescentar. Por isso ela não foi enviada. ${SIGNED_TX_REASONS[code]}`,
      delegationMismatch:
        "A aprovação foi confirmada on-chain, mas sua conta de token não mostra exatamente a delegação esperada ao cofre do programa (ela pode ter mudado nesse meio-tempo, por exemplo se uma ordem foi liquidada). A ordem não foi enviada.",
      codes: {
        delegate_not_covered: "O serviço de ordens viu que sua aprovação ou seu saldo on-chain não cobre a ordem.",
        duplicate_nonce: "Esta ordem já foi enviada.",
        too_many_open_orders: "Há ordens abertas demais para esta carteira nesta rede.",
        bad_signature: "O serviço de ordens recusou a assinatura.",
        expired: "A ordem venceu antes de chegar ao serviço de ordens.",
        display_below_min_notional: "A parte visível da iceberg está abaixo do valor mínimo de ordem desta rede.",
        invalid_display_quantity:
          "A quantidade visível não é válida: lotes inteiros, pelo menos um, e menos que a quantidade da ordem.",
        iceberg_requires_gtc: "Uma ordem iceberg precisa ser limitada (GTC).",
        expiry_too_far: "O vencimento é mais distante do que esta rede permite.",
        chain_not_ready: "Esta rede não está pronta para ordens no serviço de ordens.",
        wrong_settlement: "A ordem indica um programa ou contrato de liquidação diferente do usado pelo serviço de ordens.",
        wrong_payment_asset: "A ordem indica um USDT diferente do usado pelo serviço de ordens.",
        chain_unavailable: "O serviço de ordens não conseguiu ler a rede. Tente de novo.",
        allowance_not_covered: "O serviço de ordens viu que sua aprovação on-chain não cobre a ordem.",
        not_live: "A ordem não está mais aberta.",
        unknown_order: "O serviço de ordens não conhece esta ordem.",
        unavailable: "O serviço de ordens está temporariamente indisponível.",
        starting: "O serviço de ordens está iniciando. Tente de novo em instantes.",
        stopping: "O serviço de ordens está reiniciando. Tente de novo em instantes.",
        rate_limited: "Pedidos demais ao serviço de ordens. Espere um momento e tente de novo.",
        internal_error: "O serviço de ordens falhou ao tratar o pedido. Confira suas ordens antes de tentar de novo.",
        not_found: "O serviço de ordens não tem o que foi pedido.",
        body_too_large: "O serviço de ordens recusou o pedido: ele é grande demais.",
        malformed: "O serviço de ordens não conseguiu ler o pedido.",
        malformed_json: "O serviço de ordens não conseguiu ler o pedido.",
        invalid_limit: "O serviço de ordens recusou o tamanho de página pedido.",
        invalid_cursor: "O serviço de ordens recusou a posição pedida na lista.",
        invalid_since: "O serviço de ordens recusou a data pedida.",
        invalid_chain: "O serviço de ordens não conhece esta rede.",
        unknown_chain: "O serviço de ordens não conhece esta rede.",
        unknown_market: "O serviço de ordens não conhece este mercado.",
        unknown_match: "O serviço de ordens não conhece este cruzamento.",
        unknown_orders: "O serviço de ordens não conhece estas ordens.",
        invalid_wallet: "O endereço da carteira não é válido nesta rede.",
        invalid_address: "Um endereço da ordem não é válido nesta rede.",
        wrong_chain: "A assinatura é para outra rede.",
        wrong_signature_scheme: "O serviço de ordens não aceita este tipo de assinatura nesta rede.",
        invalid_signature_format: "A assinatura não está no formato que o serviço de ordens espera.",
        webauthn_not_enabled: "A assinatura com passkey não está ativada nesta rede.",
        webauthn_not_supported: "A assinatura com passkey não é aceita nesta rede.",
        not_a_niara_wallet: "Este endereço não é uma conta da Niara Wallet.",
        unknown_passkey: "Esta passkey não pertence à conta.",
        unsupported_version: "O serviço de ordens não aceita esta versão da ordem.",
        invalid_side: "O lado da ordem não é válido.",
        invalid_amount: "Um valor da ordem não é válido.",
        invalid_price: "O preço da ordem não é válido.",
        invalid_slippage: "O slippage não é válido.",
        empty_side: "Não há oferta do outro lado do livro.",
        amount_overflow: "Os valores são grandes demais para esta rede.",
        not_whole_lots: "A quantidade não é um número inteiro de lotes.",
        invalid_nonce: "O nonce da ordem não é válido.",
        invalid_expiry: "O vencimento da ordem não é válido.",
        invalid_time_in_force: "A validade (GTC ou IOC) da ordem não é válida.",
      },
      site: {
        not_configured: "Esta rede não está configurada nesta versão do site.",
        wrong_rpc: "O RPC deste site responde por outra rede, então nada foi enviado.",
        bad_wallet_signature: "A assinatura que sua carteira devolveu não corresponde ao seu endereço, então não foi usada.",
        different_message: "Sua carteira assinou um texto diferente do que este site pediu, então a assinatura não foi usada.",
        wallet_not_connected: "A carteira não está mais conectada. Conecte-a e tente de novo.",
        no_versioned_transactions: "Sua carteira não assina transações versionadas (v0) da Solana. Use outra carteira.",
        approval_failed: "A transação de aprovação falhou on-chain. A ordem não foi enviada.",
        unreadable_account: "Uma conta lida da rede não é a que este site espera.",
      },
    },
  },

  exchange: {
    metaTitle: "Câmbio — Niara",
    metaDescription:
      "O conversor de moedas simulado da Niara, com taxas de referência entre reais, dólares, euros e criptoativos.",
    demoBanner: "taxas de referência, simuladas. Não são valores de mercado.",
    heading: "Câmbio",
    subheading: "Converta entre moedas e criptoativos com taxas de referência simuladas.",

    converter: {
      from: "De",
      to: "Para",
      fromCurrencyLabel: "Moeda de origem",
      toCurrencyLabel: "Moeda de destino",
      invert: "Inverter as moedas de origem e de destino",
      unitRateSuffix: "(referência simulada)",
      estimatedFee: "Taxa estimada da Niara (0,1%)",
      estimatedNet: "Valor líquido estimado",
      convert: "Converter",
      disclaimer: "Demonstração: nenhuma conversão real é feita.",
    },

    rateGrid: {
      title: "Principais pares",
      subtitle: "Taxas de referência: simulação, não valores de mercado.",
    },
  },

  assets: {
    metaTitle: "Ativos — Niara",
    metaDescription: "O portfólio simulado da Niara e o catálogo de ativos, também simulado.",
    demoBanner: "portfólio simulado. Não reflete posições nem valores reais.",
    heading: "Ativos",
    sectionsAriaLabel: "Seções de ativos",
    myPortfolioTab: "Meu portfólio",
    availableAssetsTab: "Ativos disponíveis",

    summary: {
      totalEquity: "Patrimônio total",
      investedValue: "Valor investido",
      totalPl: "Lucro/prejuízo total",
      periodReturn: "Retorno no período",
      last12Months: "últimos 12 meses",
      simulatedHint: "Simulado: não vem da sua carteira conectada",
    },

    evolution: {
      title: "Evolução do portfólio",
      periodAriaLabel: "Período",
      max: "Máx.",
      investedValue: "Valor investido",
      capitalGain: "Ganho de capital",
      description: (months) =>
        `Descrição do gráfico em texto: valor investido e ganho de capital acumulado, mês a mês, nos últimos ${months} meses. Os mesmos dados aparecem na tabela de posições abaixo.`,
    },

    classes: {
      Stocks: "Ações",
      ETFs: "ETFs",
      Commodities: "Commodities",
      Crypto: "Criptoativos",
      Stablecoins: "Stablecoins",
    },
    regions: { BR: "BR", US: "EUA", EU: "UE", Global: "Global" },
    names: {
      SPY: "ETF do S&P 500",
      QQQ: "ETF do Nasdaq 100",
      GOLD: "Ouro tokenizado",
      SILVER: "Prata tokenizada",
    },

    allocation: {
      title: "Alocação",
      viewAriaLabel: "Ver a alocação",
      byClass: "Por classe",
      byAsset: "Por ativo",
      byRegion: "Por país/região",
    },

    holdings: {
      title: "Posições",
      empty: "Nenhuma posição no portfólio simulado.",
      asset: "Ativo",
      quantity: "Quantidade",
      avgPrice: "Preço médio",
      currentPrice: "Preço atual",
      totalValue: "Valor total",
      pctOfPortfolio: "% do portfólio",
      pl: "Lucro/prejuízo",
    },

    catalog: {
      searchLabel: "Buscar ativo",
      searchPlaceholder: "Busque por nome ou símbolo",
      classFilterLabel: "Filtrar por classe",
      regionFilterLabel: "Filtrar por região",
      allClasses: "Todas as classes",
      allRegions: "Todas as regiões",
      empty: "Nenhum ativo encontrado.",
      asset: "Ativo",
      assetClass: "Classe",
      price: "Preço",
      change24h: "Variação em 24h",
      volume24h: "Volume em 24h",
      actions: "Negociação",
      trade: "Negociar",
    },
  },

  profile: {
    metaTitle: "Perfil — Niara",
    metaDescription: "Dados pessoais, perfil do investidor e carteira.",
    demoBanner: "formulário ilustrativo. Nenhum dado é enviado a servidores nem guardado de forma permanente.",
    heading: "Perfil",
    sectionsAriaLabel: "Seções do perfil",

    nav: {
      personalData: "Dados pessoais",
      investorProfile: "Perfil do investidor",
      wallet: "Carteira",
    },

    pendingAlert: {
      title: "Análise de perfil do investidor pendente",
      suffix: "— necessária para negociar.",
      cta: "Responder agora",
    },

    personalData: {
      notVerified: "Não verificado",
      kycNote:
        "A verificação de identidade (KYC) será exigida quando o produto entrar em operação. Nenhuma aprovação é simulada aqui.",
      investorPending: "Perfil do investidor: pendente",
      investorLabelPrefix: "Perfil do investidor:",
      avatar: {
        changeLabel: "Trocar",
        removeLabel: "Remover",
        hint: "JPG ou PNG, até 2 MB. A imagem nunca é enviada: ela fica no seu navegador.",
        invalidType: "Selecione um arquivo de imagem.",
        tooLarge: "A imagem pode ter no máximo 2 MB.",
        photoAlt: "Foto do perfil",
        selectLabel: "Selecionar a foto do perfil",
      },
      savedConfirmation: "Dados salvos: confirmação simulada, nada foi enviado a um servidor.",
      personalSection: "Pessoais",
      addressSection: "Endereço",
      fullName: "Nome completo",
      dob: "Data de nascimento",
      email: "E-mail",
      phone: "Telefone",
      street: "Rua",
      number: "Número",
      complement: "Complemento",
      neighborhood: "Bairro",
      city: "Cidade",
      cityState: "Cidade / Estado",
      notInformed: "Não informado",
      edit: "Editar",
      save: "Salvar (simulação)",
      cancel: "Cancelar",
      saveHint:
        "Ao salvar, os dados ficam só nesta página (no estado do navegador). É uma simulação: nada é enviado a um servidor.",

      country: "País",
      selectCountry: "Selecione um país",
      searchCountryPlaceholder: "Buscar país...",
      noCountriesFound: "Nenhum país encontrado.",
      dateFormats: { DMY: "DD/MM/AAAA", MDY: "MM/DD/AAAA", YMD: "AAAA-MM-DD" },

      // the names of the documents are the ones each country uses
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
        CH: { label: "Número AHV / AVS", placeholder: "756.0000.0000.00" },
        NL: { label: "BSN", placeholder: "123456789" },
      },
      genericDocument: { label: "Documento fiscal ou de identidade", placeholder: "" },

      postalLabels: { BR: "CEP", US: "ZIP code" },
      postalLabelDefault: "Código postal",
      regionLabelBR: "Estado",
      regionLabelDefault: "Estado / Província / Região",
      selectState: "Selecione",

      errors: {
        fullName: "Digite seu nome completo.",
        dob: "Data inválida, ou você tem menos de 18 anos.",
        email: "E-mail inválido.",
        phone: "Telefone inválido.",
        street: "Digite a rua.",
        number: "Digite o número.",
        neighborhood: "Digite o bairro.",
        city: "Digite a cidade.",
        country: "Selecione um país.",
        document: (label) => `${label}: valor inválido.`,
        postalCode: (label) => `${label}: valor inválido.`,
        region: (label) => `${label}: preencha este campo.`,
      },
    },

    investorProfile: {
      title: "Perfil do investidor",
      intro:
        "Equivale à Análise do Perfil do Investidor (API) exigida pela CVM. Em produção, ela seria obrigatória antes de negociar, e o cadastro só ficaria completo com as respostas. Como isto é uma demonstração, o resto do site continua acessível.",
      questionCounter: (current, total) => `Pergunta ${current} de ${total}`,
      back: "Voltar",
      next: "Avançar",
      seeResult: "Ver resultado",
      assessedOn: (date) => `Avaliado em ${date}`,
      whatItMeans: "O que este perfil significa",
      riskReaction: "Reação ao risco e à volatilidade",
      assetClasses: "Classes de ativos mais adequadas",
      disclaimer:
        "Resultado ilustrativo. Não é recomendação de investimento nem substitui a análise de perfil exigida pela regulação.",
      retake: "Refazer a análise",
      categories: {
        conservador: {
          label: "Conservador",
          summary: "Prioriza a preservação do capital e a previsibilidade, com baixa tolerância a perdas.",
          riskReaction: "Diante de quedas fortes, tende a reduzir logo a exposição, mesmo realizando prejuízo.",
          assetClasses: "Mais adequado a stablecoins, renda fixa tokenizada e ativos de baixa volatilidade.",
        },
        moderado: {
          label: "Moderado",
          summary:
            "Busca equilíbrio entre crescimento e segurança e aceita oscilações moderadas em troca de retorno acima da renda fixa.",
          riskReaction:
            "Costuma suportar quedas temporárias sem pânico, mas revê a estratégia se a volatilidade persistir.",
          assetClasses:
            "Mais adequado a uma combinação diversificada de ETFs e ações tokenizados, com uma parcela menor em criptoativos.",
        },
        arrojado: {
          label: "Arrojado",
          summary: "Prioriza o máximo retorno no longo prazo e aceita alta volatilidade como parte do caminho.",
          riskReaction:
            "Tende a manter ou até aumentar posições nas quedas, contando com a recuperação dentro do prazo do investimento.",
          assetClasses:
            "Mais adequado a uma exposição maior a ações de crescimento e criptoativos, com posições mais concentradas.",
        },
      },
      questions: {
        objetivo: {
          prompt: "Qual é o principal objetivo do seu investimento?",
          options: [
            "Preservar o capital que já tenho",
            "Complementar a renda com previsibilidade",
            "Crescimento equilibrado no médio prazo",
            "Maximizar o retorno, aceitando oscilações",
          ],
        },
        horizonte: {
          prompt: "Por quanto tempo você pretende manter este investimento?",
          options: ["Menos de 1 ano", "De 1 a 3 anos", "De 3 a 5 anos", "Mais de 5 anos"],
        },
        experiencia: {
          prompt: "Qual é a sua experiência com ações e criptoativos?",
          options: [
            "Nunca investi em ações nem em criptoativos",
            "Já investi em ações, mas não em criptoativos",
            "Já investi em ações e criptoativos algumas vezes",
            "Invisto ativamente em ações e criptoativos há anos",
          ],
        },
        "percentual-patrimonio": {
          prompt: "Que parte do seu patrimônio você pretende investir?",
          options: ["Até 10%", "De 10% a 30%", "De 30% a 60%", "Mais de 60%"],
        },
        "renda-mensal": {
          prompt: "Qual é a sua renda mensal aproximada?",
          options: ["Até 2 salários mínimos", "De 2 a 5 salários mínimos", "De 5 a 15 salários mínimos", "Mais de 15 salários mínimos"],
        },
        "reserva-emergencia": {
          prompt: "Como está a sua reserva de emergência?",
          options: [
            "Não tenho reserva de emergência",
            "Cobre menos de 3 meses de despesas",
            "Cobre de 3 a 6 meses de despesas",
            "Cobre mais de 6 meses de despesas",
          ],
        },
        "reacao-queda": {
          prompt: "Se o seu portfólio caísse 20% em um mês, o que você faria?",
          options: [
            "Venderia tudo para evitar mais perdas",
            "Venderia uma parte para reduzir o risco",
            "Manteria a posição e esperaria a recuperação",
            "Aproveitaria para comprar mais",
          ],
        },
        "tolerancia-risco": {
          prompt: "Como você descreve a sua tolerância ao risco?",
          options: [
            "Nenhuma: não aceito perder o dinheiro investido",
            "Baixa: aceito pequenas oscilações",
            "Moderada: aceito perdas temporárias em troca de retornos maiores",
            "Alta: busco retorno mesmo com risco de perdas significativas",
          ],
        },
      },
    },

    wallet: {
      title: "Carteira",
      subtitle:
        "Conecte uma carteira real (MetaMask, na rede de teste Sepolia) para vinculá-la ao seu perfil. Só leitura: nenhuma transação on-chain acontece aqui.",
    },
  },

  docs: {
    metaTitle: "Documentação e dúvidas — Niara",
    metaDescription:
      "A documentação institucional da Niara: o que é, como funciona a tokenização, o cashback do emissor, o modelo de receita e a tecnologia.",
    heading: "Documentação",
    subheading: "O que é a Niara, como funciona a tokenização e em que estágio o projeto está hoje.",
    navAriaLabel: "Navegação da documentação",

    sections: {
      whatIs: "O que é a Niara",
      tokenization: "Como funciona a tokenização",
      cashback: "Cashback do emissor",
      revenue: "Modelo de receita",
      technology: "Tecnologia",
      faq: "Dúvidas",
    },

    whatIs:
      "A Niara é uma exchange de valores mobiliários tokenizados com autocustódia: seus ativos ficam na sua própria carteira, e a Niara nunca os guarda. A empresa cria o próprio token a partir da carteira dela, e esse token é o próprio valor mobiliário: participação societária, renda fixa ou crédito. A Niara aprova cada listagem. As ordens são cruzadas off-chain, e cada cruzamento é liquidado on-chain. Hoje ela roda só em redes públicas de teste, com tokens de teste sem valor real.",

    tokenizationSteps: [
      {
        title: "Emissão direta",
        text: "A empresa cria o token a partir da própria carteira. O token é o valor mobiliário, não um recibo de algo guardado em outro lugar.",
      },
      {
        title: "Listagem direta de negócios e empresas",
        text: "A empresa que emitiu o ativo pede à Niara para listá-lo. A Niara aprova cada listagem, e só depois disso o ativo pode ser negociado. A Niara controla o que é listado, não quem o detém.",
      },
      {
        title: "Cruzamento off-chain",
        text: "Você assina uma ordem com a sua carteira, e o motor de ordens da Niara a cruza com outra. Seus tokens ficam na sua carteira até um cruzamento ser liquidado.",
      },
      {
        title: "Liquidação on-chain",
        text: "Um operador de liquidação envia cada cruzamento ao contrato, que troca os tokens e o USDT em uma única transação. Se qualquer parte falhar, nada se move.",
      },
    ],

    cashback:
      "20% da taxa de negociação volta para a empresa que emitiu o ativo negociado. O contrato credita o valor em USDT quando um negócio elegível é liquidado, e a empresa faz o saque. A taxa de listagem não gera cashback, nem os negócios com moedas. É o que diferencia a Niara para as empresas: quando o ativo delas é negociado, elas ganham uma parte da taxa.",

    revenueItems: [
      {
        title: "Taxa de negociação",
        text: "De 0,1% a 0,5% de cada negócio, em USDT, paga por quem recebe USDT (o vendedor, no livro de ofertas). Os contratos a limitam a 0,5%.",
      },
      {
        title: "Taxa de listagem",
        text: "De 0,1% a 1% do valor de avaliação do emissor, em USDT, paga pela empresa uma vez por listagem. Os contratos a limitam a 1%.",
      },
    ],

    technology:
      "A Niara tem contratos para Solana e para redes EVM. As ordens são mensagens que você assina com a sua carteira; o motor de ordens da Niara, centralizado por projeto, faz o cruzamento off-chain, e cada cruzamento é liquidado on-chain em uma única transação. O operador de liquidação que a envia é da Niara, e é preciso confiar nele até que os próprios contratos verifiquem as ordens assinadas. A participação societária é negociada em um livro de ofertas. Renda fixa, crédito e moedas foram projetados para negócios diretos entre as partes (P2P), cada um com seu contrato de garantia (escrow). No longo prazo, a visão é uma blockchain própria (L1) para ativos tokenizados.",
    technologyNoteLabel: "Estágio atual:",
    technologyNote:
      "só redes públicas de teste (Solana devnet, Base Sepolia, Robinhood Chain testnet e Tempo testnet). Hoje não há contratos em produção na rede principal, auditoria de segurança publicada nem autorização regulatória.",

    faqTitle: "Perguntas frequentes",

    faqItems: [
      {
        question: "O que é um ativo tokenizado?",
        answer:
          "Na Niara, é um valor mobiliário que existe como token: participação societária, renda fixa ou crédito. A empresa emissora cria o token a partir da própria carteira, e o token é o próprio título, não um recibo de algo guardado em outro lugar.",
      },
      {
        question: "Quem guarda os meus tokens?",
        answer:
          "Você, na sua própria carteira. A Niara nunca os guarda. Para vender ou comprar no livro de ofertas, você aprova o valor exato de que suas ordens abertas precisam, e o contrato só pode movimentá-lo para liquidar seus negócios.",
      },
      {
        question: "Em que preciso confiar na Niara?",
        answer:
          "Em três coisas: quais ativos são listados, como as ordens são cruzadas e o operador de liquidação, que envia os cruzamentos ao contrato. É preciso confiar no operador até que os contratos verifiquem as ordens assinadas on-chain.",
      },
      {
        question: "Preciso de uma carteira para negociar?",
        answer:
          "Sim, de uma carteira de autocustódia para a rede que você escolher: Solana devnet ou uma das três redes de teste EVM. Você a conecta na página Negociar e usa tokens de teste.",
      },
      {
        question: "Quais são as taxas?",
        answer:
          "São duas, ambas em USDT: uma taxa de negociação de 0,1% a 0,5% de cada negócio e uma taxa de listagem de 0,1% a 1% do valor de avaliação do emissor, paga uma vez por listagem. Não há taxa por manter ativos.",
      },
      {
        question: "Como uma empresa lista seu ativo na Niara?",
        answer:
          "A empresa cria o token a partir da própria carteira e pede a listagem. A Niara analisa o ativo, que só pode ser negociado depois que ela aprova a listagem. As páginas para isso ainda não estão no site: use a página Contato para falar sobre uma listagem.",
      },
      {
        question: "Em que estágio o projeto está?",
        answer:
          "A Niara está em desenvolvimento e roda em redes de teste. A página Negociar é o fluxo real, com ordens assinadas e liquidação on-chain, usando tokens de teste. As páginas Câmbio e Ativos são demonstrações com dados simulados, e avisam isso. Nada aqui tem valor real.",
      },
    ],
  },

  contact: {
    metaTitle: "Contato — Niara",
    metaDescription: "Fale com a Niara sobre parcerias, emissão de ativos ou suporte.",
    heading: "Contato",
    subheading: "Parcerias, emissão de ativos, imprensa ou suporte: escolha um assunto e conte para nós.",
    directTitle: "Fale diretamente com a gente",

    form: {
      nameLabel: "Nome",
      emailLabel: "E-mail",
      interestLabel: "Assunto",
      messageLabel: "Mensagem",
      interestOptions: ["Empresa emissora", "Investidor", "Imprensa", "Suporte", "Outro"],
      nameError: "Digite seu nome.",
      emailError: "Digite um e-mail.",
      emailInvalid: "Formato de e-mail inválido.",
      messageError: "Escreva uma mensagem.",
      disclaimer: (email) =>
        `Ainda não há envio automático: o botão abre o seu programa de e-mail com a mensagem pronta para ${email}.`,
      submit: "Abrir o e-mail",
      subjectPrefix: (interest, name) => `[Niara] Contato — ${interest} — ${name}`,
      body: (name, email, interest, message) =>
        `Nome: ${name}\nE-mail: ${email}\nAssunto: ${interest}\n\nMensagem:\n${message}`,
    },
  },

  pilot: {
    metaTitle: "Piloto de carteira — Niara",
    metaDescription: "Piloto técnico de conexão com uma carteira real na rede de teste Sepolia.",
    heading: "Piloto de conexão de carteira",
    subheading:
      "Conecte uma carteira real pela MetaMask na Sepolia e assine transações de teste reais. Ambiente isolado: o resto do site ainda usa dados simulados.",
    bannerLabel: "Rede de teste Sepolia",
    bannerText:
      "Somente rede de teste. Os tokens não têm valor econômico. Este é um ambiente de demonstração técnica, não um produto financeiro.",
    connect: "Conectar carteira",
    connecting: "Conectando…",
    disconnect: "Desconectar",
    switchNetwork: "Mudar para Sepolia",
    switching: "Mudando…",
    wrongNetwork: "Rede errada",
    rejected: "O pedido de conexão foi recusado.",
    panelTitle: "Detalhes da conexão",
    addressLabel: "Endereço",
    chainIdLabel: "Chain ID",
    networkLabel: "Rede",
    statusLabel: "Situação",
    statusConnected: "Conectada",
    statusDisconnected: "Não conectada",
    notConnectedHint: "Conecte sua carteira para ver os detalhes aqui.",
  },

  web3: {
    balances: {
      title: "Saldos on-chain",
      badge: "Rede de teste Sepolia — real",
      testnetNote:
        "Saldos reais, lidos direto da rede de teste Sepolia. São tokens de teste sem valor econômico; não são preços nem dados de mercado.",
      notConnected: "Conecte sua carteira para ver os saldos on-chain.",
      wrongNetworkText: "Estes saldos são lidos da rede de teste Sepolia. Mude de rede para vê-los.",
      retry: "Tentar de novo",
    },

    approve: {
      title: "Aprovar o uso de USDT",
      badge: "Transação assinada real — Sepolia",
      description:
        "Autoriza o contrato NiaraSettlement a movimentar até o valor que você digitar, do seu saldo de mUSDT. Isso prepara a liquidação, que é uma etapa posterior: nenhuma liquidação acontece aqui.",
      warning:
        "Esta é uma transação REAL na rede de teste Sepolia: você a assina com a sua carteira, ela custa gas de teste e não pode ser desfeita. O token não tem valor econômico.",
      notConnected: "Conecte sua carteira para aprovar o uso de USDT.",
      wrongNetworkText: "A aprovação exige a rede de teste Sepolia. Mude de rede antes de continuar.",
      spenderLabel: "Contrato autorizado (NiaraSettlement)",
      tokenLabel: "Token (mUSDT)",
      amountLabel: "Valor a aprovar",
      balanceLabel: "Saldo disponível",
      loadingTokenData: "Carregando os dados do token na Sepolia…",
      submit: "Aprovar USDT",

      errorEmpty: "Digite um valor.",
      errorInvalid: "Digite um número positivo válido.",
      errorZero: "O valor precisa ser maior que zero.",
      errorExceedsBalance: "O valor é maior que o seu saldo de mUSDT.",
      errorTooManyDecimals: "Casas decimais demais para este token.",

      statusAwaitingSignature: "Aguardando sua assinatura na MetaMask…",
      statusAwaitingConfirmation: "Transação enviada. Aguardando a confirmação on-chain…",
      statusConfirmed: "Aprovação confirmada on-chain.",
      statusReverted: "A transação foi revertida on-chain: a aprovação não teve efeito.",
      statusRejected: "Você recusou o pedido de assinatura na sua carteira. Nenhuma transação foi enviada.",
      statusInsufficientFunds:
        "Não há ETH de teste da Sepolia suficiente para o gas. Pegue ETH de teste em um faucet e tente de novo.",
      statusReceiptError: "Não foi possível confirmar a situação da transação. Confira o hash no Etherscan.",
      statusGenericError: "A transação falhou. Confira os detalhes no Etherscan.",

      hashLabel: "Hash da transação",
      viewOnEtherscan: "Ver no Etherscan",
      currentAllowanceLabel: "Aprovação on-chain atual",
      tryAgain: "Tentar de novo",
      newApproval: "Nova aprovação",
    },
  },

  styleguide: {
    title: "Niara — Guia de estilo",
    subtitle: "Referência interna dos tokens de design. Não é conteúdo de marketing.",
    surfaces: "Cores — Superfícies",
    text: "Cores — Texto",
    accent: "Cores — Destaque",
    semantic: "Cores — Semânticas",
    typography: "Tipografia",
    typographyBody:
      "Este parágrafo usa Inter, a fonte padrão do texto. É a família usada na interface, em textos longos e no conteúdo geral do site, legível em qualquer tamanho.",
    primaryGradient: "gradiente principal",
    buttonsLinks: "Botões e links",
    primaryButton: "Botão principal",
    secondaryButton: "Botão secundário",
    featuredLink: "Link em destaque",
    cards: "Cartões",
    surfaceCardTitle: "bg-surface",
    surfaceCardText: "Cartão padrão sobre o fundo base, usado em painéis e blocos de conteúdo.",
    elevatedCardTitle: "bg-elevated",
    elevatedCardText: "Cartão elevado, usado ao passar o mouse ou para destacar um elemento sobre bg-surface.",
    niaOrb: "Nia-ORB",
    niaOrbText: "Ícone para 16 a 48 px, desenho animado para tamanhos maiores. Os arquivos estão em design/.",
  },
};
