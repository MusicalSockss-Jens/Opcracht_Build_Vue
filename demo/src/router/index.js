import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/legal/disclaimer',
      name: 'disclaimer',
      component: () => import('../views/legal/DisclaimerView.vue'),
    },
    {
      path: '/legal/toegankelijkheid',
      name: 'toegankelijkheid',
      component: () => import('../views/legal/ToegankelijkheidView.vue'),
    },
    {
      path: '/legal/privacy',
      name: 'privacy',
      component: () => import('../views/legal/PrivacyView.vue'),
    },
    {
      path: '/legal/cookies',
      name: 'cookies',
      component: () => import('../views/legal/CookiesView.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
