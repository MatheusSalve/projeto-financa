# Arquitetura

## Visão geral

Um único `<script>` (`src/js/app.js`) com funções globais e estado global `S`. Não há módulos nem build: a **ordem do arquivo importa**, porque várias funções são redefinidas ou "embrulhadas" mais abaixo (veja *Padrões*). `platform.js` carrega antes e só prepara o ambiente.

## Estado e dados

```js
S = { lanc, contas, folgas, pagos, cfg, orc, metas, prefs, vals }   // arrays de objetos com "id"
```

| Coleção | Conteúdo |
| --- | --- |
| `lanc` | lançamentos: `{id, tipo, categoria, desc, valor, data, cc?}`; `tipo` = `ganho`, `gasto`, `reserva`, `usoreserva` ou `reembolso`; `data` em `AAAA-MM-DD`; `cc: true` marca compra no cartão |
| `contas` | contas fixas: `{id, nome, valor, dia, ini, n, vr?, fech?}`; `ini` = mês inicial `AAAA-MM`; `n` = nº de parcelas (0 = sem fim); `fech` = dia em que o cartão fecha (a conta vira fatura) |
| `folgas` | dias de folga: `{id: data, data}` |
| `pagos` | contas marcadas como pagas; id `contaId_indiceDoMes`; `data` = dia em que foi marcada (vira ✅ no calendário) |
| `vals` | valor variável de uma conta num mês; id `contaId_indiceDoMes` |
| `orc` | orçamento por categoria: id `o_` + categoria normalizada |
| `metas` | metas de reserva |
| `cfg`, `prefs` | configurações gerais |

**Período:** `NP = 61` meses; índice 0 = dez/2026, índice 1 = jan/2027, até dez/2031. `C[i] = {s, e}` guarda início e fim de cada mês. `sel` é o mês selecionado.

**Gravação:** `put(colecao, objeto)` e `rem(colecao, id)` são o único caminho de escrita. No modo local gravam em `S` e chamam `persist()` (`localStorage["cf27"] = JSON.stringify(S)`). Com um banco remoto plugado gravam em `cols[colecao].doc(id).set(...)` e o `onSnapshot` atualiza `S` e re-renderiza.

Outras chaves do `localStorage`: `fluxobk` (data do último backup), `fluxopv` (modo privacidade).

## Plataforma (`platform.js`)

O app fala com o armazenamento e com os downloads por `cfPlat.use("db")` e `cfPlat.use("downloads")`. `platform.js` define a versão local: `downloads` via Blob e `db` retornando `null`, que o app entende como modo local.

## Renderização

`render()` redesenha tudo a partir de `S` (sem framework, strings HTML). O fim do arquivo embrulha `render` e chama, em ordem, `kpi`, `rAl`, `saude`, `rOrc`, `rMet`, `rIns`, `rLists`, `rDay`, `rCon`, `rFix`, `rWk`, `onb`, `catm`, `catAuto`, `deco`; depois `applyPV()` (privacidade) e o motor de animação.

- `setH(el, html)` só troca o `innerHTML` se mudou (cache em `el._h`).
- Telas: `go(aba)` troca entre `res` (Início), `cal` (Calendário), `con` (Contas), `sum` (Resumo) e `mais`.
- Folhas de edição (`#flc`, `#cfc`, `#qkc`, `#vlc`, `#cgc`) viram bottom sheets com `shOpen(id)` / `shClose()`.
- `toast()` e `msg()`: aviso temporário e status de sincronização.

## Regras de contabilidade

- **Reembolso** (`tipo: "reembolso"`): não é ganho (não conta para meta nem média). Entra no saldo reduzindo o gasto: `addS()` soma em `reembolso` e subtrai de `gasto`; `cashX(e)` dá a contribuição de um lançamento ao gasto em dinheiro.
- **Compra no cartão** (`cc: true`): não entra em `gasto` na hora (iria duplicar), só em `cartao`; ela chega ao saldo pela conta-fatura. Nas listas e categorias ela aparece normalmente (💳).
- **Fatura:** `vm(conta, mes)` devolve a soma das compras do ciclo (`fatItems`/`fatCycle`) quando a conta tem `fech` e há compras; senão, o valor cadastrado.
- **Período do Resumo:** `RGS` guarda o tipo (`sem`, `mes`, `ano`, `per`); `rgInfo()` devolve `{a, b, lab}` e `inPer(e)` filtra os lançamentos. No modo mês vale o seletor de mês de sempre.
- **Máscara de valores:** `mnyBind(input)` deixa o campo no formato `6.999,99` (digita só números). Sempre leia campos de valor com `num()`, nunca com `parseFloat`.

## Padrões que você vai encontrar

1. **Embrulho de função:** `var _x = fn; fn = function () { ...; return _x.apply(this, arguments); }`. Usado em `render`, `rCon`, `go`, `msg`, `lanTipo`, `openLan`, `resetF`. Ao mudar um deles, procure todas as redefinições (`grep -n "function nome"`).
2. **Funções redeclaradas:** declarações de função repetidas valem a última (hoisting). As antigas e mortas foram removidas na migração; se encontrar duplicatas novas, remova as de cima.
3. **Categorias genéricas:** 10 de gasto e 4 de ganho; o texto da descrição antes de ` · ` é a subcategoria. Categorias antigas migram sozinhas (`catX`/`catPlan`/`catApply`) com opção de desfazer.
4. **Desfazer:** ações destrutivas guardam um snapshot e mostram "Desfazer" no toast.

