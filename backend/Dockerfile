FROM node:22-alpine AS runtime

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY app.js server.js ./
COPY config ./config
COPY controllers ./controllers
COPY database ./database
COPY middlewares ./middlewares
COPY models ./models
COPY routers ./routers
COPY utils ./utils
COPY services ./services
COPY migrations ./migrations

ENV NODE_ENV=production
EXPOSE 3000

USER node
CMD ["sh", "-c", "npm run migrate && node server.js"]
