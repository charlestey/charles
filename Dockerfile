# 階段 1：建置應用程式
FROM node:20-alpine AS builder

WORKDIR /app

# 複製 package 檔案以利用 Docker 快取
COPY package*.json ./
RUN npm ci

# 複製其餘原始碼並進行建置
COPY . .
RUN npm run lint && npm run build

# 階段 2：生產執行環境
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# 僅安裝生產依賴
COPY package*.json ./
RUN npm ci --omit=dev

# 從建置階段複製產物
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/server.cjs"]
