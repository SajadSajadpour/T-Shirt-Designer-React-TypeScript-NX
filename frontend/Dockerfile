# frontend/Dockerfile
FROM node:18-alpine

WORKDIR /app


COPY . .

RUN npm install


RUN npx nx build frontend

EXPOSE 4200

CMD ["npx", "nx", "serve", "frontend", "--host=0.0.0.0"]