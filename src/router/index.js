import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/work', name: 'work', component: () => import('../pages/WorkPage.vue') },
  { path: '/films', name: 'films', component: () => import('../pages/FilmsPage.vue') },
  { path: '/life', name: 'life', component: () => import('../pages/LifePage.vue') },
  { path: '/chess', name: 'chess', component: () => import('../pages/ChessPage.vue') },
  // Old addresses of the personal page.
  { path: '/about-me', redirect: '/life' },
  { path: '/photos', redirect: { path: '/life', hash: '#photos' } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) return { el: to.hash }
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

export default router
