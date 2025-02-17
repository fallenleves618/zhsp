module.exports = {
  apps: [
    {
      name: "lbook-plus-nuxt3",
      script: ".output/server/index.mjs",
      instances: "10",
      exec_mode: "cluster",
      autorestart: false,
      watch: true,
      // max_memory_restart: '1G',
      env: {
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
