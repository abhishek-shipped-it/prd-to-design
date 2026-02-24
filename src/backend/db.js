import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'data.db');

const ENCRYPTION_KEY = crypto.scryptSync('prd-to-design-local-key', 'salt', 32);
const IV_LENGTH = 16;

export function encrypt(text) {
  if (!text) return text;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

export function decrypt(text) {
  if (!text) return text;
  const parts = text.split(':');
  if (parts.length < 2) return text;
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts.slice(1).join(':');
  const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    prd_content TEXT,
    enhanced_prd TEXT,
    component_mapping TEXT,
    lovable_prompt TEXT,
    lovable_output_url TEXT,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS integrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service TEXT UNIQUE NOT NULL,
    api_key TEXT,
    workspace_id TEXT,
    extra_config TEXT,
    connected INTEGER DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS design_system_components (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    props TEXT,
    usage_guidelines TEXT,
    code_example TEXT,
    tags TEXT,
    icon TEXT
  );
`);

// Seed design system components
const count = db.prepare('SELECT COUNT(*) as c FROM design_system_components').get();
if (count.c === 0) {
  const insert = db.prepare(`INSERT INTO design_system_components (name, category, description, props, usage_guidelines, code_example, tags, icon) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  const components = [
    ['Button', 'Actions', 'Primary, secondary, ghost, and danger button variants with loading states.', '{"variant":"primary|secondary|ghost|danger","size":"sm|md|lg","loading":"boolean","disabled":"boolean"}', 'Use primary for main CTAs. Secondary for less prominent actions. Ghost for inline or toolbar actions.', '<hl-button variant="primary" size="md">Save Changes</hl-button>', 'action,cta,submit,click', '🔘'],
    ['Input', 'Forms', 'Text input with label, placeholder, validation states, and helper text.', '{"type":"text|email|password|number","label":"string","placeholder":"string","error":"string","disabled":"boolean"}', 'Always include labels. Show validation errors inline below the input.', '<hl-input label="Email" type="email" placeholder="you@example.com" />', 'form,text,field,input', '📝'],
    ['Modal', 'Overlays', 'Dialog overlay for confirmations, forms, and detail views. Supports sizes and scroll.', '{"size":"sm|md|lg|xl","title":"string","closable":"boolean","persistent":"boolean"}', 'Use for focused tasks. Keep content concise. Always provide a way to dismiss.', '<hl-modal title="Confirm Delete" size="sm">Are you sure?</hl-modal>', 'dialog,popup,overlay,confirm', '🪟'],
    ['Table', 'Data Display', 'Data table with sorting, pagination, row selection, and bulk actions.', '{"columns":"array","data":"array","sortable":"boolean","selectable":"boolean","paginated":"boolean"}', 'Use for listing records. Include search/filter when >10 rows. Show empty states.', '<hl-table :columns="cols" :data="rows" sortable paginated />', 'data,list,grid,records', '📊'],
    ['Card', 'Layout', 'Container card with header, body, footer slots. Supports elevation and hover states.', '{"elevation":"none|sm|md|lg","hoverable":"boolean","padding":"sm|md|lg"}', 'Use for grouping related content. Cards can be clickable for navigation.', '<hl-card elevation="sm" hoverable>Content here</hl-card>', 'container,group,panel,box', '🃏'],
    ['Dropdown', 'Forms', 'Select dropdown with search, multi-select, and option groups.', '{"options":"array","searchable":"boolean","multiple":"boolean","placeholder":"string"}', 'Use native selects for <5 options. Dropdown for complex selections with search.', '<hl-dropdown :options="opts" searchable placeholder="Select..." />', 'select,menu,picker,options', '📋'],
    ['Tabs', 'Navigation', 'Horizontal tab navigation for switching between content panels.', '{"tabs":"array","activeTab":"string","variant":"default|pills|underline"}', 'Use for organizing related content. Keep tab labels short (1-2 words).', '<hl-tabs :tabs="tabList" v-model="active" variant="underline" />', 'navigation,switch,panels,sections', '🗂️'],
    ['Alert', 'Feedback', 'Inline notification banners for success, warning, error, and info messages.', '{"type":"success|warning|error|info","dismissible":"boolean","title":"string"}', 'Use contextually near the relevant content. Auto-dismiss success after 5s.', '<hl-alert type="success" dismissible>Changes saved!</hl-alert>', 'notification,message,banner,status', '⚠️'],
    ['Badge', 'Data Display', 'Small status indicators and count labels.', '{"variant":"primary|success|warning|danger|neutral","size":"sm|md","dot":"boolean"}', 'Use for status indicators, counts, or labels. Keep text under 3 words.', '<hl-badge variant="success">Active</hl-badge>', 'status,label,tag,count', '🏷️'],
    ['Avatar', 'Data Display', 'User profile image or initials with size variants and online status.', '{"src":"string","name":"string","size":"xs|sm|md|lg|xl","status":"online|offline|away"}', 'Show initials as fallback when no image. Use consistent sizes in lists.', '<hl-avatar name="John Doe" size="md" status="online" />', 'user,profile,image,photo', '👤'],
    ['Tooltip', 'Overlays', 'Contextual information popup on hover or focus.', '{"content":"string","position":"top|bottom|left|right","delay":"number"}', 'Use for supplementary info. Keep under 2 lines. Don\'t hide essential info in tooltips.', '<hl-tooltip content="Edit this item" position="top"><hl-button>Edit</hl-button></hl-tooltip>', 'hint,info,hover,help', '💬'],
    ['Toggle', 'Forms', 'On/off switch for binary settings with optional label.', '{"modelValue":"boolean","label":"string","disabled":"boolean","size":"sm|md"}', 'Use for immediate-effect settings. Use checkboxes for form submissions.', '<hl-toggle v-model="enabled" label="Enable notifications" />', 'switch,boolean,on-off,setting', '🔀'],
    ['Pagination', 'Navigation', 'Page navigation for paginated data sets with page size selector.', '{"total":"number","perPage":"number","currentPage":"number","showSizeChanger":"boolean"}', 'Show total count. Use with tables and grid views. Allow page size changes.', '<hl-pagination :total="100" :per-page="10" v-model="page" />', 'paging,navigation,pages,data', '📄'],
    ['Breadcrumbs', 'Navigation', 'Hierarchical navigation path showing current location in app structure.', '{"items":"array","separator":"string"}', 'Always show on nested pages. Link all items except the current page.', '<hl-breadcrumbs :items="[{label:\'Home\',to:\'/\'},{label:\'Projects\'}]" />', 'navigation,path,hierarchy,location', '🔗'],
    ['Sidebar', 'Layout', 'Collapsible side navigation panel with menu items, groups, and icons.', '{"collapsed":"boolean","items":"array","width":"number"}', 'Use for primary app navigation. Support collapse for more content space. Highlight active item.', '<hl-sidebar :items="navItems" :collapsed="false" />', 'navigation,menu,panel,layout', '📑']
  ];

  const tx = db.transaction(() => {
    for (const c of components) {
      insert.run(...c);
    }
  });
  tx();
}

// Seed default integrations
const intCount = db.prepare('SELECT COUNT(*) as c FROM integrations').get();
if (intCount.c === 0) {
  const ins = db.prepare('INSERT INTO integrations (service, api_key, workspace_id, connected) VALUES (?, ?, ?, ?)');
  ins.run('clickup', '', '', 0);
  ins.run('lovable', '', '', 0);
  ins.run('figma', '', '', 0);
}

export default db;
