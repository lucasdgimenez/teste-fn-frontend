<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true,
  },
  produto: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'salvo'])

const router = useRouter()
const auth = useAuthStore()

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

const form = ref({ nome: '', preco_venda: '', estoque_inicial: '' })
const loading = ref(false)
const error = ref('')

watch(
  () => props.produto,
  (novo) => {
    if (novo) {
      form.value = {
        nome: novo.nome ?? '',
        preco_venda: novo.preco_venda ?? '',
        estoque_inicial: novo.estoque_inicial ?? '',
      }
    }
  },
  { immediate: true },
)

watch(
  () => props.visible,
  (visivel) => {
    if (!visivel) resetForm()
  },
)

function resetForm() {
  form.value = { nome: '', preco_venda: '', estoque_inicial: '' }
  error.value = ''
}

function fechar() {
  emit('close')
}

async function salvar() {
  error.value = ''
  const isEdicao = props.produto !== null
  const url = isEdicao
    ? `${API_BASE}/produtos/${props.produto.id}`
    : `${API_BASE}/produtos`
  const method = isEdicao ? 'PUT' : 'POST'

  loading.value = true
  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify({
        nome: form.value.nome,
        preco_venda: Number(form.value.preco_venda),
        estoque_inicial: Number(form.value.estoque_inicial),
      }),
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      throw new Error(data.message ?? 'Erro ao salvar produto')
    }

    const salvo = (await response.json()).data
    emit('salvo', salvo)
    fechar()
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-overlay" @click.self="fechar">
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3 class="modal-title">{{ produto ? 'Editar Produto' : 'Cadastrar Produto' }}</h3>
          <button class="modal-close" type="button" @click="fechar" aria-label="Fechar">✕</button>
        </div>

        <form class="modal-form" @submit.prevent="salvar">
          <div class="field">
            <label class="field-label" for="pm-nome">Nome</label>
            <input
              id="pm-nome"
              v-model="form.nome"
              class="field-input"
              type="text"
              placeholder="Ex: Camiseta Preta M"
              required
            />
          </div>

          <div class="field">
            <label class="field-label" for="pm-preco">Preço de Venda</label>
            <input
              id="pm-preco"
              v-model="form.preco_venda"
              class="field-input"
              type="number"
              step="0.01"
              min="0"
              placeholder="0,00"
              required
            />
          </div>

          <p v-if="error" class="modal-error">{{ error }}</p>

          <div class="modal-actions">
            <button class="btn-cancelar" type="button" @click="fechar" :disabled="loading">
              Cancelar
            </button>
            <button class="btn-salvar" type="submit" :disabled="loading">
              {{ loading ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 1rem;
}

.modal-box {
  background: #fff;
  border-radius: 10px;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  margin: 0;
  font-size: 1.05rem;
  color: #111827;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: #9ca3af;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  line-height: 1;
  transition: color 0.15s;
}

.modal-close:hover {
  color: #374151;
}

.modal-form {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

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
}

.field-input:focus {
  border-color: #4f46e5;
}

.modal-error {
  margin: 0;
  font-size: 0.875rem;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 0.5rem;
}

.btn-cancelar {
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  color: #374151;
  padding: 0.5rem 1.1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.15s;
}

.btn-cancelar:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn-salvar {
  background: #4f46e5;
  border: none;
  color: #fff;
  padding: 0.5rem 1.25rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: background 0.15s;
}

.btn-salvar:hover:not(:disabled) {
  background: #4338ca;
}

.btn-salvar:disabled,
.btn-cancelar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
