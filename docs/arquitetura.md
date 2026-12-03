# Arquitetura — portifolio-ga

## Stack

Next.js 16.4.6, React 19.3.0, TypeScript, CSS com tokens, Archivo/JetBrains Mono (`next/font`), three.js 0.187.0 e Lenis 1.3.27. Tailwind CSS e Simple Icons foram removidos no redesign de 02/12/2026. Playwright é dependência de desenvolvimento para checks de navegador. Node.js 22 é a versão de referência da CI e da produção. Use `npm ci` para reproduzir o lockfile.

Next.js e eslint-config-next passaram de 16.4.0 para 16.4.3 em 26/10/2026 para corrigir vulnerabilidades reportadas pelo npm audit, não apenas por atualização de versão. A dependência transitiva Zod também recebeu correção compatível. O audit terminou sem vulnerabilidades conhecidas.

Na preparação da publicação, Next.js e eslint-config-next foram atualizados para 16.4.6. O audit das dependências de produção voltou a reportar zero vulnerabilidades conhecidas.

## Rotas e documento

- `/`: `src/app/(pt-BR)/page.tsx` e layout raiz em português.
- `/en`: `src/app/(en)/en/page.tsx` e layout raiz inglês.
- Não há `src/app/layout.tsx` ou `src/app/page.tsx` concorrendo com os grupos.
- Os layouts importam `PortfolioDocument`: um único html/body/main por documento, lang correto, fontes, skip-link, Navbar, Footer e JSON-LD Person.
- `HomeContent` compõe os mesmos componentes nos dois idiomas: Hero → Projetos → Sobre → Stack → Interesses → Contato.
- Cada layout é uma raiz; trocar de idioma pode carregar um novo documento. IDs e âncoras permanecem iguais nos dois idiomas.

## Conteúdo e traduções

Fatos, URLs e textos pessoais vivem em `src/data/portfolio.ts`. `getPortfolio(locale)` retorna os textos do idioma preservando os dados comuns. `ProjectKey` define os IDs de projeto; `Record<ProjectKey, ProjectCopy>` exige tradução para todos eles. Tecnologias adicionais da migração incompleta não foram assumidas como habilidades confirmadas.

`src/i18n/dictionary.ts` exige os mesmos rótulos de interface em PT/EN. `src/lib/section-links.ts` constrói links a partir do dicionário; não existe link público para experiência vazia. A seção antiga de experiência permanece disponível para futura integração com dados reais.

## Componentes e acessibilidade

Server Components por padrão. Navbar é cliente para o disclosure mobile e indicador de seção ativa; ProjectGallery gerencia galeria/ampliação; MotionEnhancements aplica entradas progressivas via IntersectionObserver. Menu com Enter/Espaço, Escape, clique fora e fechamento ao passar para desktop. Ao escolher uma seção no mobile, o foco vai para o destino, que recebe tabindex=-1. Não há focus trap, pois não é modal.

Um h1 por página, headings por seção, IDs únicos, foco visível, skip-link, offsets para navbar fixa, accordion nativo e rótulos de nova aba traduzidos. mailto não abre nova aba. Respeito a prefers-reduced-motion. CTAs usam branco sobre blue-600; links de texto usam azul claro/ciano com contraste sobre o fundo escuro. Validação por navegador não equivale a certificação WCAG completa.

Cards usam ações explícitas para site e GitHub; a imagem do destaque é um botão acessível para ampliar a captura em um dialog nativo. Isso facilita selecionar texto e distinguir demonstração de repositório. Secundários usam details/summary. Nenhuma URL pendente gera link falso.

## Arquivos estáticos e currículo

- `public/projetos/alambrado.webp`: captura real do site público, autorizada no contexto da revisão pelo autor. Servida via next/image com sizes responsivo e lazy loading.
- `public/curriculos/`: PDFs `guilherme-aguiar-pt-br.pdf` e `guilherme-aguiar-en.pdf`.
- `src/lib/resume.ts`: detecta o PDF do idioma no servidor durante a renderização estática. Links de download aparecem na navbar/contato somente quando ele existe. Rebuild/restart necessário ao adicionar PDFs.
- `public/og.png`: imagem social 1200×630, gerada por `scripts/generate-social-image.mjs` a partir de SVG; não é uma imagem de projeto fabricada.
- `src/app/icon.svg`: favicon GA.; favicon do template removido.

