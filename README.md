# Personal Sound — Curadoria e Programação Musical para Ambientes

O **Personal Sound** é uma plataforma web para curar, processar e programar música
ambiente por cliente. Centraliza uma biblioteca musical única, processa áudio de
forma assíncrona (BPM, tom, energia, LUFS, normalização) e gera a programação
semanal de cada cliente com controle de repetição — entregue por um player
minimalista no estilo rádio programada.

---

## Problemas que resolvemos

- **Dependência de pastas e arquivos soltos:** uma biblioteca musical centralizada,
  buscável e com rastreabilidade de uso.
- **Processamento manual de áudio:** pipeline assíncrono que extrai metadados,
  normaliza loudness e trata erros sem travar a interface.
- **Programação repetitiva e sem controle:** geração semanal automatizada com
  regra de não repetição da mesma música no mesmo dia por cliente.
- **Player genérico:** uma interface enxuta, alinhada a rádio programada, sem
  controles livres de pular/voltar.

---

## Funcionalidades do MVP

- **Autenticação** de usuários internos para os módulos administrativos.
- **Gestão de clientes** com briefing musical, horários de funcionamento e branding.
- **Upload assíncrono de áudio** com fila de processamento, status e tratamento de erro.
- **Processamento automático de áudio** — extração de BPM, Key, energia e LUFS.
- **Curadoria** — confirmação manual de tags e tom emocional antes da liberação.
- **Catálogo musical** centralizado, com busca e rastreabilidade de uso.
- **Gestão de playlists** por cliente e janela de horário, com publicação versionada.
- **Programação semanal** gerada automaticamente, com controle de repetição.
- **Player do cliente** minimalista, com branding por cliente.

---

## Stack tecnológica

| Camada            | Tecnologia                       | Justificativa                                              |
| ----------------- | -------------------------------- | ---------------------------------------------------------- |
| **Frontend**      | Angular                          | SPA modular para painéis administrativos e player.         |
| **Backend**       | NestJS sobre Node.js LTS         | API REST, autenticação e workers de processamento de áudio.|
| **Banco de dados**| PostgreSQL                       | Integridade transacional e relacional.                     |
| **Fila / Cache**  | Redis (BullMQ)                   | Baixa latência para filas e estados transitórios.          |
| **Proxy**         | nginx                            | TLS, roteamento `/api` e entrega da SPA.                   |

---

## Estrutura do repositório

```
personal-sound/
├── backend/          # API NestJS (REST + auth + SSE/WebSocket + workers)
├── frontend/         # SPA Angular
├── db/               # Artefatos versionados do banco (ver db/README.md)
├── docker/           # init do Postgres e config do proxy nginx
├── docs/             # DVP-E, DRP e DAT — fonte da verdade do produto
├── docker-compose*.yml  # composição base + dev/hom/prod
├── Makefile / make.ps1  # wrappers de comandos para o time
└── .github/          # CI e template de PR
```

---

## Documentação técnica

O projeto é guiado por 3 documentos fundamentais em `/docs`:

1. **DVP-E:** Visão do Produto, Escopo e priorização MoSCoW.
2. **DRP:** Requisitos funcionais detalhados, regras e critérios de aceitação.
3. **DAT:** Arquitetura lógica, modelo de dados e infraestrutura.

---

## Como rodar o ambiente

O projeto roda 100% em Docker (backend NestJS + frontend Angular + PostgreSQL +
Redis). Para padronizar os comandos do time, há dois wrappers equivalentes que
chamam `docker compose` por baixo:

- **Linux / macOS / WSL2** → `make` (usa o `Makefile`)
- **Windows (PowerShell nativo)** → `.\make.ps1` (usa o `make.ps1`)

Os dois suportam os mesmos alvos: `up`, `down`, `restart`, `logs`, `ps`, `build`,
`pull`, `migrate`, `shell-back`, `shell-front`, `shell-db`, `shell-redis`,
`backup`, `smoke`, `certs-dev`, `config`, `clean`. Rode `make help` ou
`.\make.ps1 help` para a lista completa.

### Pré-requisitos

- Docker Desktop (com WSL2 backend, no Windows) ou Docker Engine + Compose v2.
- Git
- **Windows apenas:** PowerShell 5+ (já vem no Windows 10/11)
- **Linux/macOS apenas:** GNU `make`

### Configuração inicial

Copie o arquivo de variáveis de ambiente e ajuste os valores:

```bash
cp .env.example .env
```

> **Nunca** versione arquivos `.env` reais — segredos ficam fora do código (DAT §9.3).

### Linux / macOS / WSL2

```bash
make up                          # sobe ambiente dev em segundo plano
make logs ENV=dev SVC=backend    # segue os logs do backend
make shell-db ENV=dev            # abre psql no container do postgres
make smoke ENV=hom               # smoke test pós-deploy
make down ENV=dev                # derruba mantendo volumes
```

Variáveis aceitas: `ENV=dev|hom|prod` (default `dev`) e `SVC=<serviço>` para
`logs` e `restart`.

### Windows (PowerShell)

Na **primeira vez**, libere a execução de scripts locais (uma vez por usuário):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Depois, sempre rodando da raiz do repositório:

```powershell
./make.ps1 up                            # sobe ambiente dev em segundo plano
./make.ps1 logs -Env dev -Svc backend    # segue os logs do backend
./make.ps1 shell-db -Env dev             # abre psql no container do postgres
./make.ps1 smoke -Env hom                # smoke test pós-deploy
./make.ps1 down -Env dev                 # derruba mantendo volumes
```

Parâmetros aceitos: `-Env dev|hom|prod` (default `dev`) e `-Svc <serviço>` para
`logs` e `restart`.

> **Alternativa Windows:** quem já usa WSL2 pode rodar `make` diretamente lá
> dentro — o comportamento é idêntico ao Linux.

### Portas em ambiente dev

| Serviço         | Porta      |
| --------------- | ---------- |
| Backend (API)   | 3000       |
| Frontend (dev)  | 4200       |
| PostgreSQL      | 5432       |
| Redis           | 6379       |

Em `hom`/`prod` os serviços ficam atrás do proxy nginx (portas 80/443) e o
frontend é servido como SPA estática na porta 8080 dentro do container.

### Dica

Para limpar tudo (containers, volumes e redes) use `make clean` ou
`.\make.ps1 clean` — **isso apaga o banco de desenvolvimento**.

---

## Como Contribuir

Antes de abrir um PR, leia o [CONTRIBUTING.md](./CONTRIBUTING.md): estratégia de
branch, Conventional Commits, processo de revisão e gates de merge.
