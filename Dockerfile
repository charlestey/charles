# 階段 1：建置應用程式
FROM node:20-alpine AS builder

WORKDIR /app

# 複製 package 檔案（安裝全部依賴，包含 devDependencies 用於 build）
COPY package*.json ./
RUN npm ci

# 複製其餘原始碼並進行建置
COPY . .
RUN npm run build

# 階段 2：生產執行環境（僅需 node + 已打包好的 dist）
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# 複製生產依賴（server.cjs 是 bundle，大多數模組已內嵌）
# 僅需安裝 express 等 external packages
COPY package*.json ./
RUN npm ci --omit=dev

# 從建置階段複製打包好的前後端產物
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/server.cjs"]

