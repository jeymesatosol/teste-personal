# Personal Sound — Frontend

Aplicação web (portal administrativo + player do cliente) construída em **Angular 21**
com standalone components, signals, change detection zoneless e Tailwind CSS.

> Este pacote é apenas o **shell** pronto para desenvolvimento: sem telas, sem features.

## Stack

- Angular 21 (standalone, signals, zoneless), TypeScript strict.
- Tailwind CSS v4 — tema dark premium (tokens em `src/styles/tokens.css`).
- ESLint (`angular-eslint`) + Prettier.
- Testes unitários com Vitest (runner nativo do Angular).

## Scripts

| Script | Descrição |
| ------ | --------- |
| `npm start` / `npm run dev` | Servidor de desenvolvimento em `http://localhost:4200`. |
| `npm run build` | Build de produção em `dist/frontend/browser`. |
| `npm run typecheck` | `tsc --noEmit` sobre o app. |
| `npm run lint` | ESLint (TS + templates). |
| `npm run format` / `npm run format:check` | Prettier (escreve / verifica). |
| `npm test` | Testes Vitest, execução única e headless (aceita `-- --run`). |
| `npm run test:watch` | Testes em modo watch. |

## Estrutura (DAT §4.3)

```
src/app/
├── core/        # serviços globais, auth, interceptors, guards, config
├── shared/      # componentes reutilizáveis, pipes, directives, tokens visuais
├── features/
│   ├── admin/   # portal administrativo
│   └── player/  # player do cliente final
├── state/       # SignalStores por feature quando necessário
src/styles/      # tema dark premium + tokens de branding
```

## Docker

- `Dockerfile` — multi-stage (build Node -> nginx), SPA servida em `:8080`.
- `Dockerfile.dev` — `ng serve` com hot reload em `:4200`.
- `nginx.conf` — fallback de SPA para `index.html`, `listen 8080`.
