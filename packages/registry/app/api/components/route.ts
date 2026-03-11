import { NextResponse } from "next/server";
import { GitLabClient, type RegistryComponent } from "@dotcn/core";

// Primitives bundled with the registry
const PRIMITIVES: RegistryComponent[] = [
  {
    id: "@dotcn/primitives/button",
    name: "Button",
    description: "A button component with multiple variants using class-variance-authority",
    category: "form",
    project: "@dotcn/primitives",
    projectName: "Primitives",
    files: [
      { path: "button.tsx", type: "component" },
      { path: "lib/utils.ts", type: "util" },
    ],
    dependencies: ["@radix-ui/react-slot", "class-variance-authority", "clsx", "tailwind-merge"],
  },
  {
    id: "@dotcn/primitives/input",
    name: "Input",
    description: "A text input component with consistent styling",
    category: "form",
    project: "@dotcn/primitives",
    projectName: "Primitives",
    files: [
      { path: "input.tsx", type: "component" },
      { path: "lib/utils.ts", type: "util" },
    ],
    dependencies: ["clsx", "tailwind-merge"],
  },
  {
    id: "@dotcn/primitives/card",
    name: "Card",
    description: "A card container with header, content, and footer sections",
    category: "layout",
    project: "@dotcn/primitives",
    projectName: "Primitives",
    files: [
      { path: "card.tsx", type: "component" },
      { path: "lib/utils.ts", type: "util" },
    ],
    dependencies: ["clsx", "tailwind-merge"],
  },
];

// GitLab projects to discover (configured via env)
const GITLAB_PROJECTS = process.env.GITLAB_PROJECTS?.split(",").map(p => p.trim()) || [];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source"); // "primitives" | "gitlab" | null (all)
  
  const components: RegistryComponent[] = [];
  
  // Add primitives
  if (!source || source === "primitives") {
    components.push(...PRIMITIVES);
  }
  
  // Add from GitLab
  if (!source || source === "gitlab") {
    const gitlabUrl = process.env.GITLAB_URL;
    const gitlabToken = process.env.GITLAB_TOKEN;
    
    if (gitlabUrl && gitlabToken && GITLAB_PROJECTS.length > 0) {
      const client = new GitLabClient({ baseUrl: gitlabUrl, token: gitlabToken });
      
      for (const projectPath of GITLAB_PROJECTS) {
        try {
          const projectComponents = await client.listComponents(projectPath);
          for (const comp of projectComponents) {
            components.push({
              ...comp,
              id: `${comp.project}/${comp.name}`,
              projectName: projectPath,
            });
          }
        } catch (error) {
          console.error(`Failed to fetch from ${projectPath}:`, error);
        }
      }
    }
  }
  
  return NextResponse.json({ components });
}
