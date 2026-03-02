<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  campos: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:modelValue', 'buscar'])

const show = computed(() => ({
  nome: props.campos.includes('nome'),
  preco: props.campos.includes('preco'),
  estoque: props.campos.includes('estoque'),
}))

function update(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function toggleOrdem(key) {
  const current = props.modelValue[key]
  update(key, current === 'desc' ? '' : 'desc')
}
</script>

<template>
  <div class="filtro-bar">
    <div class="filtro-fields">
      <input
        v-if="show.nome"
        class="filtro-input"
        type="text"
        placeholder="Buscar por nome..."
        :value="modelValue.nome"
        @input="update('nome', $event.target.value)"
        @keydown.enter="$emit('buscar')"
      />

      <button
        v-if="show.preco"
        class="filtro-toggle"
        :class="{ active: modelValue.ordem_preco === 'desc' }"
        type="button"
        @click="toggleOrdem('ordem_preco')"
      >
        Maior preço primeiro
        <span class="filtro-toggle-icon">{{ modelValue.ordem_preco === 'desc' ? '✓' : '○' }}</span>
      </button>

      <button
        v-if="show.estoque"
        class="filtro-toggle"
        :class="{ active: modelValue.ordem_estoque === 'desc' }"
        type="button"
        @click="toggleOrdem('ordem_estoque')"
      >
        Maior estoque primeiro
        <span class="filtro-toggle-icon">{{ modelValue.ordem_estoque === 'desc' ? '✓' : '○' }}</span>
      </button>
    </div>

    <button class="filtro-btn-buscar" type="button" @click="$emit('buscar')">
      Buscar
    </button>
  </div>
</template>

<style scoped>
.filtro-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  background: #fff;
  padding: 0.875rem 1.25rem;
  border-radius: 8px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.07);
  margin-bottom: 1.25rem;
}

.filtro-fields {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  flex: 1;
}

.filtro-input {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.45rem 0.8rem;
  font-size: 0.9rem;
  outline: none;
  min-width: 200px;
  flex: 1;
  transition: border-color 0.15s;
}

.filtro-input:focus {
  border-color: #4f46e5;
}

.filtro-toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.45rem 0.8rem;
  font-size: 0.875rem;
  background: #fff;
  cursor: pointer;
  color: #6b7280;
  white-space: nowrap;
  transition: border-color 0.15s, color 0.15s, background 0.15s;
}

.filtro-toggle:hover {
  border-color: #4f46e5;
  color: #4f46e5;
}

.filtro-toggle.active {
  border-color: #4f46e5;
  background: #eef2ff;
  color: #4f46e5;
  font-weight: 600;
}

.filtro-toggle-icon {
  font-size: 0.85rem;
}

.filtro-btn-buscar {
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.25rem;
  font-size: 0.9rem;
  cursor: pointer;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.15s;
}

.filtro-btn-buscar:hover {
  background: #4338ca;
}

@media (max-width: 600px) {
  .filtro-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filtro-fields {
    flex-direction: column;
  }

  .filtro-input {
    min-width: unset;
    width: 100%;
  }

  .filtro-btn-buscar {
    width: 100%;
    text-align: center;
  }
}
</style>
