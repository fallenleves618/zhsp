module.exports = {
  apps: [
    {
      name: "lbook-plus-nuxt3",
      script: ".output/server/index.mjs",
      instances: "1",
      exec_mode: "cluster",
      autorestart: true,
      watch: true,
      ignore_watch: ["logs"], // 忽略日志目录
      // max_memory_restart: '1G',
      env: {
        HOST: "0.0.0.0",
        PORT: 3033,
        NUXT_PUBLIC_UNIFIED_LOGIN_URL: "http://test",
        NUXT_PUBLIC_BACK_END_URL: "http://106.55.149.245/procuration/api",
        NUXT_PUBLIC_COMMON_ALGORITHM_END_URL: "http://47.120.59.59:9003",
        NUXT_PUBLIC_COMMON_ALGORITHM_END_TEST_URL: "http://47.120.59.59:9004",
        NUXT_PUBLIC_UPLOAD_BY_NUM_URL: "http://143.150.82.218:8082",
        NUXT_PUBLIC_RELEVANCE_LEGAL_SEARCH_URL: "http://47.113.151.240:8080",
        NUXT_PUBLIC_SIMILAR_CASE_SEARCH_URL: "http://47.120.59.59:9002",
        NUXT_PUBLIC_APP_BASE_URL: "/nuxtNew/",
      },
      log_date_format: "YYYY-MM-DD HH:mm X",
      out_file: "logs/out.log",
      error_file: "logs/error.log",
      merge_log: true,
    },
  ],
};
