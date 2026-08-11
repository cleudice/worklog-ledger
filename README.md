# workflow-ledger

App pessoal de controle de horas e atividades diárias por issue — registra em qual issue
você trabalhou (ou reunião), o tipo de atividade (Dev/Reunião/Bug/Suporte/Revisão), o que
foi feito, e monta um histórico agrupado por dia com resumo do dia em barras.

React + TypeScript + Vite + Zustand. Roda no navegador, dados salvos em `localStorage`.

## Como rodar

Requisitos: Node.js 18+.

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`. Editar qualquer arquivo em `src/` recarrega a página
automaticamente (hot reload do Vite).

### Se `npm install` der 404 num pacote (registry corporativo)

Se sua máquina tem um registry npm corporativo configurado globalmente (comum em empresa,
geralmente um feed tipo MyGet/Artifactory/Nexus usado pra pacotes internos), o `npm
install` pode tentar buscar TODAS as dependências por ali — incluindo as públicas — e
falhar com 404 em pacotes que o feed da empresa não tem sincronizado.

Já incluí um `.npmrc` neste projeto (`registry=https://registry.npmjs.org/`) que resolve
isso automaticamente, sem mexer na sua config global nem afetar outros projetos. Se mesmo
assim der erro de registry, confirme que o arquivo `.npmrc` está mesmo na raiz do projeto
(ele pode ter ficado oculto/não copiado dependendo de como você extraiu o zip — arquivos
começando com `.` às vezes não aparecem no Explorer por padrão).

### Se aparecer aviso `EPERM: operation not permitted, rmdir` no Windows

É o Windows travando arquivos de uma instalação anterior (normalmente um processo
`node`/Vite ainda rodando, ou o antivírus segurando o handle) — não impede a instalação de
terminar, só significa que a limpeza do `node_modules` antigo não foi 100%. Se quiser
começar limpo: feche qualquer terminal/VS Code com o projeto aberto, apague a pasta
`node_modules` manualmente, e rode `npm install` de novo.

## Outros comandos

```bash
npm run build      # build de produção em dist/ (tsc -b && vite build)
npm run preview     # serve o build de produção localmente, pra conferir antes de publicar
npm test             # roda os testes (Vitest) uma vez
npm run test:watch  # roda os testes em modo watch
npm run lint         # só o typecheck (tsc --noEmit)
```

## Publicando no GitHub Pages

Sim, faz sentido — o app é 100% client-side (sem backend, dados no `localStorage` do
navegador), o perfil exato pro que o GitHub Pages serve bem.

**Passo a passo:**

1. Suba este projeto pra um repositório no GitHub (ex: `cleudice/workflow-ledger`).
2. No repositório: **Settings → Pages → Source → "GitHub Actions"**.
3. `.github/workflows/deploy.yml` já está pronto no projeto — builda e publica
   automaticamente a cada push na branch `main`. Não precisa rodar nada manualmente.
4. Depois do primeiro deploy, o app fica em
   `https://cleudice.github.io/workflow-ledger/` (o nome depois da barra é o nome do
   repositório — o workflow pega isso automaticamente, não precisa editar nada se você
   renomear).

**Por que precisou de ajuste, e o que validei:** o GitHub Pages serve o site numa
subpasta (`usuario.github.io/nome-do-repo/`), não na raiz do domínio. Sem configurar isso,
o build do Vite gera `<script src="/assets/...">`, que quebra assim que sobe pro Pages — o
navegador procura em `usuario.github.io/assets/...` em vez de
`usuario.github.io/nome-do-repo/assets/...`. `vite.config.ts` agora lê `BASE_PATH` do
ambiente (o workflow do Actions seta isso automaticamente durante o deploy; localmente
continua `/`, sem precisar de nada extra pra rodar `npm run dev`/`npm run build` no dia a
dia). Testei de verdade: buildei com `BASE_PATH=/workflow-ledger/`, servi o resultado
numa subpasta real (`http://.../workflow-ledger/`) e confirmei no navegador — HTML, JS e
CSS carregando, timer funcionando, 0 erros de console.

**O que muda (e o que não muda) publicando:**
- **Os dados continuam no `localStorage`, por navegador/dispositivo** — publicar no Pages
  não cria sincronização entre máquinas. Se você usar do PC do trabalho e depois de um
  notebook, são dois históricos separados. Isso já era assim rodando local; publicar não
  piora nem resolve.
- **A URL fica pública**, mas os dados não — cada pessoa que abrir a URL vê o `localStorage`
  *dela*, vazio. Ninguém enxerga suas issues/horas só por acessar o link. O que fica
  público é o código do app, não o seu conteúdo.
- Se algum dia você quiser sincronizar entre dispositivos, GitHub Pages não resolve isso
  sozinho — precisaria de um backend (ver a seção "Persistência" abaixo pro caminho
  natural).

