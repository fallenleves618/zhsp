# 基础镜像
FROM nginx:alpine 

# 删除默认nginx配置
RUN rm /etc/nginx/conf.d/default.conf

# 复制自定义的nginx配置
COPY ./nginx.conf /etc/nginx/nginx.conf

# 将构建好的NUXT项目静态文件复制到nginx 服务目录
COPY ./.output/public /usr/share/nginx/html

# 保留端口
EXPOSE 80

# 启动nginx服务
CMD ["nginx", "-g", "daemon off;"]