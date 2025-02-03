import type { RouteLocationNormalized } from "vue-router";
export default defineNuxtRouteMiddleware((to: RouteLocationNormalized, from: RouteLocationNormalized) => {
  // 将'/'重定向到 '/login'
  // if (to.path === '/' || !sessionStorage.getItem('token')) {
  //   return navigateTo('/login')
  // }
  if (to.path === '/') {
    return navigateTo('login')
  }
})