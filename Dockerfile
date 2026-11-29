# Use a Node.js Alpine image for the builder stage

FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml .env.template ./
RUN if [ ! -f .env ] && [ -f .env.template ]; then cp .env.template .env; fi
RUN pnpm install --frozen-lockfile
COPY . .
RUN if [ ! -f .env ] && [ -f .env.template ]; then cp .env.template .env; fi && \
    set -a && [ -f .env ] && . ./.env && set +a && \
    pnpm run build
RUN pnpm run build
RUN pnpm prune --production

# Use another Node.js Alpine image for the final stage

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/build build/
COPY --from=builder /app/node_modules node_modules/
COPY package.json .
EXPOSE $PORT
EXPOSE $SERVER_PORT
ENV NODE_ENV=production
CMD [ "node", "build" ]