<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import DetalheModal from '../components/DetalheModal.vue'

const router = useRouter()
const auth = useAuthStore()
const API_BASE = import.meta.env.VITE_API_BASE ?? ''

const compras = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const response = await fetch(`${API_BASE}/compras`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) throw new Error('Erro ao carregar compras')

    compras.value = (await response.json()).data
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

// ── Modal de detalhes ──────────────────────────────────────────────
const modalVisible = ref(false)
const compraDetalhes = ref(null)

function verDetalhes(compra) {
  compraDetalhes.value = compra
  modalVisible.value = true
}

function fecharModal() {
  modalVisible.value = false
  compraDetalhes.value = null
}

// ── Formatação ────────────────────────────────────────────────────
function fmtMoeda(value) {
  return Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
}

function fmtData(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="listar-page">
    <h2 class="page-title">Compras</h2>

    <p v-if="loading" class="status-msg">Carregando compras...</p>
    <p v-else-if="error" class="msg-erro">{{ error }}</p>
    <p v-else-if="compras.length === 0" class="status-msg">Nenhuma compra encontrada.</p>

    <div v-else class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Fornecedor</th>
            <th class="col-right">Valor Total</th>
            <th>Data</th>
            <th class="col-acoes"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="compra in compras" :key="compra.id">
            <td>{{ compra.fornecedor }}</td>
            <td class="col-right">R$ {{ fmtMoeda(compra.total) }}</td>
            <td>{{ fmtData(compra.data_compra) }}</td>
            <td class="col-acoes">
              <button class="btn-ver" title="Ver detalhes" @click="verDetalhes(compra)">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <DetalheModal
      tipo="compra"
      :visible="modalVisible"
      :registro="compraDetalhes"
      @close="fecharModal"
    />
  </div>
</template>

<style scoped>
.listar-page {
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

.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.data-table th {
  background: #4f46e5;
  color: #fff;
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  font-size: 0.875rem;
}

.data-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.9rem;
  color: #374151;
  vertical-align: middle;
}

.data-table tbody tr:last-child td {
  border-bottom: none;
}

.data-table tbody tr:hover {
  background: #f9fafb;
}

.col-right {
  text-align: right;
}

.col-acoes {
  width: 1%;
  white-space: nowrap;
  text-align: center;
}

.btn-ver {
  background: none;
  border: 1px solid #d1d5db;
  border-radius: 5px;
  color: #4f46e5;
  cursor: pointer;
  padding: 0.3rem 0.45rem;
  display: inline-flex;
  align-items: center;
  transition: background 0.15s, border-color 0.15s;
}

.btn-ver:hover {
  background: #ede9fe;
  border-color: #4f46e5;
}
</style>
