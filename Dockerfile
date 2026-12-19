# ---- build stage: install everything, build Next.js + server ----
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- runtime stage: production deps + build output only ----
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/server/db/queryWorker.mjs ./server/db/queryWorker.mjs
COPY --from=build /app/web/.next ./web/.next
COPY --from=build /app/web/public ./web/public

EXPOSE 3000
CMD ["node", "server/dist/index.js"]