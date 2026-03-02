<script setup>
import { ref, onMounted, watch } from 'vue'
import { RouterView, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const sidebarOpen = ref(false)
const expandedMenus = ref({
  produtos: false,
  vendas: false,
  compras: false,
})

function toggleMenu(key) {
  expandedMenus.value[key] = !expandedMenus.value[key]
}

function expandCurrentMenu() {
  const path = route.path
  if (path.startsWith('/produtos')) expandedMenus.value.produtos = true
  if (path.startsWith('/vendas')) expandedMenus.value.vendas = true
  if (path.startsWith('/compras')) expandedMenus.value.compras = true
}

onMounted(expandCurrentMenu)
watch(() => route.path, expandCurrentMenu)

function closeSidebar() {
  sidebarOpen.value = false
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="layout">
    <!-- Header -->
    <header class="layout-header">
      <button class="btn-hamburger" @click="sidebarOpen = !sidebarOpen" aria-label="Menu">
        <span />
        <span />
        <span />
      </button>
      <span class="layout-brand">Sistema</span>
      <button class="btn-logout" @click="handleLogout">Sair</button>
    </header>

    <!-- Overlay (mobile) -->
    <div v-if="sidebarOpen" class="sidebar-overlay" @click="closeSidebar" />

    <!-- Sidebar -->
    <aside :class="['layout-sidebar', { 'is-open': sidebarOpen }]">
      <nav class="sidebar-nav">
        <router-link class="nav-item" to="/dashboard" @click="closeSidebar">
          Dashboard
        </router-link>

        <!-- Produtos -->
        <div class="nav-group">
          <button class="nav-group-toggle" @click="toggleMenu('produtos')">
            <span>Produtos</span>
            <span class="chevron" :class="{ rotated: expandedMenus.produtos }">›</span>
          </button>
          <div class="nav-submenu" :class="{ expanded: expandedMenus.produtos }">
            <router-link class="nav-subitem" to="/produtos/cadastrar" @click="closeSidebar">
              Cadastrar Produtos
            </router-link>
            <router-link class="nav-subitem" to="/produtos/listar" @click="closeSidebar">
              Listar Produtos
            </router-link>
          </div>
        </div>

        <!-- Vendas -->
        <div class="nav-group">
          <button class="nav-group-toggle" @click="toggleMenu('vendas')">
            <span>Vendas</span>
            <span class="chevron" :class="{ rotated: expandedMenus.vendas }">›</span>
          </button>
          <div class="nav-submenu" :class="{ expanded: expandedMenus.vendas }">
            <router-link class="nav-subitem" to="/vendas/cadastrar" @click="closeSidebar">
              Cadastrar Vendas
            </router-link>
            <router-link class="nav-subitem" to="/vendas/listar" @click="closeSidebar">
              Listar Vendas
            </router-link>
          </div>
        </div>

        <!-- Compras -->
        <div class="nav-group">
          <button class="nav-group-toggle" @click="toggleMenu('compras')">
            <span>Compras</span>
            <span class="chevron" :class="{ rotated: expandedMenus.compras }">›</span>
          </button>
          <div class="nav-submenu" :class="{ expanded: expandedMenus.compras }">
            <router-link class="nav-subitem" to="/compras/cadastrar" @click="closeSidebar">
              Cadastrar Compras
            </router-link>
            <router-link class="nav-subitem" to="/compras/listar" @click="closeSidebar">
              Listar Compras
            </router-link>
          </div>
        </div>

      </nav>
    </aside>

    <!-- Content -->
    <main class="layout-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ── Header ── */
.layout-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: #4f46e5;
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 1rem;
  gap: 0.75rem;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.btn-hamburger {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  flex-shrink: 0;
}

.btn-hamburger span {
  display: block;
  width: 22px;
  height: 2px;
  background: #fff;
  border-radius: 2px;
}

.layout-brand {
  flex: 1;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.btn-logout {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.5);
  color: #fff;
  padding: 0.35rem 0.8rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background 0.2s;
}

.btn-logout:hover {
  background: rgba(255, 255, 255, 0.15);
}

/* ── Sidebar ── */
.layout-sidebar {
  position: fixed;
  top: 56px;
  left: 0;
  width: 240px;
  height: calc(100vh - 56px);
  background: #1e1e2e;
  overflow-y: auto;
  z-index: 90;
  transform: translateX(-100%);
  transition: transform 0.25s ease;
}

.layout-sidebar.is-open {
  transform: translateX(0);
}

/* Mobile overlay */
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 85;
}

/* ── Desktop: sidebar always visible ── */
@media (min-width: 768px) {
  .btn-hamburger {
    display: none;
  }

  .layout-sidebar {
    transform: translateX(0);
  }

  .sidebar-overlay {
    display: none;
  }

  .layout-main {
    margin-left: 240px;
  }
}

/* ── Nav ── */
.sidebar-nav {
  padding: 0.5rem 0 1rem;
}

.nav-item {
  display: block;
  padding: 0.75rem 1.25rem;
  color: #c4c4d4;
  text-decoration: none;
  font-size: 0.9rem;
  transition: background 0.15s, color 0.15s;
}

.nav-item:hover,
.nav-item.router-link-active {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.nav-group-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  color: #c4c4d4;
  padding: 0.75rem 1.25rem;
  cursor: pointer;
  font-size: 0.9rem;
  text-align: left;
  transition: background 0.15s, color 0.15s;
}

.nav-group-toggle:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.chevron {
  font-size: 1.2rem;
  line-height: 1;
  transition: transform 0.2s;
  display: inline-block;
}

.chevron.rotated {
  transform: rotate(90deg);
}

.nav-submenu {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.25s ease;
}

.nav-submenu.expanded {
  max-height: 200px;
}

.nav-subitem {
  display: block;
  padding: 0.55rem 1.25rem 0.55rem 2.25rem;
  color: #8888a8;
  text-decoration: none;
  font-size: 0.85rem;
  transition: background 0.15s, color 0.15s;
}

.nav-subitem:hover,
.nav-subitem.router-link-active {
  background: rgba(255, 255, 255, 0.06);
  color: #d4d4e8;
}

/* ── Main content ── */
.layout-main {
  margin-top: 56px;
  flex: 1;
  background: #f0f2f5;
  min-height: calc(100vh - 56px);
}
</style>
