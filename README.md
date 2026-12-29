# Fluxo

App de controle financeiro pessoal: ganhos, gastos, reservas, contas fixas com vencimento, calendário, resumo do período, metas, orçamentos e relatórios. HTML, CSS e JavaScript puros, sem build e sem framework.

## Como rodar

Requisitos: [Node.js](https://nodejs.org) 18+ e o VS Code.

```bash
npm install        # só para os testes e o Prettier
npm run dev        # abre em http://localhost:5173
```

Sem Node, também funciona: abra `index.html` no navegador, ou use a extensão **Live Server** do VS Code (botão "Go Live").

## Usar no celular

O projeto é um app instalável (PWA) e funciona offline depois da primeira abertura. Para abrir no celular ele precisa estar publicado em um endereço https. Opções gratuitas:

- **Vercel:** suba a pasta para um repositório no GitHub, importe em vercel.com (sem build, sem configuração: o `vercel.json` já está pronto) e abra o endereço no celular. No Chrome use "Adicionar à tela inicial"; no iPhone, Compartilhar → "Adicionar à Tela de Início".
- **GitHub Pages:** ative em Settings → Pages apontando para a branch principal.

Só os arquivos do app são publicados (`.vercelignore` deixa `data/`, `tests/` e `docs/` de fora). Seus dados **não** sobem: continuam no navegador de cada aparelho. Para levar os dados do computador para o celular, baixe o backup no computador e importe no celular (Mais → Importar backup). Sincronização automática entre aparelhos exige um backend, veja *próximos passos* em `docs/ARQUITETURA.md`.

Ao publicar uma mudança, aumente o número em `VERSAO` no `sw.js` para os aparelhos pegarem a versão nova.

## Seus dados

- Ficam no navegador (`localStorage`, chave `fluxo`). Limpar os dados do site apaga tudo, então **baixe backups com frequência** (Mais → Baixar backup completo).
- Para trazer dados existentes: Mais → **Importar backup (JSON)**. Em `data/` há `exemplo.json` (dados fictícios) e, se você recebeu, `meus-dados.json` (seus dados reais; está no `.gitignore` para não ir ao Git).
- A importação junta com o que já existe (pelo `id`), não apaga nada.
- Cada navegador/aparelho tem os próprios dados. Para levar para outro lugar, use backup + importar.

## Estrutura

```
manifest.webmanifest, sw.js, icons/   instalação no celular e uso offline (PWA)
vercel.json          configuração de publicação
index.html           marcação (telas, folhas de edição, tab bar)
src/css/styles.css   todo o visual (tema escuro padrão, claro via botão)
src/js/platform.js   adaptador: downloads e modo local (localStorage)
src/js/parts/        toda a lógica, dividida em partes (a ordem dos nomes importa)
src/js/app.js        gerado a partir de parts/ (não edite; rode npm run bundle)
scripts/bundle.js    junta as partes em src/js/app.js
tests/               testes de fumaça com Playwright
data/                backups e exemplos
docs/ARQUITETURA.md  como o código funciona; leia antes de mexer
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor local na porta 5173 |
| `npm run bundle` | gera `src/js/app.js` a partir de `src/js/parts/` |
| `npm test` | roda todos os testes (abre um Chromium invisível) |
| `npm run check` | confere a sintaxe dos scripts |
| `npm run format` | formata JS e CSS com Prettier |
| `npm run capturas` | gera imagens das telas em `tests/out/` |

Na primeira vez dos testes: `npx playwright install chromium`.

## Observações

- A fonte Inter vem do Google Fonts. Sem internet, o app usa a fonte do sistema.
- Ao abrir pela primeira vez o app começa vazio (sem contas de exemplo): cadastre suas contas ou importe um backup.
- Veja `docs/ARQUITETURA.md` para a lista de dívidas técnicas e ideias de próximos passos.

## App de computador (Electron)

O mesmo código roda como programa de desktop. Os dados ficam no arquivo `dados-financeiros.json` da pasta de dados do usuário do sistema e são carregados ao abrir.

```bash
npm install
npm start          # abre a janela do app
npm run build      # gera o executável em dist/ (Windows portátil)
```
