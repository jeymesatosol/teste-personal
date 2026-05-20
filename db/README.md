# Banco de Dados — Personal Sound

Esta pasta concentra os artefatos versionados do banco **PostgreSQL** (DAT §5).

## Estado atual

O esqueleto do repositório ainda **não tem ORM conectado**. O schema, as migrações
versionadas e os seeds chegam junto com o backend NestJS.

A decisão de ORM é do `arquiteto` (DAT §4.2 recomenda **Prisma**; TypeORM é
alternativa aceitável). Quando o backend bootstrapar o ORM:

- as migrações versionadas passam a viver com o backend (ex.: `backend/prisma/migrations/`);
- esta pasta pode hospedar scripts SQL auxiliares, índices manuais ou dumps de referência;
- nenhum binário de áudio é persistido no banco — apenas referências ao object storage (DAT §4.4).

## Inicialização do container

O arquivo `docker/postgres/init.sql` roda **uma única vez**, na primeira criação do
volume do PostgreSQL: cria a role de aplicação e habilita extensões (`uuid-ossp`, `citext`).
Ele não substitui as migrações da aplicação.

## Referências

- `docs/dat - Documento de Arquitetura Técnica.md` §5 (arquitetura de dados), §6 (áudio/geração).
- Constraints e índices essenciais: ver DAT §5 e o agente `arquiteto`.
