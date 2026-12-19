# Arquitetura

## Visão geral

Um único `<script>` (`src/js/app.js`) com funções globais e estado global `S`. Não há módulos nem build: a **ordem do arquivo importa**, porque várias funções são redefinidas ou "embrulhadas" mais abaixo (veja *Padrões*). `platform.js` carrega antes e só prepara o ambiente.

## Estado e dados

```js
S = { lanc, contas, folgas, pagos, cfg, orc, metas, prefs, vals }   // arrays de objetos com "id"
```

| Coleção | Conteúdo |
| --- | --- |
| `lanc` | lançamentos: `{id, tipo, categoria, desc, valor, data}`; `tipo` = `ganho`, `gasto`, `reserva` ou `usoreserva`; `data` em `AAAA-MM-DD` |
| `contas` | contas fixas: `{id, nome, valor, dia, ini, n}`; `ini` = mês inicial `AAAA-MM`; `n` = nº de parcelas (0 = sem fim) |
| `folgas` | dias de folga: `{id: data, data}` |
| `pagos` | contas marcadas como pagas; id `contaId_indiceDoMes` |
| `vals` | valor variável de uma conta num mês; id `contaId_indiceDoMes` |
| `orc` | orçamento por categoria: id `o_` + categoria normalizada |
| `metas` | metas de reserva |
| `cfg`, `prefs` | configurações gerais |

**Período:** `NP = 61` meses; índice 0 = dez/2026, índice 1 = jan/2027, até dez/2031. `C[i] = {s, e}` guarda início e fim de cada mês. `sel` é o mês selecionado.

**Gravação:** `put(colecao, objeto)` e `rem(colecao, id)` são o único caminho de escrita. No modo local gravam em `S` e chamam `persist()` (`localStorage["cf27"] = JSON.stringify(S)`). Com um banco remoto plugado gravam em `cols[colecao].doc(id).set(...)` e o `onSnapshot` atualiza `S` e re-renderiza.

Outras chaves do `localStorage`: `cf27bk` (data do último backup), `cf27pv` (modo privacidade).

## Plataforma (`platform.js`)

O app fala com o armazenamento e com os downloads por `cfPlat.use("db")` e `cfPlat.use("downloads")`. `platform.js` define a versão local: `downloads` via Blob e `db` retornando `null`, que o app entende como modo local.

## Renderização

`render()` redesenha tudo a partir de `S` (sem framework, strings HTML). O fim do arquivo embrulha `render` e chama, em ordem, `kpi`, `rAl`, `saude`, `rOrc`, `rMet`, `rIns`, `rLists`, `rDay`, `rCon`, `rFix`, `rWk`, `onb`, `catm`, `catAuto`, `deco`; depois `applyPV()` (privacidade) e o motor de animação.

- `setH(el, html)` só troca o `innerHTML` se mudou (cache em `el._h`).
- Telas: `go(aba)` troca entre `res` (Início), `cal` (Calendário), `con` (Contas), `sum` (Resumo) e `mais`.
- Folhas de edição (`#flc`, `#cfc`, `#qkc`, `#vlc`, `#cgc`) viram bottom sheets com `shOpen(id)` / `shClose()`.
- `toast()` e `msg()`: aviso temporário e status de sincronização.

## Padrões que você vai encontrar

1. **Embrulho de função:** `var _x = fn; fn = function () { ...; return _x.apply(this, arguments); }`. Usado em `render`, `rCon`, `go`, `msg`, `lanTipo`, `openLan`, `resetF`. Ao mudar um deles, procure todas as redefinições (`grep -n "function nome"`).
2. **Funções redeclaradas:** declarações de função repetidas valem a última (hoisting). As antigas e mortas foram removidas na migração; se encontrar duplicatas novas, remova as de cima.
3. **Categorias genéricas:** 10 de gasto e 4 de ganho; o texto da descrição antes de ` · ` é a subcategoria. Categorias antigas migram sozinhas (`catX`/`catPlan`/`catApply`) com opção de desfazer.
4. **Desfazer:** ações destrutivas guardam um snapshot e mostram "Desfazer" no toast.

## Motor de animação (FX)

`fxOpen`, `fxScan`, `fxRescan`, `fxClear`, `fxReady`, `fxKey`:
- contadores de 0 até o valor (~1,35 s, ease-out); valores negativos começam em R$ 0,00 e passam a vermelho com sinal (`fxneg`);
- `IntersectionObserver` só dispara quando o elemento aparece; gráficos têm animações CSS pausadas até ficarem visíveis;
- a página fica oculta (`html.fxwait`) até os dados chegarem (ou 3,5 s);
- reinicia quando muda a chave de contexto `[aba, sel, mês, visão, dia]`;
- respeita `prefers-reduced-motion`.

**Troca de tema:** `themeToggle()` → `coinSwap(proximo)`: `document.startViewTransition` + canvas `#coinfx` com moedas e notas caindo; um polígono `--clip` revela o novo tema de cima para baixo. O padrão é sempre **escuro** a cada abertura; o claro dura só a sessão atual (de propósito, nada é persistido).

## Testes

`npm test` roda `tests/*.test.js` (Playwright + Chromium). `tests/common.js` abre o `index.html` com dados simulados e um banco falso (`window.cfPlat` stub) e a data fixada; `modo-local.test.js` roda sem stub e cobre localStorage, importar e baixar backup. Todos checam erros de console.

## Dívidas técnicas e próximos passos

- Um arquivo de ~5 mil linhas: dividir em módulos ES (`state`, `render`, `fx`, `theme`, `reports`) quando o ritmo de mudanças justificar.
- HTML montado por strings: considerar templates ou uma biblioteca leve (Preact/lit-html) ao crescer.
- `localStorage` tem limite de ~5 MB e é por navegador: migrar para IndexedDB e/ou um backend (Django/Java, a sua stack) com sincronização.
- Itens adiados: chave "Animações" em Mais, toque para pular a queda de moedas, contagem mais curta ao trocar de mês.
- Sem service worker/PWA: dá para instalar no celular com um manifesto e cache offline.
