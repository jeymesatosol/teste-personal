# syntax=docker/dockerfile:1.7
# Backend NestJS — multi-stage para hom/prod (DAT §8, §9)
# Atende: RNF002 (uptime via HEALTHCHECK), segurança (usuário não-root)

ARG NODE_VERSION=22

# ---------- Stage 1: dependências + build ----------
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

# Copiar manifests primeiro para melhor cache de instalação de dependências.
COPY package.json package-lock.json ./
RUN npm ci

# Copiar o restante do código e compilar (gera dist/).
COPY . .
RUN npm run build

# Remover devDependencies — só as de produção seguem para o runtime.
RUN npm prune --omit=dev

# ---------- Stage 2: runtime final (slim) ----------
FROM node:${NODE_VERSION}-alpine AS final
WORKDIR /app
ENV NODE_ENV=production

# wget para o HEALTHCHECK; ffmpeg/ffprobe para a análise de áudio.
RUN apk add --no-cache wget ffmpeg

# Usuário não-root para segurança.
RUN addgroup --system --gid 1001 personalsound \
    && adduser  --system --uid 1001 --ingroup personalsound personalsound

# Apenas artefatos de produção: node_modules podado, dist e manifests.
COPY --from=build --chown=personalsound:personalsound /app/node_modules ./node_modules
COPY --from=build --chown=personalsound:personalsound /app/dist ./dist
COPY --from=build --chown=personalsound:personalsound /app/package.json ./package.json

EXPOSE 3000

# Healthcheck para depends_on:condition:service_healthy (RNF002).
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
    CMD wget --quiet --spider http://localhost:3000/health || exit 1

USER personalsound
CMD ["node", "dist/main.js"]
