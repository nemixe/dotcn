# dotcn

> Component registry system for self-hosted GitLab

A monorepo containing a CLI, UI primitives, and registry web app for managing UI components in a self-hosted GitLab environment. Inspired by [shadcn/ui](https://ui.shadcn.com).

## 📦 Packages

### `@dotcn/core`
Core library with GitLab client, types, and utilities.

### `@dotcn/cli`
CLI tool to install components from GitLab projects.

```bash
# Initialize in your project
dotcn init

# Add a component
dotcn add button

# List available components
dotcn list
```

### `@dotcn/primitives`
shadcn-based UI primitive components built on Radix UI.

### `@dotcn/registry`
Next.js web app to browse and discover components with copy-paste install commands.

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- pnpm 9+
- GitLab Personal Access Token (for private repos)

### Installation

```bash
# Clone the repo
git clone https://github.com/nemixe/dotcn.git
cd dotcn

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run CLI locally
pnpm --filter @dotcn/cli dev
```

### Development

```bash
# Run all packages in dev mode
pnpm dev

# Run specific package
pnpm --filter @dotcn/registry dev
```

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  GitLab Repo    │────▶│  Registry App    │────▶│  CLI (dotcn add) │
│  (dotcn.json)   │     │  (browse)         │     │  (install)       │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

1. **Registry** (Public) - Browse and discover components
2. **CLI** (Private) - Install components using GitLab PAT
3. **Primitives** - Base UI components

## 📝 Component Structure

Each component project needs a `dotcn.json`:

```json
{
  "name": "@mycompany/ui-lib",
  "version": "1.0.0",
  "components": [
    {
      "name": "DataGrid",
      "description": "Advanced data table with sorting & filtering",
      "category": "data-display",
      "files": [
        { "path": "src/components/DataGrid.tsx", "type": "component" },
        { "path": "src/hooks/useDataGrid.ts", "type": "hook" }
      ],
      "dependencies": ["@tanstack/react-table"]
    }
  ]
}
```

## 🔐 Security

- Registry is **public** (anyone can browse)
- CLI requires **GitLab PAT** to install components
- Components are fetched directly from GitLab API

## 📄 License

MIT
