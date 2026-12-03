import type { Dictionary } from "./dictionary";

export const ptBR: Dictionary = {
  nav: {
    projects: "Projetos",
    case: "Case",
    about: "Sobre",
    stack: "Tecnologias",
    contact: "Contato",
    label: "Navegação principal",
    open: "Abrir menu de navegação",
    close: "Fechar menu de navegação",
    language: "Selecionar idioma",
    resume: "Currículo em PDF",
    palette: "Abrir navegação rápida",
    paletteShort: "Navegar",
    theme: "Alternar tema claro ou escuro",
    sections: "Seções da página",
  },
  skip: "Pular para o conteúdo",
  newTab: " (abre em uma nova aba)",
  hero: {
    kicker: "Desenvolvedor full-stack",
    course: "Ciência da Computação · 4º período",
    description:
      "Construo sistemas para uso real, do banco de dados à interface. Parte do que desenvolvi já está em operação.",
    projects: "Ver projetos",
    contact: "Falar comigo",
    stageLabel:
      "Ilustração 3D de três camadas empilhadas: banco de dados, API e interface",
    dragHint: "Arraste para girar",
    sqlTable: "projetos",
    layers: ["Banco de dados", "API", "Interface"],
    facts: {
      live: "Em operação",
      online: "No ar",
      projects: "Projetos",
      count: "{n} no índice",
    },
  },
  projects: {
    title: ["Índice de", "projetos"],
    filterLabel: "Filtrar por",
    filterAll: "Todos",
    total: "{n} projetos",
    filtered: "{n} de {total} projetos usam {tech}",
    kinds: {
      public: "Público",
      internal: "Interno",
      academic: "Acadêmico",
      personal: "Pessoal",
    },
    website: "Visitar site",
    repository: "Ver código",
  },
  case: {
    lead: "E-commerce de camisas de futebol. Planejei, desenvolvi e publiquei o site sozinho, da organização das páginas ao deploy na Vercel.",
    steps: {
      home: {
        title: "Início",
        text: "Identidade própria e acesso direto às coleções.",
      },
      catalog: {
        title: "Catálogo",
        text: "Navegação por coleções e ligas, com páginas de produto.",
      },
      cart: {
        title: "Carrinho",
        text: "Seleção de tamanho e finalização do pedido pelo WhatsApp.",
      },
    },
    website: "Visitar site",
    repository: "Ver código",
  },
  about: {
    pull: ["Começo pelo problema.", "Depois escolho a tecnologia que resolve."],
    focus: "Meu foco de estudo",
  },
  stack: { title: ["O que uso", "no dia a dia"] },
  beyond: { label: "Além do código", title: ["Fora do", "expediente"] },
  contact: {
    title: ["Vamos", "conversar?"],
    copyHint: "clique para copiar",
    copied: "E-mail copiado",
    openMail: "Abrir no app de e-mail",
    resume: "Baixar currículo",
  },
  palette: {
    label: "Navegação rápida",
    placeholder: "Para onde você quer ir?",
    goTo: "Ir para",
    actions: "Ações",
    projects: "Projetos",
    copyEmail: "Copiar e-mail",
    openGithub: "Abrir GitHub",
    openLinkedin: "Abrir LinkedIn",
    toggleTheme: "Alternar tema claro ou escuro",
    switchLanguage: "View in English",
    empty: "Nada encontrado",
    hintMove: "↑↓ navegar",
    hintOpen: "↵ abrir",
    hintClose: "esc fechar",
  },
  footer: {
    hint: "Pressione / em qualquer lugar para navegar",
    top: "Voltar ao início",
  },
  seo: {
    title: "Guilherme Aguiar | Desenvolvedor de Software",
    description:
      "Portfólio de Guilherme Aguiar, desenvolvedor de software. Projetos, estudos em front-end, Java e Python e interesses em Machine Learning, cibersegurança e automação.",
  },
};
