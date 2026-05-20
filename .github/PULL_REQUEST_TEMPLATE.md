<!--
Título do PR = Conventional Commit (será a mensagem de squash em main)
Ex: feat(back): adiciona máquina de estados da música (RF008)
-->

## Por quê
<!-- Motivação de negócio. Cite o objetivo do RF/CA e o problema que resolve. -->

## O que muda
<!-- Resumo técnico do que foi alterado. Sem diff — quem revisa lê o diff. -->

## Como testei
<!-- Manual + automatizado. Cole comando(s) e/ou print(s) quando útil. -->
- [ ] `npm test` passou (back — Jest)
- [ ] `npm test -- --run` passou (front — Vitest)
- [ ] `npm run build` / `npm run lint` passaram na área alterada
- [ ] `make smoke ENV=dev` passou (infra)
- [ ] Teste de negócio para CA0XX adicionado/atualizado

## Rastreabilidade
- **Requisitos (DRP §3):** RF0__ (RF001–RF036)
- **Regras (DRP §4):** RN0__ (RN001–RN015)
- **Critérios de aceite (DRP §10):** CA0__ (CA001–CA010)
- **Caso de uso (DRP):** UC0__ (UC001–UC012)
- **Módulo (DAT §4.1):** _
- **Risco técnico mitigado/criado (DAT §11):** RAT0__ (RAT01–RAT06)

## Checklist de DoD
- [ ] Conventional Commits respeitado em todos os commits e no título do PR
- [ ] Branch atualizada com `main` via rebase (sem merge commits)
- [ ] CI verde (typecheck, lint, format, build, test, docker validate)
- [ ] Cobertura de testes para regra crítica — todo CA novo tem teste
- [ ] Validação server-side presente (regra crítica fora do frontend — DAT §4.4)
- [ ] Logs estruturados nos pontos críticos (DAT §10.1)
- [ ] Sem segredo, `.env`, certificado ou dump de banco no diff
- [ ] Documentação afetada atualizada (`docs/`, `CONTRIBUTING.md`, `README.md`, comentários)
- [ ] Sem `--no-verify` no caminho

## Riscos / impactos
<!-- O que pode quebrar? Plano de rollback? Breaking change? -->

## Notas para o reviewer
<!-- Atalhos, contexto extra, áreas que merecem atenção. Opcional.
     Lembre-se: mínimo 1 aprovação; o arquiteto revisa infra/mudanças cross-module;
     o qa revisa PRs com cobertura de teste pesada. -->
