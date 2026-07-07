# Stage 1: Build
FROM node:21 AS builder
WORKDIR /app

# Copier le package.json et installer les dépendances
COPY package.json ./
RUN yarn install

# Copier tout le reste du projet
COPY . .

# Builder le projet Vite
# RUN yarn build

# # Stage 2: Production
# FROM node:21
# WORKDIR /app

# # Installer le serveur statique
# RUN yarn global add serve

# # Copier le build du stage 1
# COPY --from=builder /app/dist ./build

# # Exposer le port pour accéder au front
EXPOSE 6113

# Lancer le serveur pour servir le front
CMD ["npm" ,"start"]
