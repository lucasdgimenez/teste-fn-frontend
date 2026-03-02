import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('../layouts/AppLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/DashboardView.vue'),
        },
        {
          path: 'produtos/cadastrar',
          name: 'produtos-cadastrar',
          component: () => import('../views/ProdutosCadastrarView.vue'),
        },
        {
          path: 'produtos/listar',
          name: 'produtos-listar',
          component: () => import('../views/ProdutosListarView.vue'),
        },
        {
          path: 'vendas/cadastrar',
          name: 'vendas-cadastrar',
          component: () => import('../views/VendasCadastrarView.vue'),
        },
        {
          path: 'vendas/listar',
          name: 'vendas',
          component: () => import('../views/VendasView.vue'),
        },
        {
          path: 'compras/cadastrar',
          name: 'compras-cadastrar',
          component: () => import('../views/ComprasCadastrarView.vue'),
        },
        {
          path: 'compras/listar',
          name: 'compras-listar',
          component: () => import('../views/ComprasListarView.vue'),
        }
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }
})

export default router
