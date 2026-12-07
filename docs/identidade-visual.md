# Identidade Visual — GA.

> Redesign editorial aprovado pelo usuário em 02/12/2026 (mockup v2). Substitui a
> paleta azul-marinho, a Geist e os cards com borda das versões anteriores; o
> histórico fica no fim do documento.

## Marca
- **Nome:** GA.
- **Acentuação:** o ponto final do monograma, do nome na abertura e do título do case é azul (`--accent`).
- **Princípio:** a tipografia carrega o layout. Sem cards, sem gradientes de fundo, sem rótulos ciano espaçados. Blocos separados por linhas finas.

## Paleta (tokens em `src/app/globals.css`)
| Token | Claro (padrão) | Escuro | Uso |
|---|---|---|---|
| `--bg` | `#F4F3EF` | `#0F0F0E` | Fundo "papel" |
| `--paper` | `#FBFAF7` | `#171715` | Paleta, janela do case, teclas |
| `--ink` | `#121211` | `#ECEBE6` | Texto, botão primário, linhas fortes |
| `--muted` | `#646360` | `#9A988F` | Texto secundário, rótulos mono |
| `--line` | `#DCD9D1` | `#2B2A27` | Divisórias e contornos |
| `--hover` | `#EAE7DF` | `#1E1D1B` | Linha do índice em foco, opção ativa |
| `--accent` | `#2557E8` | `#6A93FF` | Ponto da marca, filtro ativo, barras de progresso |
| `--success` | `#157347` | `#4CC88A` | Etiqueta "Público" (5,29:1 no claro) |

Sem escolha salva, o tema segue o sistema (`prefers-color-scheme`); a escolha do botão fica em `localStorage` (`ga-theme`). O tema e a cor da barra do navegador são aplicados antes da primeira pintura.

## Tipografia
- **Archivo** (`--font-display`), variável com eixo de largura (`wdth` 62–125):
  - nome da abertura: peso 850 / 300, largura 125, `clamp(44px, 6.4vw, 94px)`;
  - títulos de seção: forte 800 + parte leve 300, largura 118, `clamp(38px, 5vw, 72px)`;
  - texto: largura 100, 17 px, entrelinha 1,55.
- **JetBrains Mono** (`--font-mono`), 11–12 px (trocou a Martian Mono em 03/12/2026, aprovada após comparação lado a lado): numeração de seções (`01 / Projetos`), rótulos, filtros, etiquetas e dicas.

## Componentes
- **Navbar:** fixa, translúcida com blur; links com sublinhado que se desenha; botão de busca com lupa, a palavra "Buscar" e a tecla `/` no desktop; abaixo de 900 px a busca sai da barra e vira o item "Buscar no site" no fim do menu. PT/EN, tema e menu em tela cheia abaixo de 900 px (painel fora da navbar, fundo travado e inerte). Alvos de 44 px no celular. Barra de progresso de 1 px na base.
- **Favicon e imagem social:** fundo papel, "GA" em peso forte e ponto azul; o favicon troca de cores com o tema do sistema.
- **Abertura:** fixa no desktop. Nome em duas linhas, texto e duas ações à esquerda; ilustração 3D de três camadas à direita (banco de dados, API, interface) com legenda; três fatos confirmados na base.
- **Seções:** grade de 200 px (numeração mono) + conteúdo; respiro de 120 px (88 px no celular).
- **Índice de projetos:** linhas com número, nome, tipo, tecnologias, etiqueta (`Público`, `Interno`, `Acadêmico`, `Pessoal`) e seta. Filtro por tecnologia em chips; prévia flutuante com captura real ou cartão tipográfico.
- **Card de projeto:** diálogo nativo em `--paper`, borda de 1 px, raio 6 px, até 640 px e 88 dvh com rolagem interna. Cabeçalho mono (índice `05 / 07`, etiqueta, tipo), nome em Archivo 800 largo com ponto azul, imagem 16:10 sem margem no topo, linhas Contexto/Contribuição/Resultado separadas por filetes (rótulo mono à esquerda, uma coluna abaixo de 560 px), tecnologias em chips e rodapé fixo com botão primário "Ver no GitHub ↗" e secundário com contorno. Fundo com tinta translúcida e blur leve; entrada com fade + subida de 12 px e escala .98 → 1 (220 ms). Abaixo de 640 px vira bottom sheet com alça e sobe de baixo.
- **Case:** passos numerados com barra de progresso azul e janela de navegador com as capturas.
- **Botões:** primário em `--ink` (hover em `--accent`), secundário com contorno; raio 6 px; compressão para `scale(.97)` ao pressionar.
- **Raios:** 6 px (controles), 10 px (janelas), 12 px (paleta); chips em pílula.

## Movimento
- Entrada única da abertura (nome sobe de uma máscara, demais blocos em sequência curta).
- Títulos de seção sobem palavra a palavra ao entrar na tela. Parágrafos, grupos e itens nunca ficam escondidos (sem fade em blocos).
- Abertura recua (escala 0,92 e opacidade) enquanto Projetos desliza por cima com cantos de 28 px que se alinham ao topo; conteúdo de cada seção recua ao sair.
- Case: a seção fica presa por três telas e a rolagem troca as capturas.
- Somente `transform`, `opacity` e uma variável de raio são animados na rolagem.
- Animações, transições, Lenis e 3D rodam independentemente de preferências do sistema (decisão do usuário em 07/12/2026); o 3D só depende de WebGL 2 (sem ele, fica a ilustração SVG estática).

