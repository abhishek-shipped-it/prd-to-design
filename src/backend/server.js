import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { encrypt, decrypt } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const upload = multer({ dest: path.join(__dirname, 'uploads') });

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ── Integrations ──

app.get('/api/integrations', (req, res) => {
  const rows = db.prepare('SELECT * FROM integrations').all();
  const result = rows.map(r => ({
    ...r,
    api_key: r.api_key ? '••••••••' + decrypt(r.api_key).slice(-4) : '',
    has_key: !!r.api_key
  }));
  res.json(result);
});

app.post('/api/integrations', (req, res) => {
  const { service, api_key, workspace_id } = req.body;
  if (!service) return res.status(400).json({ error: 'service required' });
  const encrypted = api_key ? encrypt(api_key) : '';
  db.prepare('UPDATE integrations SET api_key = ?, workspace_id = ?, connected = ?, updated_at = CURRENT_TIMESTAMP WHERE service = ?')
    .run(encrypted, workspace_id || '', api_key ? 1 : 0, service);
  res.json({ success: true });
});

app.post('/api/integrations/:service/test', (req, res) => {
  const { service } = req.params;
  const row = db.prepare('SELECT * FROM integrations WHERE service = ?').get(service);
  if (!row || !row.api_key) {
    return res.json({ connected: false, message: 'No API key configured' });
  }
  // Stub: simulate connection test
  const key = decrypt(row.api_key);
  if (key.length >= 5) {
    db.prepare('UPDATE integrations SET connected = 1, updated_at = CURRENT_TIMESTAMP WHERE service = ?').run(service);
    return res.json({ connected: true, message: `Successfully connected to ${service}` });
  }
  res.json({ connected: false, message: 'Invalid API key format' });
});

// ── Projects ──

app.get('/api/projects', (req, res) => {
  const rows = db.prepare('SELECT id, name, description, status, created_at, updated_at FROM projects ORDER BY updated_at DESC').all();
  res.json(rows);
});

app.post('/api/projects', (req, res) => {
  const { name, description, prd_content } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO projects (name, description, prd_content) VALUES (?, ?, ?)')
    .run(name, description || '', prd_content || '');
  res.json({ id: result.lastInsertRowid, success: true });
});

app.get('/api/projects/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
});

app.put('/api/projects/:id', (req, res) => {
  const { name, description, prd_content, enhanced_prd, component_mapping, lovable_prompt, status } = req.body;
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  db.prepare(`UPDATE projects SET name=?, description=?, prd_content=?, enhanced_prd=?, component_mapping=?, lovable_prompt=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`)
    .run(
      name ?? existing.name, description ?? existing.description, prd_content ?? existing.prd_content,
      enhanced_prd ?? existing.enhanced_prd, component_mapping ?? existing.component_mapping,
      lovable_prompt ?? existing.lovable_prompt, status ?? existing.status, req.params.id
    );
  res.json({ success: true });
});

app.delete('/api/projects/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.post('/api/projects/:id/analyze', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'not found' });

  // Mock AI analysis
  const enhanced = `# Enhanced PRD: ${project.name}

## Executive Summary
${project.prd_content || project.description || 'No PRD content provided.'}

## User Stories
- As a user, I want to view a dashboard so I can quickly see project status
- As a user, I want to create new items with a clean form interface
- As a user, I want to search and filter data efficiently
- As an admin, I want to manage settings and integrations

## Edge Cases & Error Handling
- Empty states for all list views
- Loading skeletons during data fetch
- Form validation with inline error messages
- Network error recovery with retry options
- Session timeout handling

## Scalability Considerations
- Paginated data loading for large datasets
- Debounced search inputs
- Lazy-loaded route components
- Optimistic UI updates

## Accessibility Requirements
- WCAG 2.1 AA compliance
- Keyboard navigation for all interactive elements
- ARIA labels for screen readers
- Focus management for modals and dropdowns

## Recommended Components
- Sidebar navigation (primary nav)
- Data tables with sorting/filtering
- Form inputs with validation
- Modal dialogs for confirmations
- Toast notifications for feedback
- Cards for content grouping`;

  db.prepare('UPDATE projects SET enhanced_prd = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(enhanced, 'analyzed', req.params.id);
  res.json({ enhanced_prd: enhanced, status: 'analyzed' });
});

