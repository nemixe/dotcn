import type {
  GitLabFile,
  GitLabProject,
  GitLabRepositoryTree,
  DotcnConfig,
  DotcnComponent,
} from "./types";

export interface GitLabClientOptions {
  /** GitLab instance URL (e.g., "https://gitlab.example.com") */
  baseUrl: string;
  /** Personal Access Token */
  token?: string;
}

/**
 * GitLab API client for fetching components
 */
export class GitLabClient {
  private baseUrl: string;
  private token?: string;

  constructor(options: GitLabClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.token = options.token;
  }

  /**
   * Set the access token
   */
  setToken(token: string): void {
    this.token = token;
  }

  /**
   * Make an authenticated request to GitLab API
   */
  private async request<T>(endpoint: string): Promise<T> {
    const url = `${this.baseUrl}/api/v4${endpoint}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["PRIVATE-TOKEN"] = this.token;
    }

    const response = await fetch(url, { headers });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`GitLab API error: ${response.status} - ${error}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * Get project info
   */
  async getProject(projectPath: string): Promise<GitLabProject> {
    const encodedPath = encodeURIComponent(projectPath);
    return this.request<GitLabProject>(`/projects/${encodedPath}`);
  }

  /**
   * Get file content from repository
   */
  async getFile(
    projectPath: string,
    filePath: string,
    ref: string = "main"
  ): Promise<GitLabFile> {
    const encodedPath = encodeURIComponent(projectPath);
    const encodedFile = encodeURIComponent(filePath);
    return this.request<GitLabFile>(
      `/projects/${encodedPath}/repository/files/${encodedFile}?ref=${ref}`
    );
  }

  /**
   * Get raw file content (decoded)
   */
  async getFileContent(
    projectPath: string,
    filePath: string,
    ref: string = "main"
  ): Promise<string> {
    const file = await this.getFile(projectPath, filePath, ref);
    if (file.encoding === "base64") {
      return Buffer.from(file.content, "base64").toString("utf-8");
    }
    return file.content;
  }

  /**
   * List repository tree (files/directories)
   */
  async getTree(
    projectPath: string,
    path?: string,
    ref: string = "main"
  ): Promise<GitLabRepositoryTree[]> {
    const encodedPath = encodeURIComponent(projectPath);
    let endpoint = `/projects/${encodedPath}/repository/tree?ref=${ref}`;
    if (path) {
      endpoint += `&path=${encodeURIComponent(path)}`;
    }
    return this.request<GitLabRepositoryTree[]>(endpoint);
  }

  /**
   * Fetch dotcn.json from a project
   */
  async getDotcnConfig(
    projectPath: string,
    configPath: string = "dotcn.json",
    ref: string = "main"
  ): Promise<DotcnConfig | null> {
    try {
      const content = await this.getFileContent(
        projectPath,
        configPath,
        ref
      );
      return JSON.parse(content) as DotcnConfig;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get a specific component's files
   */
  async getComponent(
    projectPath: string,
    componentName: string,
    ref: string = "main"
  ): Promise<DotcnComponent | null> {
    const config = await this.getDotcnConfig(projectPath, "dotcn.json", ref);
    if (!config) return null;

    const component = config.components.find(
      (c) => c.name.toLowerCase() === componentName.toLowerCase()
    );

    if (!component) return null;

    // Fetch file contents
    const filesWithContent = await Promise.all(
      component.files.map(async (file) => {
        try {
          const content = await this.getFileContent(
            projectPath,
            file.path,
            ref
          );
          return { ...file, content };
        } catch {
          return file;
        }
      })
    );

    return { ...component, files: filesWithContent };
  }

  /**
   * List all components from a project
   */
  async listComponents(
    projectPath: string,
    ref: string = "main"
  ): Promise<DotcnComponent[]> {
    const config = await this.getDotcnConfig(projectPath, "dotcn.json", ref);
    return config?.components ?? [];
  }

  /**
   * Search for projects with dotcn.json
   * Note: This requires the token to have appropriate scope
   */
  async discoverProjects(): Promise<GitLabProject[]> {
    // Search for projects containing dotcn.json
    // This is a simple implementation - can be enhanced
    const projects = await this.request<GitLabProject[]>(
      "/projects?per_page=100"
    );
    return projects;
  }
}

/**
 * Create a GitLab client instance
 */
export function createGitLabClient(options: GitLabClientOptions): GitLabClient {
  return new GitLabClient(options);
}
