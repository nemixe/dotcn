/**
 * Component metadata structure
 */
export interface DotcnComponent {
  /** Component name (e.g., "button", "data-grid") */
  name: string;
  /** Human-readable description */
  description?: string;
  /** Files that make up this component */
  files: ComponentFile[];
  /** NPM dependencies to install */
  dependencies?: string[];
  /** Other dotcn components this depends on */
  registryDependencies?: string[];
  /** Category for organization (e.g., "form", "data-display") */
  category?: string;
  /** GitLab project path (e.g., "dotcn/primitives") */
  project: string;
}

/**
 * A single file in a component
 */
export interface ComponentFile {
  /** File path relative to project root */
  path: string;
  /** File content (fetched on demand) */
  content?: string;
  /** File type */
  type?: "component" | "hook" | "util" | "style" | "type";
}

/**
 * Project's dotcn.json structure
 */
export interface DotcnConfig {
  /** Package name (e.g., "@dotcn/primitives") */
  name: string;
  /** Version */
  version?: string;
  /** Description */
  description?: string;
  /** Base path for component files */
  basePath?: string;
  /** List of components in this project */
  components: DotcnComponent[];
}

/**
 * CLI configuration stored locally
 */
export interface DotcnCliConfig {
  /** GitLab instance URL */
  gitlab: string;
  /** Personal Access Token */
  token?: string;
  /** Default project to fetch components from */
  defaultProject?: string;
  /** Directory to install components to */
  componentsDir?: string;
  /** Whether to install dependencies automatically */
  installDeps?: boolean;
}

/**
 * GitLab API response types
 */
export interface GitLabProject {
  id: number;
  path: string;
  path_with_namespace: string;
  name: string;
  description?: string;
  web_url: string;
}

export interface GitLabFile {
  file_name: string;
  file_path: string;
  content: string;
  encoding: string;
}

export interface GitLabRepositoryTree {
  id: string;
  name: string;
  type: "tree" | "blob";
  path: string;
  mode: string;
}

/**
 * Registry API types
 */
export interface RegistryComponent extends DotcnComponent {
  /** Full component ID (e.g., "@dotcn/primitives/button") */
  id: string;
  /** Project display name */
  projectName: string;
  /** Last updated timestamp */
  updatedAt?: string;
}

export interface RegistryProject {
  /** Project path (e.g., "dotcn/primitives") */
  path: string;
  /** Display name */
  name: string;
  /** Description */
  description?: string;
  /** Number of components */
  componentCount: number;
}
