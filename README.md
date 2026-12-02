# Northline order book

Small order desk used as a Proofline review target. It lists orders, opens one order, and records a new one.

The stack is React, TypeScript, TanStack Query, Express, PostgreSQL, and Docker Compose. This repository is the demo application only. Assessment notes stay outside it.

## Run the tests

```sh
npm test --prefix api
npm test --prefix web
```

## Run the desk

```sh
docker compose up --build
```

Open http://localhost:8080. The API is at http://localhost:3001, including `GET /health`.

The database is local demo data. User `northline`, password `northline`, database `northline`. Reset it with `docker compose down -v`.

## Local API without the web container

Start only Postgres, then:

```sh
cp .env.example .env
npm install --prefix api
npm run dev --prefix api
```

`DATABASE_URL` in `.env.example` points at `localhost:15432`, the host port Compose publishes. Inside the Compose network the API uses host `db` and port `5432`. The host mapping stays off 5432 so it does not take a Postgres already installed on the machine.
