ARG NODE_VERSION=24.21.0
FROM node:${NODE_VERSION}-slim AS base
RUN npm install --global pnpm@11.25.0 turbo@2.11.9
WORKDIR /app

# ---
FROM base AS prepare
COPY . .
# Add lockfile and package.json's of isolated subworkspace
RUN turbo prune site --docker

# ---
FROM base AS builder
ENV HUSKY=0
# First install the dependencies (as they change less often)
COPY --from=prepare /app/out/json/ .
RUN pnpm install --frozen-lockfile
# Build the project
COPY --from=prepare /app/out/full/ .

# Uncomment and use build args to enable remote caching
# ARG TURBO_TEAM
# ENV TURBO_TEAM=$TURBO_TEAM

# ARG TURBO_TOKEN
# ENV TURBO_TOKEN=$TURBO_TOKEN

RUN pnpm build

# ---
# Same system as the builder: sharp ships a binary for each C library
FROM node:${NODE_VERSION}-slim AS runner
# Don't run production as root for security reasons
RUN groupadd --system --gid 1001 nodejs
RUN useradd --system --uid 1001 --gid nodejs nextjs
USER nextjs

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/apps/site/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/site/.next/static ./apps/site/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/site/public ./apps/site/public

ENV PORT=3002
CMD node apps/site/server.js
