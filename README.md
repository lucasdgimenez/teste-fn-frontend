# teste-fn-frontend

Frontend Vue 3 + Vite do projeto Teste FN.

## Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose
- Backend (`teste-fn-backend`) rodando — ele cria a rede Docker compartilhada

## Rodando com Docker

### 1. Configure o ambiente

```sh
cp .env.example .env
```

Edite o `.env` conforme necessário.

### 2. Suba o backend primeiro

Na pasta do backend (`teste-fn-backend`):

```sh
docker-compose up -d
```

Isso cria a rede `teste-fn-backend_testefnbackend_network` usada pelo frontend.

### 3. Suba o frontend

```sh
docker-compose up -d
```

O build compila o Vue com Node e serve os arquivos estáticos via Nginx.

Acesse: **http://localhost:5173**

### Comandos úteis

```sh
# Rebuildar após mudanças no código
docker-compose up --build -d

# Ver logs
docker-compose logs -f

# Parar
docker-compose down
```

---

## Rodando localmente (sem Docker)

### Configure o ambiente

```sh
cp .env.example .env
```

### Instalar dependências

```sh
npm install
```

### Desenvolvimento com hot-reload

```sh
npm run dev
```

> Requer o backend rodando em `http://localhost:8000` — o proxy `/api` é configurado automaticamente pelo Vite.

### Build de produção

```sh
npm run build
```

---

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
