# Stage 1: Build the React + TypeScript + Vite production bundle
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies cleanly using the lockfile for reproducible builds
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source and compile TypeScript + Vite bundle
COPY index.html tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts ./
COPY public ./public
COPY src ./src

RUN npm run build

# Stage 2: Serve static production assets using lightweight Nginx
FROM nginx:1.27-alpine AS production

# Remove default Nginx server configuration and apply CloudDeploy SPA config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from build stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/healthz >/dev/null 2>&1 || exit 1

# Run Nginx in the foreground so Docker tracks the process lifecycle
CMD ["nginx", "-g", "daemon off;"]
