# GA. — Portfólio de Guilherme Aguiar

Portfólio pessoal de desenvolvimento de software, disponível em português (`/`) e inglês (`/en`). Reúne projetos, apresentação, tecnologias, estudos e canais de contato.

## Funcionalidades

- Abertura com ilustração 3D interativa (banco de dados, API e interface) em three.js, carregada sob demanda, com versão estática em SVG.
- Índice de projetos com filtro por tecnologia e prévia que acompanha o cursor.
- Case do Alambrado guiado pela rolagem, com capturas reais do site publicado.
- Transições entre seções: a abertura fica fixa e a seção seguinte desliza por cima; trilho lateral de seções e barra de progresso.
- Navegação rápida com `/` ou Ctrl/⌘+K, tema claro/escuro persistente e e-mail que copia com um clique.
- Navegação responsiva com indicação da seção atual e seleção de idioma; suporte completo a `prefers-reduced-motion`.
- Contato por e-mail, GitHub e LinkedIn; download de currículo por idioma quando o PDF estiver disponível.
- Metadata traduzida, imagem social e configuração de URLs de produção via `SITE_URL`.

## Tecnologias

Next.js App Router, React, TypeScript, CSS com tokens (sem framework de utilitários), Archivo e JetBrains Mono via `next/font`, three.js para a cena 3D e Lenis para a rolagem suave. Testes de navegador com Playwright.

As dependências estão em [package.json](package.json) e as versões resolvidas em [package-lock.json](package-lock.json). Use npm e mantenha o lockfile versionado.

## Executar localmente

Use Node.js 22 ou superior e npm. A CI usa Node.js 22. Os comandos são os mesmos no Windows e no Linux/Omarchy:

```sh
npm ci
npm run dev
```

O endereço padrão é http://localhost:3000. Se a porta estiver ocupada, consulte a URL exibida no terminal. A prévia usada durante o desenvolvimento pode estar em outra porta.

O projeto carrega Archivo e JetBrains Mono com `next/font`; a primeira compilação precisa acessar o provedor das fontes. Em produção, as fontes são servidas pelo próprio site.

## Variáveis de ambiente

Para configurar o domínio, copie [.env.example](.env.example) para `.env.local`, descomente a linha `SITE_URL` e preencha a origem pública confirmada deste portfólio, incluindo `https://`.

A variável pode ficar ausente em desenvolvimento. Quando definida antes do build, habilita canonical, hreflang, URLs de compartilhamento, imagem social e entradas do sitemap com URLs absolutas. Sem ela, o sitemap fica vazio e URLs de produção são omitidas.

`SITE_URL` deve apontar para o domínio do portfólio; o domínio do Alambrado pertence a outro projeto. Na hospedagem, configure a variável no ambiente de build.

Arquivos `.env` locais são ignorados pelo Git. Apenas `.env.example`, com instruções e valores de exemplo, deve ser versionado.

## Currículos

Adicione os PDFs finais em [public/curriculos/](public/curriculos/), com estes nomes exatos:

- Português: `guilherme-aguiar-pt-br.pdf`.
- Inglês: `guilherme-aguiar-en.pdf`.

Os botões aparecem apenas quando existe o arquivo correspondente ao idioma. Reinicie o desenvolvimento ou recompile depois de adicionar ou substituir PDFs.

Os currículos destinados ao site podem ser versionados. Tudo em `public/` fica publicamente acessível quando o site é publicado. Veja as [instruções da pasta](public/curriculos/README.md).

## Organização e conteúdo

