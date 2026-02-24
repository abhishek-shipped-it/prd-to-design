import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from './pages/Dashboard.vue'
import NewProject from './pages/NewProject.vue'
import Integrations from './pages/Integrations.vue'
import DesignSystem from './pages/DesignSystem.vue'
import ProjectWorkspace from './pages/ProjectWorkspace.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Dashboard', component: Dashboard },
    { path: '/new', name: 'NewProject', component: NewProject },
    { path: '/integrations', name: 'Integrations', component: Integrations },
    { path: '/design-system', name: 'DesignSystem', component: DesignSystem },
    { path: '/project/:id', name: 'ProjectWorkspace', component: ProjectWorkspace, props: true },
  ]
})
