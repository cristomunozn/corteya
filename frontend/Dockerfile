# --- Etapa 1: compilar el frontend ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Con nginx delante, el frontend llama a la API en la misma dirección (/api)
ENV VITE_API_URL=/api
RUN npm run build

# --- Etapa 2: servir con nginx ---
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
