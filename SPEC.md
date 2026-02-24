# PRD-to-Design — Product Spec

## Overview
A local web app for Product Managers to transform PRDs into interactive designs using AI. Built for GoHighLevel's design system (Highrise).

## Core Flow
1. **Input PRD** → Upload doc/PDF, paste text, or pull from ClickUp
2. **AI Analysis** → Enhance PRD with edge cases, scenarios, scalability
3. **Design Token Generation** → Map to GHL Highrise component library
4. **Push to Lovable** → Send prompt + design tokens to Lovable API
5. **Output** → Lovable generates interactive design + code → copy to Figma if needed

## Pages / Tabs

### 1. Dashboard
- Recent projects list
- Quick actions: New from PRD, New from ClickUp

### 2. PRD Input
- Upload: drag & drop PDF/DOC/DOCX
- Paste: rich text editor for pasting PRD content
- URL: paste a link to scrape PRD content
- ClickUp: browse and select tasks/docs from connected ClickUp workspace
- Attached artifacts: screenshots, competitor links, videos

### 3. Integrations (Settings)
- **ClickUp**: API token input, workspace selector, test connection
- **Lovable**: API key input, project selector, test connection
- **Figma** (optional): API token for future direct Figma file generation
- All keys stored locally (SQLite or .env)

### 4. Design System Reference
- GHL Highrise component catalog (auto-populated)
- Screenshots of current GHL UI patterns
- Design tokens (colors, typography, spacing, components)
- Searchable and taggable

### 5. Project Workspace
- Enhanced PRD (AI-generated, editable)
- Component mapping table (PRD sections → Highrise components)
- Generated prompt preview (what gets sent to Lovable)
- Lovable output viewer (iframe or link)
- Export options

## Tech Stack
- **Frontend**: Vue 3 + TailwindCSS (consistent with GHL's stack)
- **Backend**: Node.js + Express
- **Database**: SQLite (local, zero config)
- **AI**: Claude API (via OpenClaw or direct) for PRD analysis
- **Integrations**: ClickUp API v2, Lovable API

## Design Language
- Follow GHL Highrise design system
- Dark sidebar navigation
- Clean, minimal UI
- Consistent with GHL app patterns
