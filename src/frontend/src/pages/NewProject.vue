<template>
  <div class="p-8 max-w-4xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-white">New Project</h1>
      <p class="text-ghl-text-muted mt-1">Create a project from your PRD</p>
    </div>

    <!-- Project Name -->
    <div class="mb-6">
      <label class="block text-sm font-medium text-ghl-text mb-2">Project Name *</label>
      <input v-model="form.name" placeholder="e.g., CRM Dashboard Redesign"
        class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
    </div>

    <div class="mb-6">
      <label class="block text-sm font-medium text-ghl-text mb-2">Description</label>
      <input v-model="form.description" placeholder="Brief project description"
        class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
    </div>

    <!-- Input Tabs -->
    <div class="mb-6">
      <div class="flex border-b border-ghl-border mb-4">
        <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
          class="px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px"
          :class="activeTab === tab.id ? 'text-ghl-primary border-ghl-primary' : 'text-ghl-text-muted border-transparent hover:text-white'">
          {{ tab.icon }} {{ tab.label }}
        </button>
      </div>

      <!-- Paste PRD -->
      <div v-if="activeTab === 'paste'" class="space-y-3">
        <textarea v-model="form.prd_content" rows="12" placeholder="Paste your PRD content here..."
          class="w-full bg-ghl-bg border border-ghl-border rounded-lg px-4 py-3 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary resize-y font-mono" />
      </div>

      <!-- File Upload -->
      <div v-if="activeTab === 'upload'" class="space-y-3">
        <div @drop.prevent="handleDrop" @dragover.prevent="dragover = true" @dragleave="dragover = false"
          class="border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer"
          :class="dragover ? 'border-ghl-primary bg-ghl-primary/5' : 'border-ghl-border'"
          @click="$refs.fileInput.click()">
          <input ref="fileInput" type="file" accept=".pdf,.doc,.docx,.txt" class="hidden" @change="handleFileSelect" />
          <div class="text-4xl mb-3">📁</div>
          <p class="text-white font-medium">Drop your file here or click to browse</p>
          <p class="text-ghl-text-muted text-sm mt-1">Supports PDF, DOC, DOCX, TXT</p>
          <p v-if="selectedFile" class="text-ghl-primary text-sm mt-3">📎 {{ selectedFile.name }}</p>
        </div>
        <button v-if="selectedFile" @click="uploadFile" :disabled="uploading"
          class="px-4 py-2 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm rounded-lg transition-colors disabled:opacity-50">
          {{ uploading ? 'Parsing...' : 'Parse File' }}
        </button>
      </div>

      <!-- URL Input -->
      <div v-if="activeTab === 'url'" class="space-y-3">
        <div class="flex gap-3">
          <input v-model="urlInput" placeholder="https://docs.google.com/document/..."
            class="flex-1 bg-ghl-bg border border-ghl-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
          <button @click="fetchUrl" :disabled="!urlInput || fetchingUrl"
            class="px-4 py-2.5 bg-ghl-primary hover:bg-ghl-primary-hover text-white text-sm rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap">
            {{ fetchingUrl ? 'Fetching...' : 'Fetch Content' }}
          </button>
        </div>
      </div>

      <!-- ClickUp Browser -->
      <div v-if="activeTab === 'clickup'" class="space-y-3">
        <div class="bg-ghl-bg border border-ghl-border rounded-xl p-8 text-center">
          <div class="text-4xl mb-3">📋</div>
          <p class="text-white font-medium">Connect ClickUp to browse tasks</p>
          <p class="text-ghl-text-muted text-sm mt-1">Configure your ClickUp integration in Settings first</p>
          <router-link to="/integrations" class="inline-block mt-4 px-4 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-sm text-white rounded-lg transition-colors">
            Go to Integrations →
          </router-link>
        </div>
        <!-- Mock ClickUp tasks -->
        <div class="space-y-2 mt-4">
          <p class="text-xs text-ghl-text-muted uppercase tracking-wider font-medium">Sample ClickUp Tasks</p>
          <div v-for="task in mockClickUpTasks" :key="task.id"
            class="bg-ghl-bg border border-ghl-border rounded-lg p-4 flex items-center justify-between hover:border-ghl-primary cursor-pointer transition-colors"
            @click="selectClickUpTask(task)">
            <div>
              <p class="text-white text-sm font-medium">{{ task.name }}</p>
              <p class="text-ghl-text-muted text-xs mt-0.5">{{ task.list }} · {{ task.status }}</p>
            </div>
            <span class="text-xs px-2 py-1 rounded-full" :class="task.priority === 'high' ? 'bg-ghl-danger/20 text-ghl-danger' : task.priority === 'medium' ? 'bg-ghl-warning/20 text-ghl-warning' : 'bg-ghl-text-muted/20 text-ghl-text-muted'">
              {{ task.priority }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Artifacts -->
    <div class="mb-8">
      <label class="block text-sm font-medium text-ghl-text mb-2">Attached Artifacts</label>
      <div class="bg-ghl-bg border border-ghl-border rounded-lg p-4">
        <div class="flex flex-wrap gap-2 mb-3" v-if="artifacts.length">
          <div v-for="(a, i) in artifacts" :key="i"
            class="bg-ghl-card border border-ghl-border rounded-lg px-3 py-2 text-sm flex items-center gap-2">
            <span>{{ a.type === 'link' ? '🔗' : '📎' }}</span>
            <span class="text-ghl-text">{{ a.name }}</span>
            <button @click="artifacts.splice(i, 1)" class="text-ghl-text-muted hover:text-ghl-danger ml-1">×</button>
          </div>
        </div>
        <div class="flex gap-2">
          <input v-model="artifactInput" placeholder="Paste URL or description..." @keyup.enter="addArtifact"
            class="flex-1 bg-ghl-sidebar border border-ghl-border rounded px-3 py-2 text-sm text-white placeholder-ghl-text-muted focus:outline-none focus:border-ghl-primary" />
          <button @click="addArtifact" class="px-3 py-2 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-sm text-white rounded transition-colors">Add</button>
        </div>
      </div>
    </div>

    <!-- Submit -->
    <div class="flex gap-3">
      <button @click="createProject" :disabled="!form.name || creating"
        class="px-6 py-2.5 bg-ghl-primary hover:bg-ghl-primary-hover text-white font-medium text-sm rounded-lg transition-colors disabled:opacity-50">
        {{ creating ? 'Creating...' : 'Create Project' }}
      </button>
      <router-link to="/" class="px-6 py-2.5 bg-ghl-card hover:bg-ghl-hover border border-ghl-border text-white text-sm rounded-lg transition-colors">
        Cancel
      </router-link>
    </div>

    <!-- Success message -->
    <div v-if="successMsg" class="mt-4 bg-ghl-success/10 border border-ghl-success/30 text-ghl-success rounded-lg px-4 py-3 text-sm">
      {{ successMsg }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api.js'

const router = useRouter()
const form = ref({ name: '', description: '', prd_content: '' })
const activeTab = ref('paste')
const tabs = [
  { id: 'paste', icon: '📝', label: 'Paste PRD' },
  { id: 'upload', icon: '📁', label: 'Upload File' },
  { id: 'url', icon: '🔗', label: 'From URL' },
  { id: 'clickup', icon: '📋', label: 'ClickUp' },
]

const selectedFile = ref(null)
const uploading = ref(false)
const dragover = ref(false)
const urlInput = ref('')
const fetchingUrl = ref(false)
const artifacts = ref([])
const artifactInput = ref('')
const creating = ref(false)
const successMsg = ref('')

const mockClickUpTasks = [
  { id: 1, name: 'Redesign Contact Page', list: 'Product Backlog', status: 'In Progress', priority: 'high' },
  { id: 2, name: 'Pipeline View V2 PRD', list: 'PRDs', status: 'Review', priority: 'high' },
  { id: 3, name: 'Email Builder Enhancement', list: 'PRDs', status: 'Draft', priority: 'medium' },
  { id: 4, name: 'Reporting Dashboard Spec', list: 'Product Backlog', status: 'To Do', priority: 'low' },
]

function handleFileSelect(e) { selectedFile.value = e.target.files[0] }
function handleDrop(e) { dragover.value = false; selectedFile.value = e.dataTransfer.files[0] }

async function uploadFile() {
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', selectedFile.value)
    const result = await api.parseFile(fd)
    form.value.prd_content = result.content
    activeTab.value = 'paste'
  } finally { uploading.value = false }
}

async function fetchUrl() {
  fetchingUrl.value = true
  try {
    const result = await api.parseUrl(urlInput.value)
    form.value.prd_content = result.content
    activeTab.value = 'paste'
  } finally { fetchingUrl.value = false }
}

function selectClickUpTask(task) {
  form.value.name = form.value.name || task.name
  form.value.prd_content = `# ${task.name}\n\nImported from ClickUp task (${task.list})\nStatus: ${task.status}\nPriority: ${task.priority}\n\n[Full task content would be fetched via ClickUp API]`
  activeTab.value = 'paste'
}

function addArtifact() {
  if (!artifactInput.value) return
  const isUrl = artifactInput.value.startsWith('http')
  artifacts.value.push({ name: artifactInput.value, type: isUrl ? 'link' : 'file' })
  artifactInput.value = ''
}

async function createProject() {
  creating.value = true
  try {
    const result = await api.createProject(form.value)
    successMsg.value = 'Project created successfully!'
    setTimeout(() => router.push(`/project/${result.id}`), 1000)
  } finally { creating.value = false }
}
</script>
