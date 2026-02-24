<template>
  <div class="flex h-screen overflow-hidden">
    <!-- Sidebar -->
    <aside class="w-64 bg-ghl-sidebar flex flex-col border-r border-ghl-border shrink-0">
      <div class="p-5 border-b border-ghl-border">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-ghl-primary flex items-center justify-center text-white font-bold text-sm">PD</div>
          <div>
            <h1 class="text-sm font-semibold text-white">PRD to Design</h1>
            <p class="text-xs text-ghl-text-muted">Design Generator</p>
          </div>
        </div>
      </div>
      <nav class="flex-1 p-3 space-y-1">
        <router-link v-for="item in navItems" :key="item.path" :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
          :class="$route.path === item.path ? 'bg-ghl-primary text-white' : 'text-ghl-text-muted hover:bg-ghl-hover hover:text-white'">
          <span class="text-lg w-5 text-center">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>
      <div class="p-4 border-t border-ghl-border">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-ghl-primary/20 flex items-center justify-center text-xs text-ghl-primary font-semibold">AC</div>
          <div class="text-xs">
            <p class="text-ghl-text font-medium">Abhishek C.</p>
            <p class="text-ghl-text-muted">Product Manager</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 overflow-auto">
      <router-view />
    </main>
  </div>
</template>

<script setup>
const navItems = [
  { path: '/', icon: '📊', label: 'Dashboard' },
  { path: '/new', icon: '➕', label: 'New Project' },
  { path: '/design-system', icon: '🎨', label: 'Design System' },
  { path: '/integrations', icon: '🔌', label: 'Integrations' },
]
</script>
