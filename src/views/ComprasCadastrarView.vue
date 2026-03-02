<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const API_BASE = import.meta.env.VITE_API_BASE ?? ''

// ── Produtos disponíveis (dropdown) ──────────────────────────────
const produtos = ref([])
const loadingProdutos = ref(true)

onMounted(async () => {
  try {
    const response = await fetch(`${API_BASE}/produtos`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })
    if (response.status === 401) { auth.logout(); router.push('/login'); return }
    if (!response.ok) throw new Error('Erro ao carregar produtos')
    produtos.value = (await response.json()).data
  } catch {
    // dropdown ficará vazio, usuário vê mensagem
  } finally {
    loadingProdutos.value = false
  }
})

// ── Fornecedor ────────────────────────────────────────────────────
const fornecedor = ref('')

// ── Form de item ──────────────────────────────────────────────────
const itemForm = ref({ produto_id: '', quantidade: 1, preco_unitario: '' })
const itemError = ref('')

watch(
  () => itemForm.value.produto_id,
  (id) => {
    const p = produtos.value.find((p) => p.id === Number(id))
    if (p) itemForm.value.preco_unitario = p.preco_venda
  },
)

function adicionarItem() {
  itemError.value = ''
  const id = Number(itemForm.value.produto_id)
  const qtd = Number(itemForm.value.quantidade)
  const preco = Number(itemForm.value.preco_unitario)

  if (!id) { itemError.value = 'Selecione um produto.'; return }
  if (qtd <= 0) { itemError.value = 'Quantidade deve ser maior que zero.'; return }
  if (preco <= 0) { itemError.value = 'Preço unitário deve ser maior que zero.'; return }

  const produto = produtos.value.find((p) => p.id === id)
  itens.value.push({ produto_id: id, nome: produto?.nome ?? `#${id}`, quantidade: qtd, preco_unitario: preco })
  itemForm.value = { produto_id: '', quantidade: 1, preco_unitario: '' }
}

function removerItem(index) {
  itens.value.splice(index, 1)
}

// ── Carrinho ──────────────────────────────────────────────────────
const itens = ref([])

const total = computed(() =>
  itens.value.reduce((sum, i) => sum + i.quantidade * i.preco_unitario, 0),
)

// ── Finalizar compra ──────────────────────────────────────────────
const loading = ref(false)
const error = ref('')
const sucesso = ref(false)

async function finalizarCompra() {
  error.value = ''
  sucesso.value = false

  if (!fornecedor.value.trim()) { error.value = 'Informe o fornecedor.'; return }
  if (itens.value.length === 0) { error.value = 'Adicione ao menos um produto.'; return }

  loading.value = true
  try {
    const payload = {
      fornecedor: fornecedor.value.trim(),
      produtos: itens.value.map((i) => ({
        produto_id: i.produto_id,
        quantidade: i.quantidade,
        preco_unitario: i.preco_unitario,
      })),
    }

    console.log("payload: ", payload);
    console.log("auth.token: ", auth.token);

    const response = await fetch(`${API_BASE}/compras`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify(payload),
    })

    if (response.status === 401) { auth.logout(); router.push('/login'); return }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      throw new Error(data.message ?? 'Erro ao registrar compra')
    }

    sucesso.value = true
    fornecedor.value = ''
    itens.value = []
    itemForm.value = { produto_id: '', quantidade: 1, preco_unitario: '' }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function fmt(value) {
  return Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
}
</script>

