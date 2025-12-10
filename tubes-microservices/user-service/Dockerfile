FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Kita akan mount folder keys lewat docker-compose nanti
CMD ["node", "index.js"]