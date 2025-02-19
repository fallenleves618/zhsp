module.exports = {
  apps: [
    {
      name: "lbook-plus-nuxt3",
      script: ".output/server/index.mjs",
      instances: "10",
      exec_mode: "cluster",
      autorestart: false,
      watch: true,
      ignore_watch: ["logs"], // 忽略日志目录
      // max_memory_restart: '1G',
      env: {
        HOST: "0.0.0.0",
        NODE_ENV: "production",
        PORT: 3033,
      },
      log_date_format: "YYYY-MM-DD HH:mm X",
      out_file: "logs/out.log",
      merge_log: true,
      autorestart: true,
    },
  ],
};
