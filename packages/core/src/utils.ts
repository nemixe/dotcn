import type { DotcnComponent, DotcnCliConfig } from "./types";
import fs from "fs";
import path from "path";

/**
 * Default CLI config values
 */
export const DEFAULT_CONFIG: Partial<DotcnCliConfig> = {
  gitlab: "https://gitlab.dot.co.id",
  componentsDir: "src/components/ui",
  installDeps: true,
};

/**
 * Load CLI config from file
 */
export function loadConfig(configPath: string): DotcnCliConfig | null {
  try {
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, "utf-8");
      return JSON.parse(content) as DotcnCliConfig;
    }
  } catch (error) {
    console.error(`Error loading config: ${error}`);
  }
  return null;
}

/**
 * Save CLI config to file
 */
export function saveConfig(
  config: DotcnCliConfig,
  configPath: string
): void {
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

/**
 * Parse component ID (e.g., "@dotcn/primitives/button" -> { project: "dotcn/primitives", name: "button" })
 */
export function parseComponentId(
  componentId: string,
  defaultProject?: string
): { project: string; name: string } {
  // If it has a scope (@org/project/component)
  if (componentId.startsWith("@")) {
    const parts = componentId.split("/");
    if (parts.length >= 3) {
      const project = `${parts[0].slice(1)}/${parts[1]}`;
      const name = parts.slice(2).join("/");
      return { project, name };
    }
    if (parts.length === 2) {
      // @org/component - use default project
      return { project: defaultProject ?? "", name: parts[1] };
    }
  }

  // Simple component name (use default project)
  return { project: defaultProject ?? "", name: componentId };
}

/**
 * Generate component ID
 */
export function generateComponentId(
  project: string,
  componentName: string
): string {
  return `@${project}/${componentName}`;
}

/**
 * Ensure directory exists
 */
export function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Write component files to disk
 */
export function writeComponentFiles(
  component: DotcnComponent,
  targetDir: string
): string[] {
  const writtenFiles: string[] = [];

  for (const file of component.files) {
    if (!file.content) continue;

    const filePath = path.join(targetDir, path.basename(file.path));
    ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, file.content);
    writtenFiles.push(filePath);
  }

  return writtenFiles;
}

/**
 * Detect package manager
 */
export function detectPackageManager(
  projectDir: string
): "npm" | "yarn" | "pnpm" {
  if (fs.existsSync(path.join(projectDir, "pnpm-lock.yaml"))) {
    return "pnpm";
  }
  if (fs.existsSync(path.join(projectDir, "yarn.lock"))) {
    return "yarn";
  }
  return "npm";
}

/**
 * Format dependencies for install command
 */
export function formatInstallCommand(
  dependencies: string[],
  packageManager: "npm" | "yarn" | "pnpm" = "npm"
): string {
  const deps = dependencies.join(" ");
  switch (packageManager) {
    case "pnpm":
      return `pnpm add ${deps}`;
    case "yarn":
      return `yarn add ${deps}`;
    default:
      return `npm install ${deps}`;
  }
}
