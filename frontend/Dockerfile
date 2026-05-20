# syntax=docker/dockerfile:1.7
# Frontend Angular — multi-stage para hom/prod.
# Build: node 22 alpine -> dist/frontend/browser
# Serve: nginx 1.27 alpine com SPA routing, gzip e headers de segurança.

ARG NODE_VERSION=22
ARG NGINX_VERSION=1.27

# ---------- Stage 1: build ----------
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

# Cache de dependências.
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ---------- Stage 2: nginx ----------
FROM nginx:${NGINX_VERSION}-alpine AS final

# Usuário não-root: o nginx alpine já traz o usuário 'nginx', mas precisamos
# ajustar caminhos de pid/cache para diretórios graváveis sem privilégio.
RUN sed -i 's,/var/run/nginx.pid,/tmp/nginx.pid,' /etc/nginx/nginx.conf \
    && sed -i 's,/run/nginx.pid,/tmp/nginx.pid,' /etc/nginx/nginx.conf \
    && sed -i 's,user  nginx;,,' /etc/nginx/nginx.conf \
    && chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d

COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --quiet --spider http://localhost:8080/ || exit 1

USER nginx
CMD ["nginx", "-g", "daemon off;"]
