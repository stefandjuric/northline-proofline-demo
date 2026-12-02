FROM node:22-alpine
WORKDIR /app
COPY api/package.json api/package-lock.json ./
RUN npm ci
COPY api/tsconfig.json ./
COPY api/src ./src
RUN npm run build && chown -R node:node /app
ENV NODE_ENV=production
EXPOSE 3001
USER node
CMD ["node", "dist/index.js"]
