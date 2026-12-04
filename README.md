# CRUD de funcionários

Aplicação online: https://crud-funcionarios-two.vercel.app

## Como rodar com Docker

Pré-requisito: Docker e Docker Compose instalados.

Na raiz do projeto, execute:

```bash
docker compose up --build
```

Se quiser alterar as portas ou conectar em um MongoDB externo, copie `.env.example` para `.env` e ajuste a variável `MONGODB_URI`.

Após subir:
- Frontend: `http://localhost:4200`
- Backend: `http://localhost:3000/api/funcionarios`

Para encerrar:

```bash
docker compose down
```

## Como rodar localmente (sem Docker)

Pré-requisitos: Node.js 20+ e MongoDB em execução.

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm start
```

### Frontend

```bash
cd frontend-angular
npm install
npm start
```

Acesse em `http://localhost:4200`.