## Motor de animação (FX)

`fxOpen`, `fxScan`, `fxRescan`, `fxClear`, `fxReady`, `fxKey`:
- contadores de 0 até o valor (~2,7 s, ease-out) **só na primeira abertura de cada página** (`FX.pages`); nas visitas seguintes a classe `html.fxq` desliga as animações de gráfico e os números aparecem prontos. Valores negativos passam a vermelho com sinal (`fxneg`);
- números escondidos (`visibility:hidden`) até entrarem na tela, para não aparecer "R$ 0,00" antes da hora;
- números que mudam depois (lançar, trocar de mês) animam do valor antigo para o novo em ~0,9 s: `fxTok()` tira uma foto antes do `render` e `fxDiff()` compara depois; só vale para os blocos listados em `FXDI`;
- respostas visuais: `nwApply` (brilho na linha do lançamento novo), `payApply` (pulso no ✅), `hitFx` (meta do dia batida) e a cópia temporária da folha ao fechar (`.ghostx`);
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
- Sincronização entre aparelhos: o app já é PWA (instalável e offline), mas os dados ficam por navegador. Um backend simples (Django/DRF ou Spring) com login e as mesmas coleções de `S` resolve; `platform.js` é o ponto de troca.


## Pagamento de contas

- Pagar abre a folha `#pgc` (`popen`): pergunta o dia e se foi inteira ou parcial.
- Quitação = registro `pagos` com id `conta_mes` (`paga()`); parcial = registro `conta_mes_p…` com `v` e `parcial:true`. `pgPart` soma os parciais e `pgRest` calcula o que falta.
- Totais de "pago" e listas de "a pagar" usam esses valores; desfazer (`pgUndo`) remove todos os registros do mês e permite voltar atrás.

- Contas atrasadas: `lateAll(t0)` reúne as vencidas e não pagas de TODOS os meses até hoje; o grupo "Atrasadas" da página Contas e a central de alertas (`rAl`) usam essa lista, não só o mês exibido.
- "Por dia" da próxima conta: `(valor da conta − o que já tem) / ddays(hoje, vencimento)`. `ddays` conta dias corridos de hoje até a véspera do vencimento (1562 em 21/12 para 28/12 = 7 dias = R$ 223,14). Folgas e segundas NÃO são descontadas.

## Versões automáticas e animações

- `snapTake` guarda em `localStorage` (`fluxosnap`) até 8 versões dos dados (lanc, contas, folgas, pagos, orc, metas, cfg, vals): a cada 10 min, ao esconder a aba e 6 s após abrir, no máximo uma a cada 4 h e só se algo mudou. `snapRestore(i)` guarda a versão atual antes de restaurar. Lista em Mais > Exportar, backup e importar.
- `motionOff()` junta "reduzir movimento" do sistema com a chave Animações de Mais (`fluxoan`, classe `html.noanim`).
- Cobertura das contas = (ganhos − gastos − reserva) / contas do período, igual ao "Já tem" do destaque de Contas. Total dos grupos de Contas usa `sumR` (desconta pagamentos parciais).

## Plano das contas e sugestões de descrição

- `planCon(up, disp, h0)`: reúne as contas em aberto que vencem até o fim do mês da conta mais próxima (mais as atrasadas), soma os valores e, para cada vencimento, calcula `(acumulado − já tem) / dias`. O "por dia" é o maior desses valores, o que garante pagar todas em dia. Usado no destaque de Contas (`conHero`) e no card "Próxima conta" do Início; `planHtml` desenha o detalhe por conta.
- `descSug(tipo, cat, q)`: descrições já usadas, da categoria escolhida primeiro e depois as demais do mesmo tipo, por frequência; filtra enquanto se digita. Aparecem como botões em `#hds` (Início) e `#dsg` (formulário completo).

- Ritmo atual e comparação com a meta (`cyc().el`) contam só os dias de trabalho a partir do primeiro lançamento do mês; assim, quem começou a anotar no meio do mês não vê a média puxada para baixo.

- Saldo inicial (`cfg[0].si`, variável `SI`): dinheiro que o usuário já tinha antes de começar a lançar. Soma no "Já tem" (`disp`) do destaque de Contas e do card Próxima conta. Campo em Mais > Meta diária e reserva > Avançado.

## Organização das páginas (revisão geral)

- Início: ordem Hoje + lançar > Próxima conta > avisos (reembolso, alertas) > indicadores do mês > visão do mês > reserva > últimos lançamentos.
- Resumo: o seletor de período do próprio Resumo (`#rgc`) é o único; o seletor global só aparece no Calendário. Atalhos `#rjn` (`data-jn`) rolam até cada seção.
- Calendário: faixa `#calsm` com ganhos, gastos, contas e saldo do período.
- Linhas de lançamento (`lrow`): descrição em destaque, categoria, data e tipo na linha de baixo.
- Mais: Categorias e subcategorias ficam em um bloco recolhível (`#d-cat`).
- Contadores só são revelados quando entram na tela; testes devem ler `textContent` de blocos abaixo da dobra.
