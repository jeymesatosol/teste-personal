# Guia de Contribuição — Personal Sound

Este documento define **como o time trabalha no monorepo**: branches, commits, PRs e merges.
**Vale para todos** — backend, frontend, docs, infra. Sem exceção.

> Em caso de dúvida não coberta aqui, alinhe com o `arquiteto` (decisões técnicas) ou `po-pm` (escopo).

---

## 1. Estratégia de Branch — Trunk-Based simplificado

```
main  ──●──────●──────●──────●──────●──→  (sempre deployável)
        │      │      │      │      │
        └─feat │      │      │      └─fix
              └─feat  │      └─chore
                     └─test
```

### Regras

1. **`main` é sagrada.** Sempre deployável, sempre verde no CI. Nada de push direto.
2. **Branches são curtas** — alvo: ≤ 3 dias de vida. Mais que isso, divide a tarefa.
3. **Uma branch = uma task do PO/PM** (idealmente, um RF ou parte dele).
4. **Branches velhas são deletadas** após o merge (squash). Sem `release/`, sem `develop/`, sem branches paralelas de longa duração.
5. **Hotfix em produção** segue o mesmo fluxo (`fix/...`), mas com label `hotfix` e revisão expressa do arquiteto + QA.

### Nomenclatura

```
<tipo>/<id-task>-<slug-curto-em-kebab>
```

- **tipo:** `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `perf`, `ci`, `build`
- **id-task:** ID do PO/PM (ex: `TASK-042`) **ou** RF do DRP (ex: `RF017`). Use o que houver.
- **slug:** 2 a 5 palavras descritivas em kebab-case.

✅ **Bons exemplos:**
- `feat/RF017-nao-repeticao-mesmo-dia`
- `fix/TASK-118-422-upload-formato-invalido`
- `chore/RF008-extracao-metadados-worker`
- `docs/atualiza-readme-docker`
- `ci/workflow-cache-otimizacao`

❌ **Maus exemplos:**
- `dev`, `meu-branch`, `temp`, `wip`
- `feature-playlist` (sem tipo correto, sem id, slug genérico)
- `RF017` (sem tipo nem slug)
- `feat/playlist-mil-mudancas` (escopo grande demais)

---

## 2. Conventional Commits — formato obrigatório

Toda mensagem de commit segue:

```
<tipo>(<escopo>): <descrição curta no imperativo>

[corpo opcional explicando o porquê — não o quê]

[footer opcional com Refs, BREAKING CHANGE, Co-Authored-By]
```

### Tipos permitidos

| Tipo       | Quando usar                                                         |
| ---------- | ------------------------------------------------------------------- |
| `feat`     | Nova funcionalidade ligada a um RF                                  |
| `fix`      | Correção de bug                                                     |
| `docs`     | Mudança em `docs/`, README, CONTRIBUTING, comentários de doc        |
| `style`    | Formatação, sem mudança de lógica (Prettier)                        |
| `refactor` | Reescrita sem mudar comportamento externo                           |
| `test`     | Adicionar/ajustar testes (Jest, Vitest, Playwright)                 |
| `chore`    | Tarefas de manutenção sem efeito em runtime (deps, configs)         |
| `build`    | Mudanças em build/empacotamento (Dockerfile, package.json)          |
| `ci`       | Pipeline (workflows, hooks, lint configs)                           |
| `perf`     | Melhoria de performance mensurável                                  |
| `revert`   | Reverter um commit anterior                                         |

### Escopos do monorepo

Use **um e apenas um** escopo por commit. Se a mudança cruza fronteiras, **divida em commits separados**.

| Escopo      | Cobre                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| `back`      | `backend/` — código NestJS/Node (Domain, Application, Infra, Presentation) |
| `front`     | `frontend/` — código Angular/TS                                        |
| `db`        | Migrações, scripts SQL, índices, constraints                           |
| `infra`     | `docker/`, compose files, Dockerfiles, Makefile                        |
| `ci`        | `.github/workflows/`, hooks                                            |
| `docs`      | `docs/`, README, CONTRIBUTING, comentários de doc                      |
| `agents`    | `.claude/agents/` — definições de subagentes                           |
| `deps`      | Atualização de dependências (npm)                                      |

### Regras de escrita

- **Imperativo:** "adiciona", "corrige", "remove" — não "adicionado", "corrigindo".
- **Sem ponto final** na linha de assunto.
- **≤ 72 caracteres** na linha de assunto.
- **Body com `por quê`**, não `o quê` (o diff já mostra o quê).
- **Refs obrigatórias** quando há vínculo a requisito: `Refs: RF017, RN006, CA005`.
- **BREAKING CHANGE:** se quebra contrato (API, schema, env var), declare no footer.

### Exemplos

```
feat(back): garante não repetição da mesma música no mesmo dia na geração

