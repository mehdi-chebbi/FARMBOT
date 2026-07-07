FROM node:20 AS builder
WORKDIR /app


COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npx prisma generate


RUN npm run build


EXPOSE 5001

CMD ["node", "dist/src/main.js"]
