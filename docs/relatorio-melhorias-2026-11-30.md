# Relatório de mudanças propostas — 30/11/2026

Análise do portfólio com três skills de design: **taste-skill** (layout, copy, movimento e checagem em navegador), **ui-ux-pro-max: brand** (voz, identidade e consistência) e **ui-ux-pro-max: design** (tokens e sistema de design). Inclui também a rolagem suave implementada nesta etapa, no mesmo padrão do site Atend-Car.

Nenhum dado profissional foi inventado. Itens que dependem de informação do autor estão marcados como **a confirmar**.

## 0. Implementado nesta etapa: rolagem suave (Lenis)

Mesma configuração do Atend-Car (`atendsite/builds/atend-car/site.js`): `lerp 0.09`, `smoothWheel`, `wheelMultiplier 0.9` e saltos de âncora com `duration 1.3`.

| Item | Detalhe |
|---|---|
| Dependência | `lenis@1.3.27` (versão fixada, publicada em 15/10/2026; o Atend-Car usa 1.1.13 local) |
| Componente | `src/components/smooth-scroll.tsx`, montado em `PortfolioDocument` ao lado de `MotionEnhancements` |
| Âncoras | Links `#...` da mesma página rolam com easing até o `scroll-margin-top` da seção (104 px, abaixo da navbar fixa); o hash vai para o histórico (`pushState`) e o destino recebe foco, como na navegação nativa |
| Exceções | O skip-link mantém o salto instantâneo; clique com Ctrl/Cmd/Shift/Alt fica nativo; o dialog da galeria e o menu mobile rolam por conta própria (`prevent`) |
| Toque e teclado | Continuam nativos (Lenis só suaviza a roda do mouse/trackpad) |
| Movimento reduzido | Lenis não inicia; se a preferência mudar durante o uso, é destruído/recriado |

Validação: lint, typecheck, build e os 50 testes Playwright (PT/EN, 320–1440 px) aprovados. Teste manual em Chromium: clique em "Conheça meu trabalho" anima o scroll (58 → 399 → 553 → 622 → 655 → 667 px) e termina com `#projetos` a 104 px do topo, focado e com hash correto; roda do mouse com inércia; sob `reduce`, a classe `lenis` sai do `<html>`.

**Observação da taste-skill:** a regra `effect-kind` reprova bibliotecas de scroll em páginas de "serviço". Mantido por pedido explícito do usuário; a implementação não move nenhum elemento com o scroll, apenas suaviza a rolagem.

## 1. Leitura dos verificadores

`copy-lint` (texto da página PT): **0 FAIL, 2 WARN**.
`consistency.mjs --quick` em 1440 e 390 px: 104 FAIL e 28 WARN. Muitos vêm de regras para sites de empresa (uma seção por tela, imagem em toda seção) que não se aplicam bem a um portfólio pessoal. A triagem abaixo separa o que vale corrigir do que deve ser ignorado.

| Achado | Quantidade | Decisão |
|---|---|---|
| `scroll-reveal`: cards e títulos entram com fade ao rolar | ~20 por largura | **Rever** (item 2.1) |
| `card-family`: cards com fundos/títulos diferentes (aside de Sobre, destaque Alambrado) | 8 | **Rever** parcialmente (item 3.2) |
| `no-visual` / `card-visual` em Sobre, Stack, Interesses, Contato | 5 | Parcial: só Stack (item 2.4) |
| `copy-headline`: h1 só com o nome | 1 | **Opcional** (item 4.1) |
| `copy-headings`: "Código com contexto." sem substantivo concreto | 1 | **Rever** (item 4.2) |
| `heading-scale`: h3 do Alambrado maior que os h2 vizinhos em peso visual | 1 | **Rever** (item 3.3) |
| `focus-ring`: seções com `tabindex=-1` sem contorno | 1 | Manter: é foco programático, não de Tab |
| `hero-screen`, `section-height`, `section-tile`, `fold-cut` | 6 | Parcial (item 2.2); "uma seção por tela" não será imposto |
| `share-meta`: sem `og:image` | 1 | Já mapeado: depende de `SITE_URL` (A5b) |
| `skip-link` | 1 | Falso positivo: o skip-link existe e é o primeiro Tab |
| `nav-labels`, `nav-family` | 7 | Menor (item 3.4) |
| `copy-em-dash` (7 travessões, limite 2), `copy-eyebrows` (6 rótulos) | 2 WARN | **Rever** (itens 4.3 e 4.4) |
| `effect-kind` (Lenis) | 1 | Mantido por pedido (seção 0) |

## 2. Layout e movimento (taste-skill)

### 2.1 Trocar o fade-in ao rolar por entrada mais contida — prioridade alta
`MotionEnhancements` anima títulos e cards de todas as seções ao entrarem na tela. A taste-skill lista "fade-in em toda seção" entre o que nunca fazer: com a rolagem suave, isso tende a parecer excessivo. Proposta: manter a entrada só no Hero (já existe) e no destaque Alambrado, deixar os demais cards em repouso. Menos código e menos trabalho de pintura.

### 2.2 Hero ocupando a primeira tela
Em 1440×900 o Hero termina em 781 px e o título de Projetos aparece no fim da dobra. Proposta: `min-height: calc(100svh - 80px)` com o conteúdo alinhado ao fim, para a primeira tela mostrar só a apresentação e os dois botões. Em 390 px, garantir que os botões fiquem visíveis sem rolar.

### 2.3 Hover dos cards
Cards sobem 3 px; a taste-skill recomenda 2 px e zoom de 1.02–1.03 na imagem dentro da moldura (hoje 1.015). Ajuste fino, só CSS.

