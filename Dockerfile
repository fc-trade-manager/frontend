# syntax=docker/dockerfile:1

# ---- build: static files with Vite ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# The browser (not the container) calls the API, so this must be a URL reachable from the host.
# It is baked into the bundle at build time.
ARG VITE_API_URL=http://localhost:5041
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- runtime: nginx serving dist/ ----
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
