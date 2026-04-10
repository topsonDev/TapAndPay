FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9 --activate

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps/terminal/package.json ./apps/terminal/
COPY packages/types/package.json ./packages/types/
COPY packages/ui/package.json ./packages/ui/
RUN pnpm install --frozen-lockfile --filter @tapandpay/terminal...

FROM deps AS builder
WORKDIR /app
COPY tsconfig.base.json ./
COPY apps/terminal ./apps/terminal
COPY packages/types ./packages/types
COPY packages/ui ./packages/ui
RUN pnpm --filter @tapandpay/terminal build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/apps/terminal/.next/standalone ./
COPY --from=builder /app/apps/terminal/.next/static ./apps/terminal/.next/static
COPY --from=builder /app/apps/terminal/public ./apps/terminal/public

EXPOSE 3001
CMD ["node", "apps/terminal/server.js"]