**Alternativa, se sincronizar entre dispositivos importa mais que simplicidade:** ao invés
de publicar estático, valeria montar um backend pequeno (Supabase/Firebase resolvem rápido
sem você escrever servidor do zero) e trocar o `persist` do Zustand por chamadas a ele. É
mais trabalho, só compensa se usar de mais de uma máquina regularmente.

## Estrutura

```
src/
  types/index.ts            tipos do domínio (WorkEntry, ActivityType, EntryDraft...)
  lib/
    date.ts                 funções puras de data/hora (toMinutes, fmtDuration, dayLabel...)
    date.test.ts             18 testes
    cluster.ts                agrupamento de sessões por issue+tipo (mesmo dia)
    cluster.test.ts            6 testes
    uid.ts                    geração de id
  store/
    ledgerStore.ts            estado global (Zustand) + regras de negócio, persistido em localStorage
    ledgerStore.test.ts        14 testes (start/stop, validações, editar, excluir, tema)
  theme/
    tokens.ts                 paleta de cores dark/light
    useThemeVars.ts            hook que injeta os tokens como CSS custom properties
  components/
    Header.tsx                 título, data, toggle de tema
    RegisterCard.tsx            timer (form de início / cronômetro rodando)
    SummaryCard.tsx             resumo do dia com barras por tipo
    TypeSelect.tsx              dropdown de tipo de atividade
    TimeField.tsx                seletor de hora custom (2 colunas, substitui o <input type="time"> nativo)
    DateField.tsx                campo de data com máscara dd/mm/aaaa (substitui o <input type="date"> nativo)
    HistoryList.tsx             histórico agrupado por dia (últimos 7 dias)
    EntryClusterRow.tsx          uma linha do histórico — sessão única ou cluster expansível
    EntryEditorModal.tsx         modal de criar/editar lançamento
  App.tsx                     monta os componentes
  main.tsx                    entry point
  index.css                   estilos globais (usa var(--wl-*) do tema)
```

A separação segue uma regra simples: **lógica de negócio fica fora de componentes React**
(`lib/` e `store/`), então dá pra testar sem precisar montar nada na tela. Os componentes
só leem do store (`useLedgerStore`) e chamam as ações — não reimplementam validação.

## Agrupamento de sessões da mesma issue

Entradas do mesmo dia com a mesma issue + tipo aparecem agrupadas no histórico (ex:
"PCLI-6775 · Dev · 6h02 · 2 sessões"), com um clique pra expandir e ver cada sessão
individual (horário, descrição, editar/excluir próprios). Reuniões (sem issue) nunca
agrupam entre si — sem uma issue em comum não tem como saber se são a mesma atividade ou
reuniões diferentes que caíram no mesmo tipo, então cada uma sempre fica na sua própria
linha (`lib/cluster.ts`, 6 testes).

O agrupamento é só de exibição — os registros continuam separados por baixo. Isso importa
pra uma eventual sincronização com Jira/ADO no futuro: lá cada sessão vira um lançamento de
worklog com hora própria, então perder essa granularidade no dado quebraria a
reconciliação.

## Seletores de data e hora

`TimeField` e `DateField` substituem os `<input type="time">`/`<input type="date">`
nativos do navegador. O motivo: aquele widget que abre ao clicar (lista azul de
horas/minutos, calendário) é renderizado pelo sistema operacional/navegador — não é HTML
nem CSS do app, então não tem como recolorir pra bater com o tema escuro.

- `DateField` é um calendário de verdade — clica no dia, não digita (`monthGrid` em
  `lib/date.ts`, 5 testes: sempre 42 dias/6 semanas, começa no domingo, navega mês
  anterior/seguinte sem quebrar em janeiro/dezembro).
- `TimeField` é um dropdown de duas colunas (hora/minuto), mesmo padrão visual do seletor
  de "Tipo".
- Os dois renderizam via **portal** (`createPortal` direto pra `document.body`), não mais
  como filho posicionado dentro do modal. Antes, como o dropdown abria *dentro* do modal
  (que tem `overflow-y: auto`), o navegador contava a altura do dropdown aberto na área
  rolável do modal inteiro — daí o scroll duplicado e a barra de rolagem clássica do
  Windows (branca, com setinhas) que apareceu no seu print, sem jeito de estilizar porque
  ela pertence ao overflow errado. Com portal, o dropdown fica fora da árvore do modal —
  testei que ele realmente não é mais descendente do `.wl-modal` no DOM, e que o modal não
  ganha scroll extra com o dropdown aberto.
- As colunas do `TimeField` (que continuam roláveis, 24 horas / 60 minutos) agora têm
  scrollbar fina e no tema escuro (`scrollbar-color` + `::-webkit-scrollbar`), sem os
  botões de seta que dão aquela cara "clássica do Windows".

## Persistência e backup

