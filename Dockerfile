FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package-lock.json ./frontend/
COPY frontend/v2/package.json frontend/v2/package-lock.json ./frontend/v2/

RUN npm install --prefix frontend && npm install --prefix frontend/v2

COPY . .

RUN npm run build:frontend && npm run build:v2

FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY frontend/package.json ./frontend/
COPY frontend/v2/package.json ./frontend/v2/

COPY --from=builder /app/frontend/dist ./frontend/dist
COPY --from=builder /app/frontend/v2/dist ./frontend/v2/dist
COPY --from=builder /app/frontend/v2/data ./frontend/v2/data
COPY --from=builder /app/frontend/v2/uploads ./frontend/v2/uploads

RUN npm install --prefix frontend --omit=dev && npm install --prefix frontend/v2 --omit=dev

RUN addgroup -S appgroup && adduser -S appuser -G appgroup && chown -R appuser:appgroup /app
USER appuser

EXPOSE 5001

CMD ["node", "frontend/v2/dist/index.js"]
