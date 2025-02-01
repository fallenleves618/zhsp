import type { RouteLocationNormalized } from "vue-router";
export default defineNuxtRouteMiddleware((to: RouteLocationNormalized, from: RouteLocationNormalized) => {
  if (to.path === '/') {
    return navigateTo('login')
  }
})