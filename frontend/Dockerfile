# Build Stage
FROM node:20-alpine as build

WORKDIR /app

# Build arguments for Vite
ARG VITE_API_URL
ARG VITE_API_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_KEY=$VITE_API_KEY

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production Stage
FROM nginx:alpine

# Copy built assets to Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port (Vite default preview or standard production)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