## SEO

`src/lib/metadata.ts` gera title, description, Open Graph e Twitter por idioma. JSON-LD Person usa nome, atuação, e-mail e perfis confirmados.

A variável `SITE_URL` deve ser a origem pública confirmada do PORTFÓLIO. Quando definida antes do build, habilita metadataBase, canonical, hreflang recíproco, og:url, imagem social e URLs no sitemap. Sem domínio, o sitemap fica vazio e não são inventadas URLs. `robots.ts` permite crawling e anuncia o sitemap somente com domínio configurado. `.env.example` está versionável.

## Qualidade e publicação

Checks: `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:e2e`. Os testes de produção em Chromium cobrem os dois idiomas em 320/375/768/1024/1440 px, conteúdo, imagem, teclado, seleção de idioma e integridade estrutural. Workflow `.github/workflows/quality.yml` executa os checks em push/PR.

Commits e pushes são de responsabilidade do proprietário. Deploy exige autorização explícita. A Vercel está ligada à branch `main` do repositório e publica o domínio `guilhermeaguiar-dev.vercel.app`. Os dados de experiência continuam pendentes.

## Posicionamento de conteúdo atualizado

Apresentação profissional: Software Developer / Desenvolvedor de Software. O hero descreve o foco atual de parte dos projetos em front-end. Sobre apresenta a graduação em Ciência da Computação, a prática no estágio de TI e o desenvolvimento de aplicações completas. O card de foco reúne áreas de estudo, e Além do código descreve projetos próprios e experimentos. Os textos em português e inglês distinguem prática confirmada, estudo e interesse.

## Galeria, navegação e movimento — revisão autorizada

- `ProjectGallery` recebe as três capturas reais (início, catálogo e carrinho vazio) e rótulos traduzidos. A prévia mantém a captura exibida enquanto a próxima carrega e sobrepõe temporariamente as duas durante o fade. A versão ampliada é renderizada somente ao abrir o dialog nativo.
- Ampliação via botão com aria-haspopup=dialog; fechamento por botão, Escape e backdrop; foco retorna ao acionador. Rolagem do body é bloqueada apenas enquanto aberto e restaurada no fechamento/unmount. O dialog nativo fornece modalidade; um ciclo explícito de Tab/Shift+Tab mantém o foco nos controles internos.
- `Navbar` atualiza aria-current=location ao rolar, usando listener passivo e requestAnimationFrame; recalcula as posições das seções, inclusive após expansão de projetos. PT/EN continuam sem prefetch entre layouts raiz.
- `MotionEnhancements` observa títulos e cards abaixo da primeira viewport, aplica uma entrada de 360 ms uma única vez e desconecta o observer no unmount. Não deixa conteúdo oculto aguardando JavaScript.
- Hero usa sequência CSS curta; cards com links respondem com elevação apenas em dispositivos com hover/ponteiro preciso; setas respondem também ao foco por teclado.
- Menu usa transição discreta de display quando suportada. Accordion permanece details/summary, com interpolação de tamanho em navegadores compatíveis e fallback nativo nos demais.
- prefers-reduced-motion desativa animações e transições, incluindo pseudo-elementos, dialog/backdrop e movimento no hover. Nenhuma biblioteca de animação foi adicionada.

## Complemento: cinco efeitos de interação

1. A galeria separa captura solicitada de captura exibida. Mantém a imagem anterior até o onLoad da próxima e faz crossfade de 200 ms via Web Animations API. Área com aspect-ratio fixa; cliques rápidos cancelam a transição anterior e somente o último pedido pode concluir. Falha de carregamento preserva a captura anterior.
2. IntersectionObserver distribui atrasos de 60 ms entre cards irmãos que entram juntos na viewport, limitados a 180 ms. Cada card entra uma vez; foco por teclado elimina espera visual. Conteúdo continua visível sem JavaScript.
3. A navbar usa um indicador decorativo compartilhado em cada conjunto de links, com transição de posição/largura de 220 ms. useLayoutEffect e ResizeObserver alinham o indicador ao link ativo no desktop e no menu mobile. aria-current continua sendo o estado acessível.
4. Controles recebem compressão de 3% em :active, com transição curta. O efeito é desativado com movimento reduzido.
5. O dialog usa os limites da miniatura e do modal para interpolar posição e escala na abertura (260 ms) e retorno (200 ms). Escape, backdrop e botão compartilham o fechamento; cliques repetidos são protegidos. Ativar movimento reduzido durante uma animação a finaliza imediatamente. Sem Element.animate, as operações são instantâneas.