Os dados ficam no `localStorage` do navegador, sob a chave `workflow-ledger` (gerenciado
pelo middleware `persist` do Zustand). Isso significa:
- Sobrevive a fechar a aba/navegador e reabrir.
- É por navegador/máquina — não sincroniza entre dispositivos.
- Limpar dados de navegação do site apaga o histórico. Reset de navegador, troca de
  máquina, ou o navegador decidindo liberar espaço também apagam.

**Por isso tem exportar/importar no cabeçalho** (ícones de download/upload, ao lado do
toggle de tema):
- **Exportar** baixa um `.json` com tudo (`buildBackup`/`parseBackup` em `lib/backup.ts`,
  7 testes). Guarda esse arquivo num lugar que sincroniza sozinho (OneDrive, Google Drive,
  até um repositório git privado) e você tem uma cópia fora do navegador.
- **Importar** nunca sobrescreve o que já está salvo — só adiciona o que ainda não existe,
  deduplicando por id (`mergeEntries` no store, com testes cobrindo isso explicitamente).
  Reimportar o mesmo arquivo várias vezes é seguro, não duplica nada. Se o arquivo não for
  um backup reconhecível, mostra o erro em vez de corromper silenciosamente o que já tinha.

Testei o cenário real que importa: exportar, **apagar tudo do `localStorage`** (simulando
perda de dados de verdade) e reimportar — a atividade volta.

### Alternativa mais robusta: sincronizar com um Gist privado do GitHub

Backup manual funciona, mas depende de você lembrar de exportar. Uma evolução natural,
ainda sem precisar sair do GitHub Pages nem montar um backend: usar a API do GitHub
(`api.github.com`) direto do navegador pra ler/escrever um Gist privado, autenticado com um
Personal Access Token (escopo `gist`) que você cola uma vez e fica salvo localmente.

Isso resolveria dois problemas de uma vez — perda de dados (fica salvo na nuvem, não só no
navegador) e sincronização entre PC do trabalho e notebook (ambos leem/escrevem o mesmo
Gist). O trade-off é o token ficando guardado no navegador (aceitável pra uso pessoal numa
máquina que só você usa) e resolução de conflito simples — "quem salvou por último vence",
sem merge automático se editar dos dois dispositivos ao mesmo tempo sem sincronizar entre
uma edição e outra. Não implementado ainda — é maior que o backup manual e vale decidir
antes se compensa pra como você usa o app no dia a dia.

## Testes — o que está coberto

**Unitários (Vitest, 53 testes):**
- `lib/date.ts`: formatação de duração, conversão de horário, rótulo de dia (Hoje/Ontem/data), conversão de data ISO ↔ formato brasileiro
- `lib/cluster.ts`: agrupamento por issue+tipo, reuniões nunca agrupam, ordem preservada
- `lib/backup.ts`: round-trip de exportar/importar, rejeição de arquivo malformado
- `store/ledgerStore.ts`: start/stop do timer, validação de issue obrigatória (exceto
  Reunião), validação de horário de término > início, lançar atividade passada, editar,
  excluir, alternar tema, bloqueio de iniciar duas atividades ao mesmo tempo, merge de
  backup sem sobrescrever nem duplicar

**End-to-end (Playwright, verificado manualmente durante o desenvolvimento — não incluído
no repo pra não adicionar uma dependência pesada só pra isso):** fluxo completo no
navegador real — abrir a página, iniciar timer, parar, conferir que a entrada foi pro
histórico, recarregar a página e confirmar que persistiu, lançar atividade passada, editar,
alternar tema e confirmar que persiste após reload, excluir, agrupamento de sessões
(colapsado e expandido), exportar/apagar tudo/reimportar sem duplicar, calendário e
dropdown de hora via portal (sem scroll duplicado no modal). 42/42 passando no total ao
longo das rodadas, 0 erros de console.

## Validação real feita nesta entrega

Diferente de versões anteriores (Wpf), este projeto foi de fato instalado, compilado,
testado unitariamente E testado interativamente num navegador headless antes de ser
entregue:

```
npx tsc -b        →  0 erros
npx vitest run    →  53/53 testes passando
npm run build      →  build de produção OK (176 KB / 56 KB gzip)
e2e (Playwright)   →  42/42 checks passando no total, 0 erros de console
```

## Decisões de design

- **Zustand** em vez de Context/useState espalhado — o mesmo stack já definido
  anteriormente pro portal financeiro pessoal (Vite + TS + Zustand).
- **Tema via CSS custom properties** (`--wl-*`), setadas por `useThemeVars` — troca de
  tema é só reescrever as variáveis, sem precisar remontar nenhum componente.
- **Sem dependência de fonte externa**: a fonte é `IBM Plex Sans/Mono` com fallback pra
  fontes de sistema, mas sem `@import` de CDN — o app não depende de rede pra renderizar
  certo (relevante se você usar isso offline ou atrás de um proxy corporativo restritivo).
- **Result Pattern nas ações do store** (`{ ok: true } | { ok: false; error: string }`) em
  vez de lançar exceção — mesma filosofia usada nas versões anteriores em C#, adaptada pro
  TypeScript.