app.post('/api/projects/:id/generate', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'not found' });

  const components = db.prepare('SELECT * FROM design_system_components').all();
  const mapping = JSON.stringify([
    { section: 'Navigation', components: ['Sidebar', 'Breadcrumbs', 'Tabs'] },
    { section: 'Data Display', components: ['Table', 'Card', 'Badge'] },
    { section: 'Forms', components: ['Input', 'Dropdown', 'Toggle'] },
    { section: 'Actions', components: ['Button', 'Modal'] },
    { section: 'Feedback', components: ['Alert', 'Tooltip'] }
  ]);

  const prompt = `Build a modern web application based on the following PRD using these design specifications:

## Design System: GHL Highrise
- Primary Color: #4F46E5 (Indigo)
- Secondary Color: #0EA5E9 (Sky)
- Success: #22C55E, Warning: #F59E0B, Error: #EF4444
- Font: Inter, system-ui
- Border Radius: 8px (cards), 6px (inputs), 4px (badges)
- Spacing Scale: 4px base unit

## Components to Use
${components.map(c => `- **${c.name}**: ${c.description}`).join('\n')}

## PRD Content
${project.enhanced_prd || project.prd_content || project.description}

## Requirements
- Responsive layout with collapsible sidebar
- Dark mode support
- All forms must have validation
- Use loading states and empty states
- Professional, production-ready UI`;

  db.prepare('UPDATE projects SET component_mapping = ?, lovable_prompt = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(mapping, prompt, 'generated', req.params.id);
  res.json({ component_mapping: JSON.parse(mapping), lovable_prompt: prompt, status: 'generated' });
});

app.post('/api/projects/:id/push-lovable', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'not found' });

  const integration = db.prepare('SELECT * FROM integrations WHERE service = ?').get('lovable');
  if (!integration || !integration.api_key) {
    return res.status(400).json({ error: 'Lovable API key not configured. Go to Integrations to set it up.' });
  }

  // Mock push to Lovable
  const outputUrl = `https://lovable.dev/projects/mock-${project.id}-${Date.now()}`;
  db.prepare('UPDATE projects SET lovable_output_url = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(outputUrl, 'pushed', req.params.id);
  res.json({ output_url: outputUrl, status: 'pushed', message: 'Successfully pushed to Lovable!' });
});

// ── Design System ──

app.get('/api/design-system/components', (req, res) => {
  const { search, category } = req.query;
  let query = 'SELECT * FROM design_system_components';
  const params = [];
  const conditions = [];
  if (search) {
    conditions.push('(name LIKE ? OR description LIKE ? OR tags LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY category, name';
  res.json(db.prepare(query).all(...params));
});

// ── PRD Parse ──

app.post('/api/prd/parse', upload.single('file'), async (req, res) => {
  try {
    if (req.file) {
      // For now return mock parsed content
      return res.json({
        content: `# Parsed Document: ${req.file.originalname}\n\nThis document has been parsed and the content extracted. The PRD describes a web application with multiple features including user management, data visualization, and reporting capabilities.\n\n## Key Features\n- User authentication and authorization\n- Dashboard with analytics\n- Data management interfaces\n- Reporting and export functionality\n\n## Technical Requirements\n- Responsive design\n- API-first architecture\n- Real-time updates`,
        filename: req.file.originalname,
        type: req.file.mimetype
      });
    }
    if (req.body.url) {
      return res.json({
        content: `# Scraped from: ${req.body.url}\n\nContent extracted from the provided URL. The page describes a product with various features and requirements that can be used as a PRD basis.\n\n## Overview\nThe product aims to solve key workflow challenges by providing an intuitive interface for managing complex processes.\n\n## Features\n- Workflow automation\n- Team collaboration\n- Analytics dashboard\n- Integration capabilities`,
        url: req.body.url
      });
    }
    res.status(400).json({ error: 'Provide a file or URL' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Seed some demo projects
const projCount = db.prepare('SELECT COUNT(*) as c FROM projects').get();
if (projCount.c === 0) {
  const ins = db.prepare('INSERT INTO projects (name, description, prd_content, status, created_at) VALUES (?, ?, ?, ?, ?)');
  ins.run('CRM Dashboard Redesign', 'Redesign the main CRM dashboard with improved analytics and pipeline view', 'The CRM dashboard needs a complete overhaul to support the new pipeline visualization features...', 'analyzed', '2026-02-20 10:00:00');
  ins.run('Contact Management V2', 'New contact management interface with bulk operations and smart lists', 'Contact management requires advanced filtering, bulk actions, and smart list creation...', 'generated', '2026-02-22 14:30:00');
  ins.run('Email Builder Refresh', 'Modernize the email template builder with drag-and-drop', 'The email builder needs to support modern drag-and-drop editing with responsive preview...', 'draft', '2026-02-24 09:00:00');
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