Nenhuma dependência ou biblioteca de animação foi adicionada.

## Prévia do projeto e estados da galeria

A abertura usa a captura WebP já autorizada do catálogo do Alambrado, servida diretamente. O link leva ao case na própria página. Na galeria, a seleção representa a captura exibida. Enquanto uma nova captura carrega, um status traduzido informa o progresso e o controle solicitado tem indicação visual própria. Em caso de falha, a captura anterior permanece visível e a nova tentativa devolve o foco ao controle correspondente.

## Rolagem suave e revelação ao rolar — 30/11/2026

- `SmoothScroll` (`src/components/smooth-scroll.tsx`): Lenis 1.3.27 fixado, com a configuração do site Atend-Car (lerp 0.09, wheelMultiplier 0.9, âncoras em 1,3 s até o `scroll-margin-top`, hash no histórico e foco no destino). Skip-link, cliques com modificador, toque e teclado continuam nativos; dialog e menu mobile excluídos; desligado com movimento reduzido.
- `MotionEnhancements`: títulos h2 (`data-words`, palavras separadas no servidor por `RevealWords`) sobem de uma máscara; blocos `data-fade` entram com fade e 22 px, 90 ms entre irmãos. O esconderijo só vale sob `html.js`; foco por teclado revela na hora; movimento reduzido mostra tudo. A subida usa `translate` para não conflitar com o hover.
- Ícones de marca da Stack nas cores oficiais; cor com contraste abaixo de 3:1 sobre `--surface` usa `--primary`.

## Redesign editorial — 02/12/2026

Aprovado pelo usuário a partir do mockup v2. Implementado na branch `feat/redesign-editorial`.

### Composição
`HomeContent`: Hero → Projetos (índice) → Case Alambrado → Sobre → Tecnologias → Além do código → Contato. Ids estáveis: `inicio`, `projetos`, `case`, `sobre`, `stack`, `beyond-the-code`, `contato` (`src/lib/section-links.ts`).

| Arquivo | Papel |
|---|---|
| `components/hero/hero.tsx` | Abertura (servidor): nome, texto, ações, fatos. |
| `components/hero/hero-stage.tsx` | Cliente: decide se carrega o 3D, liga/desliga a cena, legenda. |
| `components/hero/hero-scene.ts` | Cena three.js sem React: `createHeroScene()` → `setActive`, `setTheme`, `setPinned`, `dispose`. |
| `components/hero/layers-illustration.tsx` | SVG isométrico estático (fallback e estado inicial). |
| `components/projects/project-index.tsx` | Filtro por tecnologia e prévia que segue o cursor. |
| `components/projects/case-study.tsx` | Case preso na tela com etapas guiadas pela rolagem. |
| `components/scroll-scenes.tsx` | Um rAF por quadro: recuo da abertura, folha com raio, recuo ao sair, progresso. |
| `components/smooth-scroll.tsx` | Lenis + `scrollToTarget()`/`focusSection()` compartilhados. |
| `components/command-palette.tsx` | `<dialog>` com `/` ou Ctrl/⌘+K; ao fechar, o foco volta a quem abriu (ou vai ao destino do comando escolhido). |
| `components/section-rail.tsx`, `navbar.tsx` | Leem a seção ativa de `lib/active-section.ts` (uma escuta de rolagem para todos, via `useSyncExternalStore`). |
| `lib/theme.ts` | Script anterior à pintura, leitura e troca do tema. |
| `lib/ui-events.ts` | Eventos entre componentes distantes: abrir paleta, aviso, copiar e-mail. |