A regra vive no gerador semanal (Domain), não no banco — cada geração cria
uma versão auditável da programação antes de substituir a ativa.

Refs: RF017, RN006, CA005
```

```
fix(front): trata erro 409 do POST /api/playlists com mensagem clara

Antes a UI mostrava genérico "erro ao salvar"; agora cita o conflito de
publicação versionada conforme RN014.

Refs: RF021, RN014
```

```
chore(infra): aumenta limite de memória do backend em produção para 1G

Métrica do staging mostrou picos durante o processamento de áudio.
Margem dobra para evitar OOM em janela de geração semanal.
```

```
build(deps): atualiza @nestjs/bullmq 11.0.1 -> 11.0.2

Patch release. Sem mudança de API.
```

---

## 3. Pull Requests

### Antes de abrir

1. ✅ Branch atualizada com `main` (rebase, não merge).
2. ✅ CI local passa — no back: `npm run build` + `npm run lint` + `npm test`;
   no front: `npm run typecheck` + `npm run lint` + `npm test -- --run`;
   `make smoke ENV=dev` quando a mudança toca infra.
3. ✅ Cobertura de testes adicionada — **todo CA novo tem teste**.
4. ✅ Migração revisada (quando o ORM já estiver conectado) — script SQL lido manualmente.

### Título do PR

**É a mensagem de squash merge no `main`.** Use o mesmo formato Conventional Commits:

```
feat(back): garante não repetição da mesma música no mesmo dia (RF017)
```

O título do PR deve seguir Conventional Commits — revise manualmente antes de pedir review.

### Descrição

Use o template em `.github/PULL_REQUEST_TEMPLATE.md`. Os campos não-opcionais são:

- **Por quê** (motivação de negócio: RF, CA).
- **O que muda** (resumo técnico).
- **Como testei** (manual + automatizado).
- **Rastreabilidade** (RF, RN, CA, UC, módulo do DAT).
- **Riscos / impactos** (RAT mitigados ou criados).
- **Checklist de DoD** marcado.

### Tamanho

- **Alvo:** ≤ 400 linhas mudadas, ≤ 10 arquivos.
- **Acima de 800 linhas:** justifique no PR ou divida.
- Migração + código + teste no mesmo PR é OK e desejável (atomicidade).

### Reviewers

- **Code review obrigatório** — mínimo **1 aprovação**.
- O **`arquiteto`** revisa PRs de infraestrutura (`docker/`, compose, CI) e
  mudanças que cruzam módulos ou camadas (contratos, migrações, decisões estruturais).
- O **`qa`** revisa PRs com cobertura de teste pesada ou marcados com label `needs-qa`.
- O **`po-pm`** valida quando o PR fecha um RF Must.

### Gates de merge (bloqueantes)

1. ✅ CI verde (typecheck, lint, format, build, test, docker validate).
2. ✅ Pelo menos 1 aprovação.
3. ✅ Sem conflitos com `main`.
4. ✅ Conversas resolvidas.
5. ✅ Para PRs com label `needs-qa`: aprovação do `qa`.
6. ✅ Para PRs tocando `db/`, `docker/`, compose ou `.github/workflows/`: aprovação do `arquiteto`.

### Estratégia de merge

- **Squash merge** é o padrão. Histórico do `main` fica linear e legível.
- **Rebase merge** apenas para PRs do arquiteto que mantêm commits intencionalmente atômicos.
- **Merge commit** é proibido.

### Após o merge

- Branch é deletada após o merge (squash).
- Se quebrar `main` (smoke test pós-merge), prioridade #1: reverter (`revert`) e investigar em branch nova.

---

## 4. Regras especiais para o monorepo

### Não misture front e back num único PR

Mesmo que sejam para o mesmo RF. Razões:
- Reviewers e áreas de risco diferentes.
- Risco de regressão isolado.
- Squash merge fica menos claro.

**Exceção:** mudança de contrato compartilhado (ex: novo formato de erro 409 da
API) — abra **um PR de back primeiro** com o contrato + 1 endpoint, e **um PR de
front depois** consumindo. Use label `coordinated-change`.

### Migrações de banco

- **Sempre** uma migração por mudança lógica.
- **Nunca** edite uma migração já merged em `main` — gere uma nova migração corretiva.
- O nome da migração vira parte da auditoria: `AddMusicaStatusEnum`, `AddProgramacaoSemanalVersao`.
- PR com migração **exige** revisão do arquiteto.

### Mudanças em `package.json` (deps)

- Use tipo `build(deps)`.
- Patch/minor: bot/dev pode mergear.
- Major: exige revisão do arquiteto + nota de migração no PR.

### Mudanças em `docker/`, `docker-compose*.yml` ou `Makefile`

- Tipo `chore(infra)` ou `ci(infra)`.
- Exige `make smoke ENV=dev` rodado localmente e print/output no PR.

### Mudanças em `.claude/agents/`

- Tipo `chore(agents)`.
- Não exige aprovação do arquiteto, mas exige justificativa no corpo do commit.

---

## 5. Workflow exemplo (passo a passo)

```bash
# 1. Atualiza main
git checkout main && git pull --ff-only

