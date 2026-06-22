FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package-lock.json ./frontend/
COPY frontend/v2/package.json frontend/v2/package-lock.json ./frontend/v2/

RUN npm install --prefix frontend --omit=dev && npm install --prefix frontend/v2 --omit=dev

COPY . .

RUN npm run build:frontend && npm run build:v2

EXPOSE 5001

CMD ["node", "frontend/v2/dist/index.js"]