### Dados
`Project.kind` (`public`, `internal`, `academic`, `personal`) substitui `isAcademic`; a etiqueta "Pessoal" do Orbit foi aprovada pelo usuário no mockup. `Project.gallery` guarda as capturas do case; rótulos e descrições das etapas ficam no dicionário. `getPortfolio().projectIndex` entrega a ordem do índice. `filterTechnologies` define os chips do filtro. O componente antigo de experiência foi removido; os dados pendentes continuam em `portfolio.ts`.

### Desempenho
- three.js fica em um pedaço próprio (cerca de 131 KB gzip), importado com `import()` quando a abertura está visível e o navegador ocioso; não entra no HTML inicial.
- O 3D não carrega com movimento reduzido, economia de dados ou sem WebGL 2. A cena só desenha com a abertura visível, a aba em primeiro plano e antes de ser coberta; pixel ratio limitado a 1,75 e sombra 1024².
- Efeitos de rolagem leem o layout antes de escrever e animam apenas `transform`/`opacity` (e o raio de uma única seção).
- Medição local (produção, Chromium headless, 1440 px): CLS 0, LCP ~160 ms, rolagem a 60 fps.

### Testes
`tests/portfolio.spec.ts` (375/768/1440 px, movimento reduzido) e `tests/motion.spec.ts` (1440 px, animado, WebGL por SwiftShader). Headless, dois processos. 25 testes.

## Animações e arquitetura — 02/12/2026

Aprovados pelo usuário a partir da revisão com emil:improve-animations e mattpocock-skills:improve-codebase-architecture (A2, A3, A5, A6, A7, C1–C5; A1 e A4 recusados: a paleta mantém a animação de abertura e o movimento reduzido continua sem transições).

- **Apresentação de projetos (`lib/projects.ts`):** `projectDestination` é a única regra de destino (case → site → repositório) e `toProjectEntries` entrega Projects prontos para o índice e a paleta. `Project.inUse` marca o projeto em operação exibido na abertura; `hero.sqlTable` vem do dicionário.
- **Registro de seções (`lib/section-links.ts`):** id, rótulo, `titleId` e numeração vêm de uma lista ordenada. `PageSection` aplica id, `aria-labelledby` e foco; `SectionHeading` e `SectionIndex` leem o registro. Os rótulos repetidos do dicionário foram removidos.
- **Quadro de rolagem (`lib/scroll-frame.ts` + `lib/scroll-progress.ts`):** uma escuta de scroll/resize e um `requestAnimationFrame` para a página; cada quadro roda todas as leituras de layout antes das escritas. Cenas, seção ativa, palco 3D e case são consumidores; os cálculos de progresso são funções puras.
- **Física do 3D (`hero/hero-motion.ts`):** `stepMotion(estado, entrada, dt)` é puro e independente da taxa de quadros (suavização por `damp` em `lib/motion.ts`, inércia por integral exata). Em 120/144 Hz o movimento tem a mesma velocidade que em 60 Hz. A prévia do índice usa o mesmo `damp`.
- **CSS Modules:** `globals.css` guarda tokens, base, primitivos compartilhados (`wrap`, `mono`, `btn`, `chip`, `tag`, cabeçalhos de seção), revelação dos títulos e movimento reduzido. Cada seção tem seu `*.module.css` ao lado do componente, com as próprias media queries. Testes e scripts usam atributos de dados (`data-hero-stage`, `data-project`, `data-rail`, `data-toast`…) em vez de classes.
- **Animações:** tokens `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` e escala `--duration-*`; movimentos de hover só com `(hover: hover) and (pointer: fine)`; compressão de 0,97 em chips e controles da navbar; prévia surge de 0,95; trilho e legenda animam `scaleX`; o pulso usa um pseudo-elemento com transform/opacidade.
- **Correção:** com `display: contents` no agrupador de tipo e etiqueta, a etiqueta ocupava a coluna das tecnologias no desktop; as colunas agora são explícitas a partir de 900 px.

**Testes:** Vitest (`npm run test:unit`, 11 testes, também na CI) e Playwright (`npm run test:e2e`, 37 testes, só arquivos `*.spec.ts`).
