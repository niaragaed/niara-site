import type { LandingDictionary } from "./landing.types";

export const landingPt: LandingDictionary = {
  meta: {
    title: "Niara — Espaço do Dinheiro",
    description:
      "Aprenda, gerencie e invista com AI agents ou diretamente. A Niara roda em redes públicas de teste: tokens de teste, sem valor real.",
  },
  ticker: {
    ariaLabel: "Mercados",
    quoteNote: (source, time) => `${source}, ${time}`,
    tapeSource: "Dados de mercado do TradingView. Não são preços da Niara.",
    tapeCfds: "SPX500, NAS100, GOLD e similares são CFDs, não índices oficiais.",
  },
  motion: { pause: "Pausar as animações", play: "Retomar as animações" },
  hero: {
    heading: "Niara",
    subtitle: "Espaço do Dinheiro",
    text: "Aprenda, gerencie e invista com AI agents ou diretamente.",
    orbName: "Nia-ORB",
    orbText: "por estes assistentes",
    entriesNote: "Esses nomes pertencem aos seus donos. A Niara não tem parceria com eles.",
    comingSoon: "Em breve",
    open: "Abrir",
    newTab: "(abre em uma nova aba)",
    testnet: "Somente testnet: tokens de teste, sem valor real.",
    scroll: "Role para descobrir",
  },
  orb: {
    button: "Falar com a Nia-ORB no WhatsApp",
    comingSoon: "A Nia-ORB no WhatsApp chega em breve.",
    close: "Fechar",
  },
  sections: {
    exchange: {
      heading: "Exchange",
      text: "Compre e venda valores mobiliários tokenizados a partir da sua própria carteira, por enquanto em redes de teste. A Niara aprova cada listagem e nunca guarda os seus ativos.",
      facts: [
        "Sua ordem é uma mensagem que você assina. O motor de ordens da Niara faz o cruzamento, e o negócio é liquidado on-chain em uma única transação.",
        "Os contratos limitam a taxa de negociação a 0,5%. O emissor de um ativo elegível recebe de volta 20% dessa taxa.",
        "Os contratos estão em quatro redes de teste: Solana devnet, Base Sepolia, Robinhood Chain testnet e Tempo testnet.",
      ],
      note: "As luzes deste globo vão mostrar onde estão os usuários da Niara. Esse dado ainda não existe, então hoje todos os países aparecem iguais.",
      link: "Abrir o terminal de testnet",
    },
    sme: {
      heading: "PMEs",
      text: "Para pequenas e médias empresas captarem recursos oferecendo a investidores partes tokenizadas do seu capital. Ofertas reais estão planejadas; hoje é uma demonstração.",
      facts: [
        "Você pode testar o caminho inteiro: a empresa se cadastra e publica uma oferta, e o investidor reserva uma parte.",
        "Investimentos de teste são registrados na Ethereum Sepolia e na Solana devnet, com tokens de teste.",
        "As ofertas que aparecem são fictícias. As reais dependem de autorização da CVM.",
      ],
      link: "Abrir a Niara PMEs",
    },
    wallet: {
      heading: "Wallet",
      text: "Uma conta que você abre com uma passkey: seu rosto, sua digital ou o PIN do aparelho. Não há senha nem frase de recuperação.",
      facts: [
        "As chaves ficam nos seus aparelhos ou no seu gerenciador de senhas. A Niara não guarda nenhuma parte delas.",
        "Um agente de IA recebe uma chave própria, com limites que o programa impõe on-chain. Acima do limite, só você pode aprovar.",
        "Funciona na Solana devnet, com tokens de teste, e não passou por auditoria.",
      ],
      link: "Abrir a Niara Wallet",
    },
    register: {
      heading: "Register",
      text: "Prova on-chain de que um documento existia, de quem o assinou e quando.",
      facts: [
        "Seu arquivo nunca sai do navegador. Só a impressão digital SHA-256 dele vai para a rede.",
        "Você assina com a sua própria carteira, em qualquer uma de seis redes públicas de teste.",
        "O registro é uma evidência a mais. Não substitui o cartório e não tem efeito jurídico automático.",
      ],
      link: "Abrir o Niara Register",
    },
  },
};
