# ─── Stage 1: Install dependencies ───────────────────────────────────────────
FROM node:20-alpine AS deps

# Install build tools needed for bcrypt native bindings
RUN apk add --no-cache libc6-compat python3 make g++

WORKDIR /app

# Copy package files and install with npm
COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps

# Generate Prisma client
COPY prisma ./prisma
RUN npx prisma generate

# ─── Stage 2: Build the app ───────────────────────────────────────────────────
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy installed node_modules and generated prisma client from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# ── Build-time args for NEXT_PUBLIC_* vars ────────────────────────────────────
# Next.js inlines NEXT_PUBLIC_* into the client JS bundle at build time, so we
# MUST pass the real values here (via compose's `build.args`), not at runtime.
# Server-only secrets (service role key, NEXTAUTH_SECRET, etc.) stay as
# placeholders — they're injected at runtime via `.env.docker`.
ARG NEXT_PUBLIC_SUPABASE_URL=https://xgbbjgaovlvhxtgawavg.supabase.co
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnYmJqZ2Fvdmx2aHh0Z2F3YXZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NTUwMTQsImV4cCI6MjA4NzQzMTAxNH0.Z9Y_m0vztOAqEX4XJnmDZYw0EVQKaoTwSwoo1HcCM-k
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_DkCPCJ0hWwKN3sj6WVeJYQ_83kmFxsN

# Expose the args to the build step as env vars
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
ENV NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY}

# Placeholders for server-side vars (real values provided at runtime)
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV DATABASE_URL="postgresql://placeholder"
ENV DIRECT_URL="postgresql://placeholder"
ENV NEXTAUTH_SECRET="build-time-placeholder"
ENV NEXTAUTH_URL="http://localhost:3000"
ENV GOOGLE_CLIENT_ID="placeholder"
ENV GOOGLE_CLIENT_SECRET="placeholder"
ENV SUPABASE_SERVICE_ROLE_KEY="placeholder"
ENV EMAIL_SERVER_HOST="smtp.example.com"
ENV EMAIL_SERVER_PORT="587"
ENV EMAIL_SERVER_USER="placeholder"
ENV EMAIL_SERVER_PASSWORD="placeholder"
ENV EMAIL_FROM="placeholder@example.com"

RUN npm run build

# ─── Stage 3: Production runner ───────────────────────────────────────────────
FROM node:20-alpine AS runner

RUN apk add --no-cache libc6-compat

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# ── Baked-in runtime env vars (Placeholders - provide real values at runtime) ────
ENV DATABASE_URL="postgresql://user:password@host:port/dbname"
ENV DIRECT_URL="postgresql://user:password@host:port/dbname"
ENV NEXTAUTH_URL=http://localhost:3000
ENV NEXTAUTH_SECRET="placeholder-secret"
ENV GOOGLE_CLIENT_ID="placeholder-id" 
ENV GOOGLE_CLIENT_SECRET="placeholder-secret"
ENV NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY="placeholder-key"
ENV NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY="placeholder-key" 
ENV SUPABASE_SERVICE_ROLE_KEY="placeholder-key"
ENV EMAIL_SERVER_HOST=smtp.gmail.com
ENV EMAIL_SERVER_PORT=587
ENV EMAIL_SERVER_USER="user@gmail.com"
ENV EMAIL_SERVER_PASSWORD="app-password"
ENV EMAIL_FROM="Your Name <user@gmail.com>"
# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy prisma schema + client for db push at startup
COPY --from=builder /app/prisma ./prisma
COPY --from=deps --chown=nextjs:nodejs /app/node_modules ./node_modules

# Copy entrypoint (runs prisma db push then starts app)
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["./docker-entrypoint.sh"]
