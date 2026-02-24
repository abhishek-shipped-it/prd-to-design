<template>
  <div class="p-8 max-w-4xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-white">Integrations</h1>
      <p class="text-ghl-text-muted mt-1">Connect your tools and services</p>
    </div>

    <div class="space-y-6">
      <!-- ClickUp -->
      <div class="bg-ghl-card rounded-xl border border-ghl-border p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-lg">📋</div>
            <div>
              <h3 class="text-white font-semibold">ClickUp</h3>
              <p class="text-ghl-text-muted text-sm">Import PRDs from ClickUp tasks and documents</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-xs font-medium"
            :class="getStatus('clickup').connected ? 'bg-ghl-success/20 text-ghl-success' : 'bg-ghl-text-muted/20 text-ghl-text-muted'">
            {{ getStatus('clickup').connected ? '● Connected' : '○ Not Connected' }}
          </span>
        </div>
        <div class="space-y-3">
          <div>
            <label class="block text-xs text-ghl-text-muted mb-1.5">API Token</label>
            <input v-model="clickup.api_key" type="password" placeholder="pk_xxxxxxxxxxxxxxxx"
              class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-3 py-2 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
          </div>
          <div>
            <label class="block text-xs text-ghl-text-muted mb-1.5">Workspace ID</label>
            <input v-model="clickup.workspace_id" placeholder="e.g., 12345678"
              class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-3 py-2 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
          </div>
          <div class="flex gap-2 pt-1">
            <button @click="save('clickup')" class="px-4 py-2 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm rounded-lg transition-colors">Save</button>
            <button @click="test('clickup')" :disabled="testing === 'clickup'"
              class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors disabled:opacity-50">
              {{ testing === 'clickup' ? 'Testing...' : 'Test Connection' }}
            </button>
          </div>
          <p v-if="messages.clickup" class="text-sm" :class="messages.clickup.ok ? 'text-ghl-success' : 'text-ghl-danger'">{{ messages.clickup.text }}</p>
        </div>
      </div>

      <!-- Lovable -->
      <div class="bg-ghl-card rounded-xl border border-ghl-border p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center text-lg">💜</div>
            <div>
              <h3 class="text-white font-semibold">Lovable</h3>
              <p class="text-ghl-text-muted text-sm">Push design prompts and generate interactive prototypes</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-xs font-medium"
            :class="getStatus('lovable').connected ? 'bg-ghl-success/20 text-ghl-success' : 'bg-ghl-text-muted/20 text-ghl-text-muted'">
            {{ getStatus('lovable').connected ? '● Connected' : '○ Not Connected' }}
          </span>
        </div>
        <div class="space-y-3">
          <div>
            <label class="block text-xs text-ghl-text-muted mb-1.5">API Key</label>
            <input v-model="lovable.api_key" type="password" placeholder="lv_xxxxxxxxxxxxxxxx"
              class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-3 py-2 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
          </div>
          <div class="flex gap-2 pt-1">
            <button @click="save('lovable')" class="px-4 py-2 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm rounded-lg transition-colors">Save</button>
            <button @click="test('lovable')" :disabled="testing === 'lovable'"
              class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors disabled:opacity-50">
              {{ testing === 'lovable' ? 'Testing...' : 'Test Connection' }}
            </button>
          </div>
          <p v-if="messages.lovable" class="text-sm" :class="messages.lovable.ok ? 'text-ghl-success' : 'text-ghl-danger'">{{ messages.lovable.text }}</p>
        </div>
      </div>

      <!-- Figma -->
      <div class="bg-ghl-card rounded-xl border border-ghl-border p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-lg">🎨</div>
            <div>
              <h3 class="text-white font-semibold">Figma</h3>
              <p class="text-ghl-text-muted text-sm">Export designs directly to Figma files (optional)</p>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded text-xs bg-ghl-text-muted/10 text-ghl-text-muted">Optional</span>
        </div>
        <div class="space-y-3">
          <div>
            <label class="block text-xs text-ghl-text-muted mb-1.5">Personal Access Token</label>
            <input v-model="figma.api_key" type="password" placeholder="figd_xxxxxxxxxxxxxxxx"
              class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-3 py-2 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
          </div>
          <div class="flex gap-2 pt-1">
            <button @click="save('figma')" class="px-4 py-2 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm rounded-lg transition-colors">Save</button>
            <button @click="test('figma')" :disabled="testing === 'figma'"
              class="px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors disabled:opacity-50">
              {{ testing === 'figma' ? 'Testing...' : 'Test Connection' }}
            </button>
          </div>
          <p v-if="messages.figma" class="text-sm" :class="messages.figma.ok ? 'text-ghl-success' : 'text-ghl-danger'">{{ messages.figma.text }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import apiClient from '../api.js'

const integrations = ref([])
const clickup = reactive({ api_key: '', workspace_id: '' })
const lovable = reactive({ api_key: '' })
const figma = reactive({ api_key: '' })
const testing = ref(null)
const messages = reactive({})

function getStatus(service) {
  return integrations.value.find(i => i.service === service) || { connected: false }
}

async function save(service) {
  const data = { service }
  if (service === 'clickup') { data.api_key = clickup.api_key; data.workspace_id = clickup.workspace_id }
  else if (service === 'lovable') { data.api_key = lovable.api_key }
  else if (service === 'figma') { data.api_key = figma.api_key }
  await apiClient.saveIntegration(data)
  messages[service] = { ok: true, text: 'Saved successfully!' }
  integrations.value = await apiClient.getIntegrations()
}

async function test(service) {
  testing.value = service
  try {
    const result = await apiClient.testIntegration(service)
    messages[service] = { ok: result.connected, text: result.message }
    integrations.value = await apiClient.getIntegrations()
  } catch (e) {
    messages[service] = { ok: false, text: 'Connection failed' }
  } finally { testing.value = null }
}

onMounted(async () => {
  integrations.value = await apiClient.getIntegrations()
})
</script>