## Acessibilidade
- Contraste AA nos dois temas; foco visível em `--accent`; skip-link; um `h1`.
- Alvos de toque de 40–46 px nos controles e 44 px nos links do contato e rodapé.
- A paleta usa `<dialog>` nativo com combobox e `aria-activedescendant`.

---

## Histórico das versões anteriores

## Revisão de UI/UX — 26/10/2026

- Preservada a marca GA., fundo escuro, Geist e acentos azul/ciano.
- Container compartilhado de até 1152 px; seções com 64–80 px de respiro, interesses com 48–56 px, em vez de padding uniforme muito alto.
- Hero mais compacto, com nome em destaque, proposta profissional, acesso a projetos e contato, e referência ao Alambrado.
- Projetos antes de Sobre; destaque com captura real, contexto, participação e resultado qualitativo.
- Interesse pessoal usa itens mais compactos com descrições; nenhuma experiência foi inventada.
- Tokens de secundário/borda ajustados para legibilidade: #A4B1C2 e #253040. CTA primário permanece #2563EB com branco; acento da marca continua #3B82F6.
- Alternância PT/EN na navbar, estado ativo visível, áreas de toque e foco. Sem botões de currículo desabilitados ou placeholders públicos.
- Documento e componentes têm a mesma hierarquia em português e inglês.
- Tecnologias dentro dos cards de Stack e Projetos aparecem uma por linha, com alinhamento vertical, em todas as larguras. As seis categorias de Stack formam uma grade de até três colunas.

## Refinamento de cards e animações

- Destaque Alambrado usa fundo `--surface` (#111827) também ao redor da imagem; verde decorativo #101a16 removido. A identidade verde aparece somente nas capturas reais do projeto.
- Coluna visual maior e centralizada verticalmente, com proporção original das imagens, borda discreta e seletor de captura. Tecnologias seguem uma por linha.
- Visitar site é ação primária; GitHub é secundária quando há demonstração. Cards irmãos alinham as ações pela base.
- Navbar marca a seção atual com texto e sublinhado ciano. Hover de cards interativos sobe 3 px; setas deslocam 2 px; entradas usam até 12 px.
- Animações rodam independentemente de preferências do sistema (decisão do usuário em 07/12/2026); foco e controles permanecem funcionais.

## Complemento de movimento autorizado

- Galeria: fade de 200 ms após carregar a próxima captura, com enquadramento estável.
- Cards: sequência de 60 ms entre irmãos visíveis, até 180 ms de atraso.
- Navbar: um sublinhado compartilhado desliza entre links, em vez de reaparecer em cada um.
- Controles: compressão discreta para scale(.97) durante o pressionamento.
- Imagem ampliada: modal cresce a partir da miniatura e retorna a ela ao fechar.
- As animações (CSS e JavaScript) não consultam preferências de movimento do sistema.

## Refinamento do portfólio — 25/11/2026

- A abertura tem uma apresentação mais curta e uma prévia clicável com a captura real do catálogo do Alambrado. A composição fica lado a lado a partir de 768 px e empilha texto, ações e prévia no celular.
- O case começa pela contribuição confirmada e pelas ações de site e código. A galeria fica ao lado no desktop e vem logo depois no celular. Contexto, resultado e tecnologias completam o case, com as tecnologias mantidas uma por linha.
- A hierarquia usa títulos descritivos. Os outros projetos usam cartões e uma lista expansível contínua. Sobre, Tecnologias, Além do código e Contato alternam listas, superfícies e divisórias para diferenciar cada seção.
- Gradientes localizados e estados de foco, seleção e carregamento dão profundidade e retorno visual. O seletor de idioma tem alvos de 44 px. A paleta GA. e Geist continuam como base.

- O card do Alambrado usa uma prévia de até 416 px com ampliação disponível e um rodapé compacto de contexto, resultado e tecnologias. Os controles de galeria continuam com 44 px de altura.

## Revisão de design — 30/11/2026 (sobre a interface renovada)

- Tracking dos títulos grandes aliviado (nome do Hero -0,045em, títulos de seção -0,035em): as letras se tocavam em tamanhos de display.
- Hero ocupa a primeira tela (`min-height: 100svh`, conteúdo centralizado).
- Escala de raios: 6 px (controles e chips), 12 px (mídias e painéis internos), 18 px (blocos e cards).
- Tecnologias dos projetos em lista mono compacta, uma por linha, sem borda (mesmo estilo do case Alambrado); em cards internos e no destaque sem imagem, duas colunas a partir de 768 px.
- Destaque sem imagem (TransLog) com colunas 1,25fr/1fr, sem o vazio no centro.
- Seletor de idioma no mesmo tamanho de fonte dos links da navbar (14 px).

## Movimento — tokens (02/12/2026)

| Token | Valor | Uso |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entradas, saídas e respostas da interface |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Movimentos dentro da tela |
| `--duration-fast` | 160 ms | Compressão, hover de cor |
| `--duration-base` | 250 ms | Menus, trilho, filtros, aviso |
| `--duration-slow` | 400 ms | Troca de etapa do case, sublinhados |
| `--duration-scene` | 600 ms | Fade do 3D |
| `--duration-entrance` / `--duration-reveal` / `--duration-draw` | 800 / 900 / 1200 ms | Entrada da abertura, títulos, linha do índice |

Hover com deslocamento só em dispositivos com mouse. O nome da abertura sobe de uma máscara (`clip-path`) que é liberada ao fim da entrada, para não cortar as descendentes (o "g" de Aguiar) em nenhuma fonte ou navegador.
