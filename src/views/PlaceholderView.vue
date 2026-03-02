<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const API_BASE = import.meta.env.VITE_API_BASE ?? ''

const labels = {
  dashboard: 'Dashboard',
  'produtos-cadastrar': 'Cadastrar Produtos',
  'produtos-listar': 'Listar Produtos',
  'vendas-cadastrar': 'Cadastrar Vendas',
  'compras-cadastrar': 'Cadastrar Compras',
  'compras-listar': 'Listar Compras',
}

const pageTitle = labels[route.name] ?? route.name

onMounted(async () => {
  if (route.name !== 'dashboard') return

  try {
    const response = await fetch(`${API_BASE}/dashboard`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) throw new Error('Erro ao carregar dashboard')

    const data = (await response.json()).data
    console.log('dashboard:', data)
  } catch (e) {
    console.error('Erro dashboard:', e.message)
  }
})
</script>

<template>
  <div class="placeholder-page">
    <div class="placeholder-card">
      <div class="placeholder-icon">🚧</div>
      <h2 class="placeholder-title">{{ pageTitle }}</h2>
      <p class="placeholder-msg">Esta página ainda não foi implementada.</p>
    </div>
  </div>
</template>

<style scoped>
.placeholder-page {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  min-height: 60vh;
}

.placeholder-card {
  background: #fff;
  border-radius: 12px;
  padding: 3rem 2.5rem;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  max-width: 420px;
  width: 100%;
}

.placeholder-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.placeholder-title {
  margin: 0 0 0.5rem;
  font-size: 1.3rem;
  color: #1f2937;
}

.placeholder-msg {
  margin: 0;
  color: #6b7280;
  font-size: 0.95rem;
}
</style>