<template>
  <div class="cadastrar-page">
    <h2 class="page-title">Cadastrar Compra</h2>

    <p v-if="sucesso" class="msg-sucesso">Compra registrada com sucesso!</p>

    <!-- Seção 1: Fornecedor -->
    <div class="card">
      <h3 class="card-title">Dados da Compra</h3>
      <div class="field">
        <label class="field-label" for="fornecedor">Fornecedor</label>
        <input
          id="fornecedor"
          v-model="fornecedor"
          class="field-input"
          type="text"
          placeholder="Nome do fornecedor"
        />
      </div>
    </div>

    <!-- Seção 2: Adicionar item -->
    <div class="card">
      <h3 class="card-title">Adicionar Item</h3>
      <div class="item-form">
        <div class="field field-produto">
          <label class="field-label" for="produto">Produto</label>
          <select
            id="produto"
            v-model="itemForm.produto_id"
            class="field-input"
            :disabled="loadingProdutos"
          >
            <option value="">
              {{ loadingProdutos ? 'Carregando...' : 'Selecione um produto' }}
            </option>
            <option v-for="p in produtos" :key="p.id" :value="p.id">
              {{ p.nome }}
            </option>
          </select>
        </div>

        <div class="field field-num">
          <label class="field-label" for="quantidade">Quantidade</label>
          <input
            id="quantidade"
            v-model="itemForm.quantidade"
            class="field-input"
            type="number"
            min="1"
            step="1"
          />
        </div>

        <div class="field field-num">
          <label class="field-label" for="preco-unitario">Preço Unitário</label>
          <input
            id="preco-unitario"
            v-model="itemForm.preco_unitario"
            class="field-input"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0,00"
          />
        </div>

        <div class="field field-btn">
          <label class="field-label">&nbsp;</label>
          <button
            class="btn-add"
            type="button"
            :disabled="!itemForm.produto_id || itemForm.quantidade <= 0"
            @click="adicionarItem"
          >
            Adicionar
          </button>
        </div>
      </div>

      <p v-if="itemError" class="msg-erro">{{ itemError }}</p>
    </div>

    <!-- Seção 3: Carrinho -->
    <div class="card">
      <div class="cart-header">
        <h3 class="card-title">Itens da Compra</h3>
        <span class="cart-total">Total: <strong>R$ {{ fmt(total) }}</strong></span>
      </div>

      <p v-if="itens.length === 0" class="cart-empty">Nenhum item adicionado.</p>

      <div v-else class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th class="col-num">Qtde</th>
              <th class="col-num">Preço Un.</th>
              <th class="col-num">Subtotal</th>
              <th class="col-action"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, i) in itens" :key="i">
              <td>{{ item.nome }}</td>
              <td class="col-num">{{ item.quantidade }}</td>
              <td class="col-num">R$ {{ fmt(item.preco_unitario) }}</td>
              <td class="col-num">R$ {{ fmt(item.quantidade * item.preco_unitario) }}</td>
              <td class="col-action">
                <button class="btn-remove" type="button" @click="removerItem(i)" title="Remover">
                  ✕
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="error" class="msg-erro">{{ error }}</p>

      <div class="cart-actions">
        <button
          class="btn-finalizar"
          type="button"
          :disabled="loading || itens.length === 0"
          @click="finalizarCompra"
        >
          {{ loading ? 'Registrando...' : 'Finalizar Compra' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cadastrar-page {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.page-title {
  margin: 0;
  font-size: 1.4rem;
  color: #1f2937;
}

.msg-sucesso {
  margin: 0;
  font-size: 0.875rem;
  color: #16a34a;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  padding: 0.6rem 0.9rem;
}

.msg-erro {
  margin: 0.5rem 0 0;
  font-size: 0.875rem;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
}

/* ── Cards ── */
.card {
  background: #fff;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.07);
}

.card-title {
  margin: 0 0 1.1rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* ── Fields ── */
.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.field-input {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.55rem 0.75rem;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.15s;
  background: #fff;
}

.field-input:focus {
  border-color: #4f46e5;
}

.field-input:disabled {
  background: #f9fafb;
  color: #9ca3af;
}

/* ── Item form row ── */
.item-form {
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
  flex-wrap: wrap;
}

.field-produto {
  flex: 2;
  min-width: 180px;
}

.field-num {
  flex: 1;
  min-width: 110px;
}

.field-btn {
  flex-shrink: 0;
}

.btn-add {
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.55rem 1.1rem;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s;
}

.btn-add:hover:not(:disabled) {
  background: #4338ca;
}

.btn-add:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ── Cart header ── */
.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.cart-total {
  font-size: 1rem;
  color: #374151;
}

.cart-total strong {
  color: #4f46e5;
  font-size: 1.1rem;
}

.cart-empty {
  color: #9ca3af;
  font-size: 0.9rem;
  text-align: center;
  padding: 1.5rem 0;
  margin: 0;
}

/* ── Table ── */
.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.data-table th {
  background: #4f46e5;
  color: #fff;
  padding: 0.65rem 0.9rem;
  text-align: left;
  font-weight: 600;
  font-size: 0.825rem;
}

.data-table td {
  padding: 0.65rem 0.9rem;
  border-bottom: 1px solid #e5e7eb;
  color: #374151;
  vertical-align: middle;
}

.data-table tbody tr:last-child td {
  border-bottom: none;
}

.data-table tbody tr:hover {
  background: #f9fafb;
}

.col-num {
  text-align: right;
  white-space: nowrap;
}

.col-action {
  width: 1%;
  white-space: nowrap;
  text-align: center;
}

.btn-remove {
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0.25rem 0.4rem;
  border-radius: 4px;
  transition: background 0.15s;
}

.btn-remove:hover {
  background: #fef2f2;
}

/* ── Cart actions ── */
.cart-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1.25rem;
}

.btn-finalizar {
  background: #16a34a;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.6rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-finalizar:hover:not(:disabled) {
  background: #15803d;
}

.btn-finalizar:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
