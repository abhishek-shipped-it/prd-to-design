<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-white">Design System</h1>
        <p class="text-ghl-text-muted mt-1">GHL Highrise Component Library</p>
      </div>
    </div>

    <!-- Design Tokens -->
    <div class="mb-8">
      <h2 class="text-white font-semibold mb-4">Design Tokens</h2>
      <div class="grid grid-cols-3 gap-4">
        <!-- Colors -->
        <div class="bg-ghl-card rounded-xl border border-ghl-border p-5">
          <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-3">Colors</h3>
          <div class="space-y-2">
            <div v-for="c in colors" :key="c.name" class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-md border border-ghl-border" :style="{ backgroundColor: c.hex }"></div>
              <div>
                <p class="text-white text-sm">{{ c.name }}</p>
                <p class="text-ghl-text-muted text-xs">{{ c.hex }}</p>
              </div>
            </div>
          </div>
        </div>
        <!-- Typography -->
        <div class="bg-ghl-card rounded-xl border border-ghl-border p-5">
          <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-3">Typography</h3>
          <div class="space-y-3">
            <div><p class="text-2xl font-bold text-white">Heading 1</p><p class="text-ghl-text-muted text-xs">Inter Bold 24px / 32px</p></div>
            <div><p class="text-xl font-semibold text-white">Heading 2</p><p class="text-ghl-text-muted text-xs">Inter Semibold 20px / 28px</p></div>
            <div><p class="text-base font-medium text-white">Heading 3</p><p class="text-ghl-text-muted text-xs">Inter Medium 16px / 24px</p></div>
            <div><p class="text-sm text-white">Body</p><p class="text-ghl-text-muted text-xs">Inter Regular 14px / 20px</p></div>
            <div><p class="text-xs text-ghl-text-muted">Caption</p><p class="text-ghl-text-muted text-xs">Inter Regular 12px / 16px</p></div>
          </div>
        </div>
        <!-- Spacing -->
        <div class="bg-ghl-card rounded-xl border border-ghl-border p-5">
          <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-3">Spacing & Radius</h3>
          <div class="space-y-2">
            <div v-for="s in spacing" :key="s.name" class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="bg-ghl-primary/30 h-4" :style="{ width: s.px + 'px' }"></div>
                <span class="text-white text-sm">{{ s.name }}</span>
              </div>
              <span class="text-ghl-text-muted text-xs">{{ s.px }}px</span>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t border-ghl-border space-y-2">
            <p class="text-xs text-ghl-text-muted uppercase tracking-wider font-medium mb-2">Border Radius</p>
            <div class="flex gap-3">
              <div class="w-12 h-12 bg-ghl-primary/20 border border-ghl-primary/40 rounded" title="4px"></div>
              <div class="w-12 h-12 bg-ghl-primary/20 border border-ghl-primary/40 rounded-md" title="6px"></div>
              <div class="w-12 h-12 bg-ghl-primary/20 border border-ghl-primary/40 rounded-lg" title="8px"></div>
              <div class="w-12 h-12 bg-ghl-primary/20 border border-ghl-primary/40 rounded-xl" title="12px"></div>
            </div>
            <p class="text-ghl-text-muted text-xs">4px · 6px · 8px · 12px</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="flex items-center gap-4 mb-6">
      <input v-model="search" placeholder="Search components..."
        class="flex-1 max-w-sm bg-ghl-bg border border-ghl-border rounded-lg px-4 py-2 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
      <div class="flex gap-2">
        <button v-for="cat in categories" :key="cat" @click="activeCategory = activeCategory === cat ? '' : cat"
          class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          :class="activeCategory === cat ? 'bg-ghl-primary text-white' : 'bg-ghl-card text-ghl-text-muted hover:text-white border border-ghl-border'">
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Component Grid -->
    <div class="grid grid-cols-3 gap-4">
      <div v-for="comp in filteredComponents" :key="comp.id"
        class="bg-ghl-card rounded-xl border border-ghl-border hover:border-ghl-primary/50 transition-all group cursor-pointer"
        @click="selectedComponent = comp">
        <div class="p-5">
          <div class="flex items-center gap-3 mb-3">
            <span class="text-2xl">{{ comp.icon }}</span>
            <div>
              <h3 class="text-white font-medium group-hover:text-ghl-primary transition-colors">{{ comp.name }}</h3>
              <p class="text-xs text-ghl-text-muted">{{ comp.category }}</p>
            </div>
          </div>
          <p class="text-ghl-text-muted text-sm leading-relaxed">{{ comp.description }}</p>
          <div class="flex flex-wrap gap-1.5 mt-3">
            <span v-for="tag in (comp.tags || '').split(',')" :key="tag"
              class="px-2 py-0.5 bg-ghl-bg rounded text-xs text-ghl-text-muted">{{ tag }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="filteredComponents.length === 0 && !loading" class="text-center py-12 text-ghl-text-muted">
      No components match your search
    </div>

    <!-- Component Detail Modal -->
    <div v-if="selectedComponent" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60" @click.self="selectedComponent = null">
      <div class="bg-ghl-card border border-ghl-border rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-auto">
        <div class="p-6 border-b border-ghl-border flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-3xl">{{ selectedComponent.icon }}</span>
            <div>
              <h2 class="text-xl font-bold text-white">{{ selectedComponent.name }}</h2>
              <p class="text-ghl-text-muted text-sm">{{ selectedComponent.category }}</p>
            </div>
          </div>
          <button @click="selectedComponent = null" class="text-ghl-text-muted hover:text-white text-xl">✕</button>
        </div>
        <div class="p-6 space-y-5">
          <div>
            <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-2">Description</h3>
            <p class="text-ghl-text text-sm">{{ selectedComponent.description }}</p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-2">Props</h3>
            <div class="bg-ghl-bg rounded-lg p-4">
              <pre class="text-sm text-ghl-accent font-mono whitespace-pre-wrap">{{ formatProps(selectedComponent.props) }}</pre>
            </div>
          </div>
          <div>
            <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-2">Usage Guidelines</h3>
            <p class="text-ghl-text text-sm">{{ selectedComponent.usage_guidelines }}</p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-ghl-text-muted uppercase tracking-wider mb-2">Code Example</h3>
            <div class="bg-ghl-bg rounded-lg p-4">
              <code class="text-sm text-ghl-success font-mono">{{ selectedComponent.code_example }}</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api.js'

const components = ref([])
const loading = ref(true)
const search = ref('')
const activeCategory = ref('')
const selectedComponent = ref(null)

const colors = [
  { name: 'Primary', hex: '#4F46E5' },
  { name: 'Accent', hex: '#0EA5E9' },
  { name: 'Success', hex: '#22C55E' },
  { name: 'Warning', hex: '#F59E0B' },
  { name: 'Danger', hex: '#EF4444' },
  { name: 'Background', hex: '#0F1117' },
  { name: 'Card', hex: '#1E2130' },
  { name: 'Border', hex: '#2A2D3E' },
]

const spacing = [
  { name: 'xs', px: 4 }, { name: 'sm', px: 8 }, { name: 'md', px: 16 },
  { name: 'lg', px: 24 }, { name: 'xl', px: 32 }, { name: '2xl', px: 48 },
]

const categories = computed(() => [...new Set(components.value.map(c => c.category))])

const filteredComponents = computed(() =>
  components.value.filter(c => {
    const matchSearch = !search.value || c.name.toLowerCase().includes(search.value.toLowerCase()) ||
      c.description.toLowerCase().includes(search.value.toLowerCase()) ||
      (c.tags || '').toLowerCase().includes(search.value.toLowerCase())
    const matchCat = !activeCategory.value || c.category === activeCategory.value
    return matchSearch && matchCat
  })
)

function formatProps(props) {
  try { return JSON.stringify(JSON.parse(props), null, 2) } catch { return props }
}

onMounted(async () => {
  try { components.value = await api.getComponents({}) }
  finally { loading.value = false }
})
</script>
