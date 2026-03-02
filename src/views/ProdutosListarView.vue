<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import FiltroLista from '../components/FiltroLista.vue'
import ProdutoModal from '../components/ProdutoModal.vue'

const router = useRouter()
const auth = useAuthStore()

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

const produtos = ref([])
const loading = ref(true)
const error = ref('')

const filtros = ref({ nome: '', ordem_preco: '', ordem_estoque: '' })

// Modal de edição
const modalVisivel = ref(false)
const produtoEditando = ref(null)

// Exclusão com confirmação inline
const deletingId = ref(null)
const deleteLoading = ref(false)

async function buscar() {
  loading.value = true
  error.value = ''

  const params = new URLSearchParams()
  if (filtros.value.nome) params.set('nome', filtros.value.nome)
  if (filtros.value.ordem_preco) params.set('ordem_preco', filtros.value.ordem_preco)
  if (filtros.value.ordem_estoque) params.set('ordem_estoque', filtros.value.ordem_estoque)

  try {
    const qs = params.toString()
    const response = await fetch(`${API_BASE}/produtos${qs ? `?${qs}` : ''}`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) throw new Error('Erro ao carregar produtos')

    produtos.value = (await response.json()).data
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(buscar)

// ── Edição ──────────────────────────────────────
function abrirEdicao(produto) {
  produtoEditando.value = produto
  modalVisivel.value = true
}

function aoSalvar(produtoAtualizado) {
  const idx = produtos.value.findIndex((p) => p.id === produtoAtualizado.id)
  if (idx !== -1) {
    produtos.value[idx] = produtoAtualizado
  }
}

// ── Exclusão ─────────────────────────────────────
function iniciarDelete(id) {
  deletingId.value = id
}

function cancelarDelete() {
  deletingId.value = null
}

async function confirmarDelete(id) {
  deleteLoading.value = true
  try {
    const response = await fetch(`${API_BASE}/produtos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.token}` },
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) throw new Error('Erro ao excluir produto')

    produtos.value = produtos.value.filter((p) => p.id !== id)
    deletingId.value = null
  } catch (e) {
    error.value = e.message
    deletingId.value = null
  } finally {
    deleteLoading.value = false
  }
}
</script>

<template>
  <div class="listar-page">
    <h2 class="page-title">Produtos</h2>

    <FiltroLista
      v-model="filtros"
      :campos="['nome', 'preco', 'estoque']"
      @buscar="buscar"
    />

    <p v-if="loading" class="status-msg">Carregando produtos...</p>
    <p v-else-if="error" class="msg-erro">{{ error }}</p>
    <p v-else-if="produtos.length === 0" class="status-msg">Nenhum produto encontrado.</p>

    <div v-else class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Preço de Venda</th>
            <th>Estoque</th>
            <th class="col-acoes">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="produto in produtos" :key="produto.id">
            <td>{{ produto.nome }}</td>
            <td>{{ Number(produto.preco_venda).toFixed(2) }}</td>
            <td>{{ produto.estoque_inicial }}</td>
            <td class="col-acoes">
              <template v-if="deletingId === produto.id">
                <span class="confirm-msg">Excluir?</span>
                <button
                  class="btn-confirm"
                  :disabled="deleteLoading"
                  @click="confirmarDelete(produto.id)"
                >
                  Confirmar
                </button>
                <button class="btn-cancel-del" :disabled="deleteLoading" @click="cancelarDelete">
                  Cancelar
                </button>
              </template>
              <template v-else>
                <button class="btn-editar" @click="abrirEdicao(produto)">Editar</button>
                <button class="btn-excluir" @click="iniciarDelete(produto.id)">Excluir</button>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ProdutoModal
      :visible="modalVisivel"
      :produto="produtoEditando"
      @close="modalVisivel = false"
      @salvo="aoSalvar"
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

.col-acoes {
  width: 1%;
  white-space: nowrap;
}

/* Botões de ação */
.btn-editar,
.btn-excluir,
.btn-confirm,
.btn-cancel-del {
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0.35rem 0.75rem;
  font-weight: 500;
  transition: background 0.15s;
}

.btn-editar {
  background: #eef2ff;
  color: #4f46e5;
  margin-right: 0.4rem;
}

.btn-editar:hover {
  background: #e0e7ff;
}

.btn-excluir {
  background: #fef2f2;
  color: #dc2626;
}

.btn-excluir:hover {
  background: #fee2e2;
}

.confirm-msg {
  font-size: 0.8rem;
  color: #374151;
  margin-right: 0.5rem;
}

.btn-confirm {
  background: #dc2626;
  color: #fff;
  margin-right: 0.4rem;
}

.btn-confirm:hover:not(:disabled) {
  background: #b91c1c;
}

.btn-cancel-del {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-cancel-del:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn-confirm:disabled,
.btn-cancel-del:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