# 2. Cria branch a partir de uma task do PO/PM
git checkout -b feat/RF017-nao-repeticao-mesmo-dia

# 3. Trabalha em commits pequenos e atômicos
git add backend/src/playlist/domain/gerador-semanal.ts
git commit   # abre editor com template .gitmessage

git add backend/src/playlist/domain/gerador-semanal.spec.ts
git commit -m "test(back): cobre RN006 com geração de duas semanas seguidas"

# 4. Atualiza com main antes de abrir PR
git fetch origin && git rebase origin/main

# 5. Push + PR
git push -u origin feat/RF017-nao-repeticao-mesmo-dia
gh pr create --fill --label needs-qa

# 6. Após aprovação e CI verde: squash merge via interface do GitHub.
```

---

## 6. Política de revert

- Quebrou `main`? **Reverte primeiro, investiga depois.**
- `git revert <sha>` (não force-push).
- Abre nova branch `fix/<tipo>-<slug>` para a correção.
- O revert também respeita Conventional Commits: `revert: <subject>`.

---

## 7. O que NUNCA fazer

- ❌ Push direto em `main`.
- ❌ Force-push em branch já compartilhada.
- ❌ Commit com mensagem genérica (`wip`, `fix`, `update`, `ajustes`).
- ❌ Misturar refactor amplo + feature no mesmo PR.
- ❌ Editar migração já mergeada.
- ❌ Commitar `.env`, segredo, certificado ou dump de banco.
- ❌ Pular hooks com `--no-verify`.
- ❌ Mergear PR com CI vermelho "porque o teste é flaky" — investigue com o `qa` antes.

---

## 8. Ferramentas que ajudam

- **gitmessage template:** `git config commit.template .gitmessage` (uma vez).
- **CI:** typecheck, lint, format, build, test e `docker compose config`.
- **PR template:** `.github/PULL_REQUEST_TEMPLATE.md`.

Setup inicial (uma vez por dev):

```bash
git config commit.template .gitmessage
```

---

> Dúvidas sobre processo: pergunte ao `arquiteto`. Dúvidas sobre escopo de uma
> task: `po-pm`. Dúvidas sobre cobertura de teste: `qa`.
