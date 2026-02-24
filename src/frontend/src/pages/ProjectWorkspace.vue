<template>
  <div class="p-8" v-if="project">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-4">
        <router-link to="/" class="text-ghl-text-muted hover:text-white transition-colors">← Back</router-link>
        <div>
          <h1 class="text-2xl font-bold text-white">{{ project.name }}</h1>
          <p class="text-ghl-text-muted text-sm mt-0.5">{{ project.description }}</p>
        </div>
        <span class="px-2.5 py-1 rounded-full text-xs font-medium" :class="statusClass">{{ project.status }}</span>
      </div>
      <div class="flex gap-2">
        <button @click="saveProject" :disabled="saving" class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors">
          {{ saving ? 'Saving...' : '💾 Save' }}
        </button>
      </div>
    </div>

    <!-- Workspace Tabs -->
    <div class="flex border-b border-ghl-border mb-6">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px"
        :class="activeTab === tab.id ? 'text-ghl-primary border-ghl-primary' : 'text-ghl-text-muted border-transparent hover:text-white'">
        {{ tab.label }}
      </button>
    </div>

    <!-- PRD Editor -->
    <div v-if="activeTab === 'prd'" class="grid grid-cols-2 gap-6">
      <div>
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-white font-medium">Original PRD</h3>
        </div>
        <textarea v-model="project.prd_content" rows="24"
          class="w-full bg-ghl-bg border border-ghl-border rounded-xl px-4 py-3 text-sm text-white font-mono resize-y focus:outline-none focus:border-ghl-primary" />
      </div>
      <div>
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-white font-medium">Enhanced PRD</h3>
          <button @click="analyze" :disabled="analyzing"
            class="px-3 py-1.5 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-xs rounded-lg transition-colors disabled:opacity-50">
            {{ analyzing ? '⏳ Analyzing...' : '🤖 AI Analyze' }}
          </button>
        </div>
        <div v-if="project.enhanced_prd" class="bg-ghl-bg border border-ghl-border rounded-xl px-4 py-3 text-sm text-ghl-text font-mono whitespace-pre-wrap h-[480px] overflow-auto">{{ project.enhanced_prd }}</div>
        <div v-else class="bg-ghl-bg border border-ghl-border rounded-xl px-4 py-12 text-center">
          <p class="text-ghl-text-muted">Click "AI Analyze" to enhance your PRD</p>
        </div>
      </div>
    </div>

    <!-- Component Mapping -->
    <div v-if="activeTab === 'mapping'">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-white font-medium">Component Mapping</h3>
        <button @click="generate" :disabled="generating"
          class="px-4 py-2 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm rounded-lg transition-colors disabled:opacity-50">
          {{ generating ? '⏳ Generating...' : '⚡ Generate Mapping' }}
        </button>
      </div>
      <div v-if="componentMapping.length" class="bg-ghl-card rounded-xl border border-ghl-border overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="text-left text-xs text-ghl-text-muted uppercase tracking-wider bg-ghl-bg">
              <th class="px-6 py-3 font-medium">PRD Section</th>
              <th class="px-6 py-3 font-medium">Mapped Components</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ghl-border">
            <tr v-for="m in componentMapping" :key="m.section" class="hover:bg-ghl-hover transition-colors">
              <td class="px-6 py-4 text-white font-medium text-sm">{{ m.section }}</td>
              <td class="px-6 py-4">
                <div class="flex flex-wrap gap-2">
                  <span v-for="c in m.components" :key="c"
                    class="px-2.5 py-1 bg-ghl-primary/10 text-ghl-primary rounded-md text-xs font-medium">{{ c }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="bg-ghl-card rounded-xl border border-ghl-border p-12 text-center">
        <p class="text-ghl-text-muted">Generate mapping to see component recommendations</p>
      </div>
    </div>

    <!-- Lovable Prompt -->
    <div v-if="activeTab === 'prompt'">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-white font-medium">Lovable Prompt</h3>
        <div class="flex gap-2">
          <button @click="copyPrompt" class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors">
            📋 Copy
          </button>
          <button @click="pushToLovable" :disabled="pushing"
            class="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50">
            {{ pushing ? '⏳ Pushing...' : '💜 Push to Lovable' }}
          </button>
        </div>
      </div>
      <div v-if="project.lovable_prompt" class="bg-ghl-bg border border-ghl-border rounded-xl p-5">
        <pre class="text-sm text-ghl-text font-mono whitespace-pre-wrap leading-relaxed">{{ project.lovable_prompt }}</pre>
      </div>
      <div v-else class="bg-ghl-card rounded-xl border border-ghl-border p-12 text-center">
        <p class="text-ghl-text-muted">Generate component mapping first to create a Lovable prompt</p>
      </div>
      <div v-if="pushMessage" class="mt-4 rounded-lg px-4 py-3 text-sm"
        :class="pushMessage.ok ? 'bg-ghl-success/10 border border-ghl-success/30 text-ghl-success' : 'bg-ghl-danger/10 border border-ghl-danger/30 text-ghl-danger'">
        {{ pushMessage.text }}
      </div>
    </div>

    <!-- Output -->
    <div v-if="activeTab === 'output'">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-white font-medium">Lovable Output</h3>
        <div class="flex gap-2" v-if="project.lovable_output_url">
          <a :href="project.lovable_output_url" target="_blank"
            class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors">
            🔗 Open in Lovable
          </a>
          <button class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors">
            📥 Export
          </button>
        </div>
      </div>
      <div v-if="project.lovable_output_url" class="bg-ghl-bg border border-ghl-border rounded-xl overflow-hidden">
        <div class="bg-ghl-card px-4 py-2 border-b border-ghl-border flex items-center gap-2">
          <div class="flex gap-1.5">
            <div class="w-3 h-3 rounded-full bg-red-500"></div>
            <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div class="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span class="text-xs text-ghl-text-muted ml-2">{{ project.lovable_output_url }}</span>
        </div>
        <div class="h-[500px] flex items-center justify-center bg-white/5">
          <div class="text-center">
            <div class="text-4xl mb-3">💜</div>
            <p class="text-white font-medium">Lovable Preview</p>
            <p class="text-ghl-text-muted text-sm mt-1">Your design is being generated at Lovable</p>
            <a :href="project.lovable_output_url" target="_blank" class="text-ghl-primary text-sm hover:underline mt-3 inline-block">
              View live preview →
            </a>
          </div>
        </div>
      </div>
      <div v-else class="bg-ghl-card rounded-xl border border-ghl-border p-12 text-center">
        <p class="text-ghl-text-muted">Push to Lovable first to see the output</p>
      </div>
    </div>
  </div>

  <!-- Loading -->
  <div v-else class="p-8 flex items-center justify-center h-full">
    <p class="text-ghl-text-muted">Loading project...</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api.js'

const route = useRoute()
const project = ref(null)
const activeTab = ref('prd')
const analyzing = ref(false)
const generating = ref(false)
const pushing = ref(false)
const saving = ref(false)
const pushMessage = ref(null)
const componentMapping = ref([])

const tabs = [
  { id: 'prd', label: '📄 PRD Editor' },
  { id: 'mapping', label: '🧩 Component Mapping' },
  { id: 'prompt', label: '✨ Lovable Prompt' },
  { id: 'output', label: '🖥️ Output' },
]

const statusClass = computed(() => {
  const map = {
    draft: 'bg-ghl-text-muted/20 text-ghl-text-muted',
    analyzed: 'bg-ghl-accent/20 text-ghl-accent',
    generated: 'bg-ghl-warning/20 text-ghl-warning',
    pushed: 'bg-ghl-success/20 text-ghl-success',
  }
  return map[project.value?.status] || map.draft
})

async function loadProject() {
  project.value = await api.getProject(route.params.id)
  if (project.value.component_mapping) {
    try { componentMapping.value = JSON.parse(project.value.component_mapping) } catch {}
  }
}

async function saveProject() {
  saving.value = true
  try { await api.updateProject(route.params.id, project.value) }
  finally { saving.value = false }
}

async function analyze() {
  analyzing.value = true
  try {
    const result = await api.analyzeProject(route.params.id)
    project.value.enhanced_prd = result.enhanced_prd
    project.value.status = result.status
  } finally { analyzing.value = false }
}

async function generate() {
  generating.value = true
  try {
    const result = await api.generateProject(route.params.id)
    componentMapping.value = result.component_mapping
    project.value.lovable_prompt = result.lovable_prompt
    project.value.status = result.status
    activeTab.value = 'prompt'
  } finally { generating.value = false }
}

async function pushToLovable() {
  pushing.value = true
  pushMessage.value = null
  try {
    const result = await api.pushToLovable(route.params.id)
    project.value.lovable_output_url = result.output_url
    project.value.status = result.status
    pushMessage.value = { ok: true, text: result.message }
  } catch (e) {
    pushMessage.value = { ok: false, text: e.response?.data?.error || 'Failed to push to Lovable' }
  } finally { pushing.value = false }
}

function copyPrompt() {
  navigator.clipboard.writeText(project.value.lovable_prompt || '')
}

onMounted(loadProject)
</script>
