import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export default {
  // Projects
  getProjects: () => api.get('/projects').then(r => r.data),
  getProject: (id) => api.get(`/projects/${id}`).then(r => r.data),
  createProject: (data) => api.post('/projects', data).then(r => r.data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data).then(r => r.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then(r => r.data),
  analyzeProject: (id) => api.post(`/projects/${id}/analyze`).then(r => r.data),
  generateProject: (id) => api.post(`/projects/${id}/generate`).then(r => r.data),
  pushToLovable: (id) => api.post(`/projects/${id}/push-lovable`).then(r => r.data),

  // Integrations
  getIntegrations: () => api.get('/integrations').then(r => r.data),
  saveIntegration: (data) => api.post('/integrations', data).then(r => r.data),
  testIntegration: (service) => api.post(`/integrations/${service}/test`).then(r => r.data),

  // Design System
  getComponents: (params) => api.get('/design-system/components', { params }).then(r => r.data),

  // PRD Parse
  parseFile: (formData) => api.post('/prd/parse', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  parseUrl: (url) => api.post('/prd/parse', { url }).then(r => r.data),
}
