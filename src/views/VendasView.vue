<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import DetalheModal from '../components/DetalheModal.vue'

const router = useRouter()
const auth = useAuthStore()

const vendas = ref([])
const loading = ref(true)
const error = ref('')

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

onMounted(async () => {
  try {
    const response = await fetch(`${API_BASE}/vendas`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) throw new Error('Erro ao carregar vendas')

    vendas.value = (await response.json()).data
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

// ── Cancelar venda ────────────────────────────────────────────────
const cancelingId = ref(null)
const cancelLoading = ref(false)
const successMsg = ref('')

function iniciarCancelamento(id) {
  cancelingId.value = id
}

function abortar() {
  cancelingId.value = null
}

async function confirmarCancelamento(id) {
  cancelLoading.value = true
  try {
    const response = await fetch(`${API_BASE}/vendas/${id}/cancelar`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${auth.token}` },
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      throw new Error(data.message ?? 'Erro ao cancelar venda')
    }

    const resData = await response.json()
    successMsg.value = resData.message ?? 'Venda cancelada com sucesso.'

    const venda = vendas.value.find((v) => v.id === id)
    if (venda) venda.status = 'cancelada'
    cancelingId.value = null
  } catch (e) {
    error.value = e.message
    cancelingId.value = null
  } finally {
    cancelLoading.value = false
  }
}

// ── Modal de detalhes ──────────────────────────────────────────────
const modalVisible = ref(false)
const vendaDetalhes = ref(null)

function verDetalhes(venda) {
  vendaDetalhes.value = venda
  modalVisible.value = true
}

function fecharModal() {
  modalVisible.value = false
  vendaDetalhes.value = null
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
  <div class="vendas-page">
    <h2 class="page-title">Vendas</h2>

    <p v-if="successMsg" class="msg-sucesso">{{ successMsg }}</p>
    <p v-if="error" class="error">{{ error }}</p>

    <p v-if="loading" class="status-msg">Carregando vendas...</p>
    <p v-else-if="!vendas.length && !loading" class="status-msg">Nenhuma venda encontrada.</p>
    <div v-if="vendas.length > 0" class="table-wrapper">
      <table class="vendas-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th class="col-right">Valor Total</th>
            <th>Status</th>
            <th>Data</th>
            <th class="col-acoes"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="venda in vendas" :key="venda.id" :class="{ 'row-cancelada': venda.status === 'cancelada' }">
            <td>{{ venda.cliente }}</td>
            <td class="col-right">R$ {{ fmtMoeda(venda.total) }}</td>
            <td>
              <span class="badge" :class="`badge-${venda.status}`">{{ venda.status }}</span>
            </td>
            <td>{{ fmtData(venda.data_venda) }}</td>
            <td class="col-acoes">
              <template v-if="cancelingId === venda.id">
                <span class="confirm-msg">Cancelar?</span>
                <button
                  class="btn-confirm"
                  :disabled="cancelLoading"
                  @click="confirmarCancelamento(venda.id)"
                >
                  Confirmar
                </button>
                <button class="btn-abort" :disabled="cancelLoading" @click="abortar">
                  Voltar
                </button>
              </template>
              <template v-else>
                <button class="btn-ver" title="Ver detalhes" @click="verDetalhes(venda)">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
                <button
                  v-if="venda.status !== 'cancelada'"
                  class="btn-cancelar"
                  @click="iniciarCancelamento(venda.id)"
                >
                  Cancelar
                </button>
                <span v-else class="txt-cancelado">—</span>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <DetalheModal
      tipo="venda"
      :visible="modalVisible"
      :registro="vendaDetalhes"
      @close="fecharModal"
    />
  </div>
</template>

<style scoped>
.vendas-page {
  padding: 2rem;
}

.page-title {
  margin: 0 0 1.5rem;
  font-size: 1.4rem;
  color: #1f2937;
}

.table-wrapper {
  overflow-x: auto;
}

.msg-sucesso {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  color: #16a34a;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  padding: 0.6rem 0.9rem;
}

.status-msg {
  color: #555;
  text-align: center;
  margin-top: 3rem;
}

.error {
  color: #dc2626;
  text-align: center;
  margin-top: 3rem;
}

.vendas-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.vendas-table th {
  background: #4f46e5;
  color: #fff;
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  font-size: 0.875rem;
}

.vendas-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.9rem;
  color: #374151;
  vertical-align: middle;
}

.vendas-table tbody tr:last-child td {
  border-bottom: none;
}

.vendas-table tbody tr:hover {
  background: #f9fafb;
}

.row-cancelada td {
  opacity: 0.55;
}

.col-right {
  text-align: right;
}

.col-acoes {
  width: 1%;
  white-space: nowrap;
}

/* ── Badge de status ── */
.badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 99px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;
}

.badge-pendente {
  background: #fef9c3;
  color: #854d0e;
}

.badge-cancelado,
.badge-cancelada {
  background: #fee2e2;
  color: #991b1b;
}

.badge-concluido {
  background: #dcfce7;
  color: #166534;
}

/* ── Botões de ação ── */
.btn-cancelar {
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0.35rem 0.75rem;
  font-weight: 500;
  background: #fef2f2;
  color: #dc2626;
  transition: background 0.15s;
}

.btn-cancelar:hover {
  background: #fee2e2;
}

.confirm-msg {
  font-size: 0.8rem;
  color: #374151;
  margin-right: 0.5rem;
}

.btn-confirm {
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0.35rem 0.75rem;
  font-weight: 500;
  background: #dc2626;
  color: #fff;
  margin-right: 0.4rem;
  transition: background 0.15s;
}

.btn-confirm:hover:not(:disabled) {
  background: #b91c1c;
}

.btn-abort {
  border: 1px solid #d1d5db;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0.35rem 0.75rem;
  font-weight: 500;
  background: #f3f4f6;
  color: #374151;
  transition: background 0.15s;
}

.btn-abort:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn-confirm:disabled,
.btn-abort:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.txt-cancelado {
  color: #9ca3af;
  font-size: 0.85rem;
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
  margin-right: 0.4rem;
  transition: background 0.15s, border-color 0.15s;
}

.btn-ver:hover {
  background: #ede9fe;
  border-color: #4f46e5;
}
</style>
