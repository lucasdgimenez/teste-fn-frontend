<script setup>
const props = defineProps({
  visible: { type: Boolean, required: true },
  tipo: { type: String, required: true }, // 'compra' | 'venda'
  registro: { type: Object, default: null },
})

const emit = defineEmits(['close'])

function fmtMoeda(value) {
  return Number(value ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
}

function fmtData(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const statusLabel = {
  pendente: 'Pendente',
  cancelada: 'Cancelada',
  cancelado: 'Cancelado',
  concluida: 'Concluída',
  concluido: 'Concluído',
}

const statusClass = {
  pendente: 'badge-pendente',
  cancelada: 'badge-cancelada',
  cancelado: 'badge-cancelada',
  concluida: 'badge-concluida',
  concluido: 'badge-concluida',
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible && registro" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">
            {{ tipo === 'compra' ? 'Detalhes da Compra' : 'Detalhes da Venda' }}
          </h3>
          <button class="btn-close" @click="emit('close')" title="Fechar">✕</button>
        </div>

        <div class="modal-body">
          <!-- Informações gerais -->
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">{{ tipo === 'compra' ? 'Fornecedor' : 'Cliente' }}</span>
              <span class="info-value">{{ tipo === 'compra' ? registro.fornecedor : registro.cliente }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Status</span>
              <span class="badge" :class="statusClass[registro.status] ?? 'badge-default'">
                {{ statusLabel[registro.status] ?? registro.status }}
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">Data</span>
              <span class="info-value">{{ fmtData(tipo === 'compra' ? registro.data_compra : registro.data_venda) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Total</span>
              <span class="info-value info-total">R$ {{ fmtMoeda(registro.total) }}</span>
            </div>
            <div v-if="tipo === 'venda' && registro.lucro != null" class="info-item">
              <span class="info-label">Lucro</span>
              <span class="info-value" :class="registro.lucro >= 0 ? 'txt-green' : 'txt-red'">
                R$ {{ fmtMoeda(registro.lucro) }}
              </span>
            </div>
          </div>

          <!-- Produtos -->
          <h4 class="produtos-title">Produtos</h4>
          <p v-if="!registro.produtos?.length" class="empty-msg">Nenhum produto registrado.</p>
          <div v-else class="table-wrapper">
            <table class="produtos-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th class="col-num">Qtde</th>
                  <th class="col-num">Preço Un.</th>
                  <th class="col-num">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in registro.produtos" :key="p.id">
                  <td>{{ p.nome }}</td>
                  <td class="col-num">{{ p.pivot?.quantidade ?? '—' }}</td>
                  <td class="col-num">R$ {{ fmtMoeda(p.pivot?.preco_unitario) }}</td>
                  <td class="col-num">R$ {{ fmtMoeda(p.pivot?.subtotal ?? (p.pivot?.quantidade * p.pivot?.preco_unitario)) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.modal-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: #1f2937;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  line-height: 1;
  transition: background 0.15s, color 0.15s;
}

.btn-close:hover {
  background: #f3f4f6;
  color: #111827;
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
}

/* ── Info grid ── */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.info-value {
  font-size: 0.95rem;
  font-weight: 500;
  color: #111827;
}

.info-total {
  font-size: 1.05rem;
  font-weight: 700;
  color: #4f46e5;
}

.txt-green { color: #16a34a; font-weight: 600; }
.txt-red   { color: #dc2626; font-weight: 600; }

/* ── Badge ── */
.badge {
  display: inline-block;
  padding: 0.2rem 0.7rem;
  border-radius: 99px;
  font-size: 0.78rem;
  font-weight: 600;
}

.badge-pendente  { background: #fef9c3; color: #854d0e; }
.badge-cancelada { background: #fee2e2; color: #991b1b; }
.badge-concluida { background: #dcfce7; color: #166534; }
.badge-default   { background: #f3f4f6; color: #374151; }

/* ── Produtos table ── */
.produtos-title {
  margin: 0 0 0.75rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.empty-msg {
  color: #9ca3af;
  font-size: 0.9rem;
}

.table-wrapper {
  overflow-x: auto;
}

.produtos-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.produtos-table th {
  background: #4f46e5;
  color: #fff;
  padding: 0.6rem 0.9rem;
  text-align: left;
  font-weight: 600;
  font-size: 0.8rem;
}

.produtos-table td {
  padding: 0.6rem 0.9rem;
  border-bottom: 1px solid #e5e7eb;
  color: #374151;
}

.produtos-table tbody tr:last-child td {
  border-bottom: none;
}

.produtos-table tbody tr:hover {
  background: #f9fafb;
}

.col-num {
  text-align: right;
  white-space: nowrap;
}
</style>
