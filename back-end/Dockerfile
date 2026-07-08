# ── Stage 1: Build ──────────────────────────────────────────────
FROM node:20-alpine AS builder

# sharp needs vips; bcrypt needs build tools
RUN apk add --no-cache build-base python3 vips-dev

WORKDIR /app

COPY package.json package-lock.json* yarn.lock* ./
RUN npm install --legacy-peer-deps

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

# ── Stage 2: Production ─────────────────────────────────────────
FROM node:20-alpine

# sharp runtime deps
RUN apk add --no-cache vips

WORKDIR /app

# Install only production dependencies
COPY package.json package-lock.json* yarn.lock* ./
RUN npm install --omit=dev --legacy-peer-deps

# Copy generated Prisma client from builder
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# Directories the app expects at runtime
RUN mkdir -p uploads public

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:5000/api-docs > /dev/null || exit 1

CMD ["node", "dist/src/main.js"]