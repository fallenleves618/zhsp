# ------ 构建阶段 ------
FROM node:22 AS builder

WORKDIR /app

# 启用pnpm
RUN corepack enable

COPY package.json pnpm-lock.yaml ./

# 安装依赖
RUN pnpm install --frozen-lockfile --prod

# 复制.output/
COPY .output/ .output/


# ------ 运行阶段 ------

FROM node:22

WORKDIR /app

RUN corepack enable

# 复制构建后的.output和必要依赖

COPY --from=builder /app/.output .output/
COPY --from=builder /app/node_modules node_modules
COPY --from=builder /app/package.json package.json

# 安装nginx