| Local                   | Responsabilidade                                                     |
| ----------------------- | -------------------------------------------------------------------- |
| `src/app/`              | Rotas, layouts raiz de PT/EN, estilos, favicon, robots e sitemap.    |
| `src/components/`       | Seções e seus CSS Modules, navbar, paleta; `hero/` e `projects/`.    |
| `src/data/portfolio.ts` | Dados pessoais, projetos, tecnologias, URLs e traduções do conteúdo. |
| `src/i18n/`             | Textos da interface e contrato de tradução.                          |
| `src/lib/`              | Metadata, seções, seção ativa, tema, eventos de interface, currículo. |
| `public/`               | Capturas dos projetos, imagem social e PDFs públicos.                |
| `tests/`                | Testes de navegador.                                                 |
| `scripts/`              | Geração da imagem social.                                            |
| `.github/workflows/`    | Automação dos checks no GitHub Actions.                              |
| `docs/`                 | Arquitetura, identidade visual, projetos, roadmap e validação.       |

Conteúdo profissional e resultados devem usar informações confirmadas. Empresa, cargo, período e contribuições individuais ainda pendentes permanecem documentados; a seção vazia de experiência fica oculta.

## Qualidade e testes

```sh
npm run lint
npm run build
npm run typecheck
npm run test:unit
npx playwright install chromium
npm run test:e2e
```

Execute o build antes dos testes de navegador. Ele também gera os tipos de rotas usados pelo TypeScript na primeira instalação.

Playwright usa o build de produção na porta `3091`. A configuração local reaproveita um servidor existente nessa porta; antes de testar alterações, encerre a prévia antiga ou reinicie-a com o build atualizado.

Os testes de unidade (Vitest, `tests/unit/`) cobrem os módulos puros: física do 3D independente da taxa de quadros, cálculos de progresso da rolagem e destinos dos projetos. Não precisam de build nem de navegador.

A suíte de navegador roda sempre em modo headless, com no máximo dois processos, para não travar a máquina. Os testes funcionais cobrem PT/EN em 375, 768 e 1440 px com movimento reduzido: estrutura, destinos reais, filtro, menu móvel, idioma, paleta de comandos, cópia do e-mail, tema persistente e versão estática da abertura. Um teste separado (`tests/motion.spec.ts`, só em 1440 px) valida o 3D, o recuo da abertura, o case guiado pela rolagem e a navegação ativa.

## Pasta `.github`

**Esta pasta deve ser versionada e enviada ao GitHub junto do projeto.** Ela contém [quality.yml](.github/workflows/quality.yml), que configura o GitHub Actions para executar, em pushes e pull requests:

1. Instalação reproduzível com `npm ci`.
2. Lint, build e checagem de tipos.
3. Instalação do Chromium e testes Playwright.
4. Armazenamento dos resultados de navegador como artefato se houver falha.

Acompanhe as execuções na aba **Actions** do repositório, com GitHub Actions habilitado. O workflow atual executa validações; a publicação do site é uma configuração separada.

## Build e publicação

Depois de configurar o domínio e adicionar os arquivos públicos desejados:

```sh
npm run build
npm start
```

`public/og.png` é a imagem de compartilhamento. Para regenerá-la:

```sh
node scripts/generate-social-image.mjs
```

O portfólio está publicado em [guilhermeaguiar-dev.vercel.app](https://guilhermeaguiar-dev.vercel.app/). O projeto na Vercel usa Node.js 22 e recebe atualizações automáticas quando novos commits chegam à branch `main` do repositório remoto. `SITE_URL` está configurada no ambiente de produção da Vercel. Commits e pushes são responsabilidade do proprietário, conforme [AGENTS.md](AGENTS.md).

## O que versionar

Inclua código, `public/`, `tests/`, `scripts/`, `.github/`, documentação, configurações, `.gitignore`, `.env.example` e `package-lock.json`.

O [.gitignore](.gitignore) exclui dependências instaladas, builds, caches, relatórios de teste, arquivos de ambiente locais, logs e temporários. Ele não retira do histórico arquivos que já tenham sido versionados.

## Documentação do projeto

Leia antes de alterar o projeto:

- [Regras dos agentes](AGENTS.md).
- [Arquitetura](docs/arquitetura.md).
- [Identidade visual](docs/identidade-visual.md).
- [Projetos e fontes de conteúdo](docs/projetos.md).
- [Roadmap e pendências](docs/roadmap.md).
