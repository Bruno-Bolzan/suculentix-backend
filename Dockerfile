
# Multi-stage build: build TypeScript and bundle static admin UI
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./ 
RUN npm ci
COPY src ./src
COPY prisma ./prisma
RUN npx prisma generate
RUN npm run build
COPY public ./public

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY package.json package-lock.json ./
RUN npm ci --production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./dist/public
COPY prisma ./prisma
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "dist/server.js"]
