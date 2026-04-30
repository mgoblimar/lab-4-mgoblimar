#!/bin/sh
set -e

echo "Running Prisma db push (non-fatal — schema may already be in sync)..."
npx prisma db push --skip-generate || echo "⚠ db push skipped (already in sync or unreachable — continuing)"

echo "Starting Next.js..."
exec node server.js