### 2.4 Stack com mais presença visual
Os seis cards de Stack já têm ícones Simple Icons, mas monocromáticos e pequenos. Opção: ícones nas cores reais das marcas (React, TypeScript, Python, Java, Git...) com tamanho maior, mantendo os conceitos (IA, ML) em Lucide monocromático. Isso muda a regra atual de `identidade-visual.md` ("Lucide monocromático") e precisa de aprovação.

### 2.5 Sobre, Interesses e Contato
São seções de texto por natureza. Não se recomenda imagem de banco nem ilustração genérica. Uma foto real do autor em Sobre é a única imagem que cabe ali — **a confirmar** se o autor quer fornecer.

## 3. Consistência do sistema (brand + design)

### 3.1 Tokens fora do `:root`
O CSS tem cores soltas que já se repetem: `#2563eb`/`#1d4ed8` (CTA), `#253247` (estado ativo), `#3a4a61` e `#334155` (bordas fortes), `#567399` (borda de hover), `#182236` (hover de fundo), `#79b0ff` (link de projeto). Proposta: promover a tokens semânticos (`--action`, `--action-hover`, `--surface-active`, `--border-strong`, `--border-hover`, `--surface-hover`, `--link`) e registrá-los em `identidade-visual.md`. Sem mudança visual.

### 3.2 Uma família de cards
Hoje coexistem: card de projeto (`surface`, borda), destaque Alambrado (`surface` com coluna de imagem), aside de Sobre (`surface/60`), cards de Stack (`rounded-lg`), interesses (só borda superior) e Contato (`rounded-2xl`). Proposta: dois tipos apenas — card padrão (um raio, um fundo, uma borda) e card de destaque (Alambrado). Unificar raios em uma escala (ex.: 6 / 10 / 14 px).

### 3.3 Escala de títulos
O h3 "Alambrado" (`text-3xl`) compete com os h2 de seção. Proposta: escala única (h1 clamp atual, h2 ~2.25rem, h3 de destaque ~1.75rem, h3 de card ~1.25rem).

### 3.4 Navegação
Links da navbar em 14 px e seletor de idioma em 12 px (`nav-family`). Igualar o tamanho ou assumir o seletor como controle à parte. O checker também nota que "Sobre/Stack/Contato" são rótulos genéricos; para portfólio são convenção e podem ficar.

### 3.5 Documentação de identidade
`identidade-visual.md` ainda tem uma frase em inglês ("Always use generous spacing...") e diz "Ícones: Lucide", enquanto a Stack usa Simple Icons. Alinhar o texto ao que está implementado.

## 4. Voz e texto (brand + copy-lint)

### 4.1 h1 do Hero (opcional)
"Guilherme Aguiar." não diz a área. Em portfólio pessoal o nome no h1 é convenção, e o subtítulo "Software Developer" já cumpre o papel. Alternativa, se desejado: h1 com o nome e linha logo abaixo maior com o cargo, ou "Guilherme Aguiar, desenvolvedor de software". Decisão do autor.

### 4.2 Títulos de seção
"Código com contexto." (Sobre) é abstrato. Sugestão: um título que nomeie o assunto, ex.: "Sobre mim e o que estudo". "Projetos que saíram do papel.", "As ferramentas do caminho." e "Curiosidade que vira aprendizado." passam no lint; manter ou simplificar fica a critério do autor.

### 4.3 Rótulos acima dos títulos
Seis eyebrows (Software Developer, numeração 01–05, "Projeto em destaque", "Sistema interno"...). A skill recomenda no máximo dois. Proposta: manter o kicker do Hero e os rótulos de tipo nos cards; remover a numeração 01–05 das seções.

### 4.4 Travessões
Sete travessões no corpo (limite 2). Trocar por vírgula, dois-pontos ou ponto onde for natural, em PT e EN.

### 4.5 Ação principal
O botão principal do Hero é "Conheça meu trabalho ↘" e o fechamento usa "Enviar e-mail". O checker pede a mesma ação repetida no fechamento. Para portfólio, as duas ações fazem sentido; apenas garantir verbo + objeto ("Ver projetos" em vez de "Conheça meu trabalho") se quiser maior clareza.

## 5. Manutenção

- `npm audit`: **8 vulnerabilidades moderadas** no Next.js 16.4.3 (cache poisoning, exposição de cookie em Edge, entre outras). Correção: Next.js e eslint-config-next 16.4.6. O build já exibe o aviso. Recomenda-se uma etapa curta só para essa atualização, com build e testes.
- Performance >90 no Lighthouse continua pendente; os itens 2.1 (menos animação ao rolar) e 3.1 ajudam de forma marginal. Medir no deploy (A5b).

## 6. Ordem sugerida das próximas etapas

Cada uma exige autorização separada (AGENTS.md):

1. Atualizar Next.js para 16.4.6 (segurança).
2. Movimento: itens 2.1, 2.2 e 2.3.
3. Sistema: tokens e família de cards (3.1–3.4) + atualização de `identidade-visual.md` (3.5).
4. Texto PT/EN: itens 4.2–4.5 (e 4.1 se o autor quiser).
5. Stack com ícones coloridos (2.4), se aprovado.
6. Foto do autor em Sobre (2.5) — **a confirmar**.

## Limites desta análise

Checker da taste-skill em modo `--quick` (sem varredura de hover, formulários e reduced motion completos), Chromium apenas, página PT. Não houve teste com leitor de tela nem em Safari/Firefox.
