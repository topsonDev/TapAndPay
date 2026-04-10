FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9 --activate

# ── Dependencies ─────────────────────────────────────────────────────────────
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY services/api/package.json ./services/api/
COPY packages/types/package.json ./packages/types/
COPY packages/stellar-sdk/package.json ./packages/stellar-sdk/
RUN pnpm install --frozen-lockfile --filter @tapandpay/api...

# ── Build ─────────────────────────────────────────────────────────────────────
FROM deps AS builder
WORKDIR /app
COPY tsconfig.base.json ./
COPY services/api ./services/api
COPY packages/types ./packages/types
COPY packages/stellar-sdk ./packages/stellar-sdk
RUN pnpm --filter @tapandpay/api build

# ── Production ────────────────────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/services/api/dist ./dist
COPY --from=builder /app/services/api/package.json ./
COPY --from=deps /app/node_modules ./node_modules

EXPOSE 4000
CMD ["node", "dist/index.js"]
