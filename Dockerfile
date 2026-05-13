# ── Stage 1: Build (Node 20 Alpine — multi-arch: amd64 + arm64) ──────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# ── Stage 2: Serve (Nginx Alpine ~10 MB — multi-arch: amd64 + arm64) ─────────
FROM nginx:1.25-alpine AS runner

COPY nginx.conf              /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
