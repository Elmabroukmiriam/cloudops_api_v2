FROM node:24-slim AS build
RUN apt-get update && apt-get install -y openssl
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"
RUN npx prisma generate && npm run build

FROM node:24-slim
RUN apt-get update && apt-get install -y openssl
WORKDIR /app
COPY --from=build /app ./
ENV DATABASE_URL=""
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && if [ -f dist/main.js ]; then node dist/main.js; else node dist/src/main.js; fi"]