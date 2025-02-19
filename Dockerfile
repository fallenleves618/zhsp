
# ------ 运行阶段 ------

FROM node:22

WORKDIR /app
RUN npm config set registry https://registry.npmmirror.com/ && \ 
  npm install -g pm2

# 复制.output/
COPY .output/ .output/

# 暴露接口
EXPOSE 3033

# 复制pm2配置
COPY ecosystem.config.cjs ecosystem.config.cjs

# 启动 Nuxt SSR

CMD ["pm2-runtime", "start", "ecosystem.config.cjs"]