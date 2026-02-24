<template>
  <div class="p-8">
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-white">Dashboard</h1>
        <p class="text-ghl-text-muted mt-1">Manage your PRD-to-Design projects</p>
      </div>
      <router-link to="/new"
        class="px-4 py-2.5 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
        <span>➕</span> New Project
      </router-link>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4 mb-8">
      <div v-for="stat in stats" :key="stat.label"
        class="bg-ghl-card rounded-xl p-5 border border-ghl-border">
        <p class="text-ghl-text-muted text-sm">{{ stat.label }}</p>
        <p class="text-2xl font-bold text-white mt-1">{{ stat.value }}</p>
        <p class="text-xs mt-2" :class="stat.color">{{ stat.change }}</p>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-3 gap-4 mb-8">
      <router-link to="/new"
        class="bg-ghl-card hover:bg-ghl-hover border border-ghl-border rounded-xl p-5 transition-colors group">
        <div class="text-2xl mb-3">📄</div>
        <h3 class="text-white font-medium group-hover:text-ghl-primary transition-colors">New from PRD</h3>
        <p class="text-ghl-text-muted text-sm mt-1">Upload or paste a PRD document</p>
      </router-link>
      <router-link to="/new"
        class="bg-ghl-card hover:bg-ghl-hover border border-ghl-border rounded-xl p-5 transition-colors group">
        <div class="text-2xl mb-3">📋</div>
        <h3 class="text-white font-medium group-hover:text-ghl-primary transition-colors">Import from ClickUp</h3>
        <p class="text-ghl-text-muted text-sm mt-1">Pull PRD from ClickUp tasks</p>
      </router-link>
      <router-link to="/design-system"
        class="bg-ghl-card hover:bg-ghl-hover border border-ghl-border rounded-xl p-5 transition-colors group">
        <div class="text-2xl mb-3">🎨</div>
        <h3 class="text-white font-medium group-hover:text-ghl-primary transition-colors">Browse Components</h3>
        <p class="text-ghl-text-muted text-sm mt-1">Explore the Highrise design system</p>
      </router-link>
    </div>

    <!-- Projects Table -->
    <div class="bg-ghl-card rounded-xl border border-ghl-border">
      <div class="px-6 py-4 border-b border-ghl-border flex items-center justify-between">
        <h2 class="text-white font-semibold">Recent Projects</h2>
        <input v-model="search" placeholder="Search projects..."
          class="bg-ghl-bg border border-ghl-border rounded-lg px-3 py-1.5 text-sm text-ghl-text placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary w-64" />
      </div>
      <div v-if="loading" class="p-12 text-center text-ghl-text-muted">Loading...</div>
      <div v-else-if="filteredProjects.length === 0" class="p-12 text-center">
        <p class="text-ghl-text-muted">No projects yet</p>
        <router-link to="/new" class="text-ghl-primary text-sm hover:underline mt-2 inline-block">Create your first project →</router-link>
      </div>
      <table v-else class="w-full">
        <thead>
          <tr class="text-left text-xs text-ghl-text-muted uppercase tracking-wider">
            <th class="px-6 py-3 font-medium">Project</th>
            <th class="px-6 py-3 font-medium">Status</th>
            <th class="px-6 py-3 font-medium">Created</th>
            <th class="px-6 py-3 font-medium">Updated</th>
            <th class="px-6 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-ghl-border">
          <tr v-for="p in filteredProjects" :key="p.id" class="hover:bg-ghl-hover transition-colors cursor-pointer" @click="$router.push(`/project/${p.id}`)">
            <td class="px-6 py-4">
              <p class="text-white font-medium text-sm">{{ p.name }}</p>
              <p class="text-ghl-text-muted text-xs mt-0.5 truncate max-w-xs">{{ p.description }}</p>
            </td>
            <td class="px-6 py-4">
              <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                :class="statusClass(p.status)">{{ p.status }}</span>
            </td>
            <td class="px-6 py-4 text-sm text-ghl-text-muted">{{ formatDate(p.created_at) }}</td>
            <td class="px-6 py-4 text-sm text-ghl-text-muted">{{ formatDate(p.updated_at) }}</td>
            <td class="px-6 py-4 text-right">
              <button @click.stop="deleteProject(p.id)" class="text-ghl-text-muted hover:text-ghl-danger text-sm transition-colors">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api.js'

const projects = ref([])
const loading = ref(true)
const search = ref('')

const filteredProjects = computed(() =>
  projects.value.filter(p =>
    p.name.toLowerCase().includes(search.value.toLowerCase()) ||
    (p.description || '').toLowerCase().includes(search.value.toLowerCase())
  )
)

const stats = computed(() => [
  { label: 'Total Projects', value: projects.value.length, change: '', color: 'text-ghl-text-muted' },
  { label: 'Analyzed', value: projects.value.filter(p => p.status === 'analyzed').length, change: 'AI enhanced', color: 'text-ghl-accent' },
  { label: 'Generated', value: projects.value.filter(p => p.status === 'generated').length, change: 'Ready to push', color: 'text-ghl-warning' },
  { label: 'Pushed', value: projects.value.filter(p => p.status === 'pushed').length, change: 'On Lovable', color: 'text-ghl-success' },
])

function statusClass(status) {
  const map = {
    draft: 'bg-ghl-text-muted/20 text-ghl-text-muted',
    analyzed: 'bg-ghl-accent/20 text-ghl-accent',
    generated: 'bg-ghl-warning/20 text-ghl-warning',
    pushed: 'bg-ghl-success/20 text-ghl-success',
  }
  return map[status] || map.draft
}

function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

async function deleteProject(id) {
  if (!confirm('Delete this project?')) return
  await api.deleteProject(id)
  projects.value = projects.value.filter(p => p.id !== id)
}

onMounted(async () => {
  try { projects.value = await api.getProjects() }
  finally { loading.value = false }
})
</script>
