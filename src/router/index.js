import { nextTick } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import { profile } from '../data/profile.js'
import { prefersReducedMotion } from '../composables/useVisible.js'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/work', name: 'work', component: () => import('../pages/WorkPage.vue'), meta: { title: 'Work' } },
  { path: '/films', name: 'films', component: () => import('../pages/FilmsPage.vue'), meta: { title: 'Films' } },
  { path: '/life', name: 'life', component: () => import('../pages/LifePage.vue'), meta: { title: 'Life' } },
  { path: '/chess', name: 'chess', component: () => import('../pages/ChessPage.vue'), meta: { title: 'Chess' } },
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

// Page change as a view transition: the browser animates from the old page to the new one.
// A browser without the API changes page at once.
let finishTransition = null
function endTransition() {
  if (!finishTransition) return
  finishTransition()
  finishTransition = null
}
router.beforeResolve((to, from) => {
  const samePage = to.path === from.path
  if (!document.startViewTransition || prefersReducedMotion() || from.matched.length === 0 || samePage) return
  return new Promise((resolve) => {
    document.startViewTransition(() => {
      resolve()
      return new Promise((done) => (finishTransition = done))
    })
  })
})
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title}, ${profile.name}` : `${profile.name}, ${profile.role}`
  nextTick(endTransition)
})
// A failed navigation must not leave the transition open.
router.onError(endTransition)

export default router
