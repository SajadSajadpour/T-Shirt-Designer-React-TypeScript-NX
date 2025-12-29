# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY . .

RUN npm install

EXPOSE 3000

CMD ["npx", "nx", "serve", "backend", "--host=0.0.0.0"]