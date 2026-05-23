# Planwise API

API NestJS para gestão financeira pessoal e em grupo — orçamentos mensais, receitas, despesas, categorias e convites.

Frontend correspondente: **planwise-web**.

## Stack

- NestJS 11 + TypeScript
- PostgreSQL + TypeORM
- Redis + Bull (filas)
- JWT (access + refresh)
- Swagger (ambientes não-prod)

## Pré-requisitos

- Node.js 22+
- Docker e Docker Compose (recomendado para Postgres e Redis)

## Instalação

```bash
cd planwise-api
npm install
cp .env.example .env.local
```

## Executar com Docker

```bash
docker compose up --build
```

A API sobe em http://localhost:3000. Swagger em http://localhost:3000/api (credenciais em `.env.local`).

## Executar localmente (sem Docker)

Suba Postgres e Redis, configure `.env.local` e:

```bash
npm run start:local
```

## Scripts úteis

| Comando | Descrição |
|---------|-----------|
| `npm run build` | Build de produção |
| `npm run start:prod` | Executa build compilado |
| `npm run test` | Testes unitários |
| `npm run migration-run-pgsql` | Roda migrations (via Makefile no container) |
| `npm run seed:pgsql` | Roda seeds |

## Migrações (Docker)

```bash
make migration-run-pgsql
make seed-run-pgsql
```

## Variáveis de ambiente

Veja `.env.example` para a lista completa. Nunca commite `.env.local`.
