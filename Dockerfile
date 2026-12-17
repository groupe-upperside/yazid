FROM oven/bun:1.3.14-alpine AS bun
FROM node:24-alpine AS base
WORKDIR /app
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM base AS development
COPY . .
EXPOSE 3000
CMD ["bun", "run", "dev"]

FROM base AS builder
ARG NEXT_PUBLIC_PRISMIC_ENVIRONMENT=yazid
ARG SNIPCART_KEY
ENV NEXT_PUBLIC_PRISMIC_ENVIRONMENT=$NEXT_PUBLIC_PRISMIC_ENVIRONMENT     SNIPCART_KEY=$SNIPCART_KEY     NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN bun run lint && bun run build

FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production     NEXT_TELEMETRY_DISABLED=1     PORT=3000     HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3     CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "server.js"]
