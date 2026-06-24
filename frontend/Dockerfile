# --- Build Stage ---
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy sources and build
COPY . .
RUN npm run build

# --- Production Stage ---
FROM nginx:alpine

# Copy built assets from builder stage to nginx server directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port
EXPOSE 80

# Run Nginx server
CMD ["nginx", "-g", "daemon off;"]
