<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

const form = ref({ nome: '', preco_venda: '' })
const loading = ref(false)
const error = ref('')
const sucesso = ref(false)

function resetForm() {
  form.value = { nome: '', preco_venda: '' }
}

async function cadastrar() {
  error.value = ''
  sucesso.value = false
  loading.value = true

  try {
    const response = await fetch(`${API_BASE}/produtos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify({
        nome: form.value.nome,
        preco_venda: Number(form.value.preco_venda)
      }),
    })

    if (response.status === 401) {
      auth.logout()
      router.push('/login')
      return
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      throw new Error(data.message ?? 'Erro ao cadastrar produto')
    }

    sucesso.value = true
    resetForm()
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="cadastrar-page">
    <div class="form-card">
      <h2 class="form-title">Cadastrar Produto</h2>

      <p v-if="sucesso" class="msg-sucesso">Produto cadastrado com sucesso!</p>
      <p v-if="error" class="msg-erro">{{ error }}</p>

      <form @submit.prevent="cadastrar">
        <div class="field">
          <label class="field-label" for="nome">Nome</label>
          <input
            id="nome"
            v-model="form.nome"
            class="field-input"
            type="text"
            placeholder="Ex: Camiseta Preta M"
            required
          />
        </div>

        <div class="field">
          <label class="field-label" for="preco">Preço de Venda</label>
          <input
            id="preco"
            v-model="form.preco_venda"
            class="field-input"
            type="number"
            step="0.01"
            min="0"
            placeholder="0,00"
            required
          />
        </div>

        <div class="form-actions">
          <button class="btn-salvar" type="submit" :disabled="loading">
            {{ loading ? 'Salvando...' : 'Cadastrar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.cadastrar-page {
  padding: 2rem;
  display: flex;
  justify-content: center;
}

.form-card {
  background: #fff;
  border-radius: 10px;
  padding: 2rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  width: 100%;
  max-width: 480px;
}

.form-title {
  margin: 0 0 1.5rem;
  font-size: 1.25rem;
  color: #111827;
}

.msg-sucesso {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  color: #16a34a;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
}

.msg-erro {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1.1rem;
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

.form-actions {
  margin-top: 1.5rem;
}

.btn-salvar {
  width: 100%;
  background: #4f46e5;
  border: none;
  color: #fff;
  padding: 0.65rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  transition: background 0.15s;
}

.btn-salvar:hover:not(:disabled) {
  background: #4338ca;
}

.btn-salvar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
