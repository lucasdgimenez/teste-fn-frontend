<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const API_BASE = import.meta.env.VITE_API_BASE ?? ''

const dados = ref(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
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

    dados.value = (await response.json()).data
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

function fmtMoeda(value) {
  return Number(value ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
}

function fmtNum(value) {
  return Number(value ?? 0).toLocaleString('pt-BR')
}

const statusLabel = {
  pendente: 'Pendente',
  cancelada: 'Cancelada',
  concluida: 'Concluída',
}

const statusClass = {
  pendente: 'badge-pendente',
  cancelada: 'badge-cancelada',
  concluida: 'badge-concluida',
}
</script>

<template>
  <div class="dashboard-page">
    <h2 class="page-title">Dashboard</h2>

    <p v-if="loading" class="status-msg">Carregando...</p>
    <p v-else-if="error" class="msg-erro">{{ error }}</p>

    <template v-else-if="dados">
      <!-- KPI Cards -->
      <div class="cards-grid">
        <div class="card">
          <span class="card-label">Faturamento Total</span>
          <span class="card-value">R$ {{ fmtMoeda(dados.cards.faturamento_total) }}</span>
        </div>
        <div class="card card-green">
          <span class="card-label">Lucro Total</span>
          <span class="card-value">R$ {{ fmtMoeda(dados.cards.lucro_total) }}</span>
        </div>
        <div class="card card-red">
          <span class="card-label">Custo Total</span>
          <span class="card-value">R$ {{ fmtMoeda(dados.cards.custo_total) }}</span>
        </div>
        <div class="card card-blue">
          <span class="card-label">Total de Vendas</span>
          <span class="card-value">{{ fmtNum(dados.cards.total_vendas) }}</span>
        </div>
        <div class="card card-purple">
          <span class="card-label">Ticket Médio</span>
          <span class="card-value">R$ {{ fmtMoeda(dados.cards.ticket_medio) }}</span>
        </div>
      </div>

      <!-- Gráfico Mensal -->
      <div class="section-card">
        <h3 class="section-title">Vendas Mensais</h3>
        <p v-if="!dados.grafico_mensal?.length" class="empty-msg">Sem dados para o período.</p>
        <div v-else class="bar-chart">
          <div
            v-for="item in dados.grafico_mensal"
            :key="item.mes"
            class="bar-item"
          >
            <div
              class="bar"
              :style="{ height: `${Math.max((item.total / Math.max(...dados.grafico_mensal.map(i => i.total))) * 140, 4)}px` }"
            />
            <span class="bar-label">{{ item.mes }}</span>
          </div>
        </div>
      </div>

      <!-- Compras Mensais -->
      <div class="section-card">
        <h3 class="section-title">Compras Mensais</h3>
        <p v-if="!dados.compras_mensais?.length" class="empty-msg">Sem dados para o período.</p>
        <div v-else class="bar-chart bar-chart-red">
          <div
            v-for="item in dados.compras_mensais"
            :key="item.mes"
            class="bar-item"
          >
            <div
              class="bar"
              :style="{ height: `${Math.max((item.total / Math.max(...dados.compras_mensais.map(i => i.total))) * 140, 4)}px` }"
            />
            <span class="bar-label">{{ item.mes }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dashboard-page {
  padding: 2rem;
}

.page-title {
  margin: 0 0 1.5rem;
  font-size: 1.4rem;
  color: #1f2937;
}

.status-msg {
  color: #555;
  text-align: center;
  margin-top: 3rem;
}

.msg-erro {
  color: #dc2626;
  text-align: center;
  margin-top: 3rem;
}

/* ── KPI Cards ── */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.card {
  background: #fff;
  border-radius: 10px;
  padding: 1.25rem 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.07);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  border-left: 4px solid #4f46e5;
}

.card-green  { border-left-color: #16a34a; }
.card-red    { border-left-color: #dc2626; }
.card-blue   { border-left-color: #2563eb; }
.card-purple { border-left-color: #7c3aed; }

.card-label {
  font-size: 0.8rem;
  color: #6b7280;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.card-value {
  font-size: 1.4rem;
  font-weight: 700;
  color: #111827;
}

/* ── Section cards ── */
.section-card {
  background: #fff;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.07);
  margin-bottom: 1.25rem;
}

.section-title {
  margin: 0 0 1rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.empty-msg {
  color: #9ca3af;
  font-size: 0.9rem;
  margin: 0;
}

/* ── Vendas por Status ── */
.status-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
}

.status-row:last-child {
  border-bottom: none;
}

.status-total {
  font-weight: 600;
  color: #374151;
  font-size: 0.95rem;
}

.badge {
  display: inline-block;
  padding: 0.2rem 0.7rem;
  border-radius: 99px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;
}

.badge-pendente  { background: #fef9c3; color: #854d0e; }
.badge-cancelada { background: #fee2e2; color: #991b1b; }
.badge-concluida { background: #dcfce7; color: #166534; }
.badge-default   { background: #f3f4f6; color: #374151; }

/* ── Bar chart simples ── */
.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  height: 160px;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid #e5e7eb;
  position: relative;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex: 1;
}

.bar {
  width: 100%;
  max-width: 48px;
  background: #4f46e5;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
  min-height: 4px;
}

.bar-chart-red .bar {
  background: #dc2626;
}

.bar-label {
  font-size: 0.7rem;
  color: #6b7280;
  white-space: nowrap;
}
</style>
