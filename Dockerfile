# ------ 构建阶段 ------
# FROM node:22 AS builder

# WORKDIR /app

# 复制.output/
# COPY .output/ .output/


# ------ 运行阶段 ------

FROM node:22

WORKDIR /app
RUN npm config set registry https://registry.npmmirror.com/ && \ 
  npm install -g pm2

# 复制.output/
COPY .output/ .output/

# COPY --from=builder /app/.output .output/

# 安装nginx
# RUN apt-get update && apt-get install -y nginx && \
#   rm -rf /var/lib/apt/lists/* 

# 复制nginx配置
# COPY nginx.conf /etc/nginx/nginx.conf

# 暴露接口
EXPOSE 3033

# 复制pm2配置
COPY ecosystem.config.cjs ecosystem.config.cjs

# 启动 Nuxt SSR

CMD ["pm2-runtime", "start", "ecosystem.config.cjs"]