# Use official Node runtime as a parent image
FROM node:20-alpine

# Set the working directory
WORKDIR /app

# Copy package info and install dependencies
COPY package*.json ./
RUN npm install

# Copy application source
COPY . .

# Expose the API port
EXPOSE 8000

# Start the application
CMD ["node", "src/index.js"]
