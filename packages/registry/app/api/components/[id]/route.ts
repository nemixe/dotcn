import { NextResponse } from "next/server";
import { GitLabClient } from "@dotcn/core";
import * as fs from "fs";
import * as path from "path";

// Primitives source files (bundled with registry)
// Path: packages/registry -> packages/primitives
const PRIMITIVES_DIR = path.join(process.cwd(), "../primitives/src");

// Cache for primitive sources
let primitiveSources: Record<string, { files: Record<string, string>; dependencies: string[] }> | null = null;

function loadPrimitiveSources() {
  if (primitiveSources) return primitiveSources;
  
  const sources: Record<string, { files: Record<string, string>; dependencies: string[] }> = {};
  
  try {
    sources["@dotcn/primitives/button"] = {
      files: {
        "/components/button.tsx": fs.readFileSync(path.join(PRIMITIVES_DIR, "button.tsx"), "utf-8"),
        "/lib/utils.ts": fs.readFileSync(path.join(PRIMITIVES_DIR, "lib/utils.ts"), "utf-8"),
      },
      dependencies: ["@radix-ui/react-slot", "class-variance-authority", "clsx", "tailwind-merge"],
    };
    
    sources["@dotcn/primitives/input"] = {
      files: {
        "/components/input.tsx": fs.readFileSync(path.join(PRIMITIVES_DIR, "input.tsx"), "utf-8"),
        "/lib/utils.ts": fs.readFileSync(path.join(PRIMITIVES_DIR, "lib/utils.ts"), "utf-8"),
      },
      dependencies: ["clsx", "tailwind-merge"],
    };
    
    sources["@dotcn/primitives/card"] = {
      files: {
        "/components/card.tsx": fs.readFileSync(path.join(PRIMITIVES_DIR, "card.tsx"), "utf-8"),
        "/lib/utils.ts": fs.readFileSync(path.join(PRIMITIVES_DIR, "lib/utils.ts"), "utf-8"),
      },
      dependencies: ["clsx", "tailwind-merge"],
    };
    
    primitiveSources = sources;
  } catch (error) {
    console.error("Failed to load primitive sources:", error);
  }
  
  return sources;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  
  // Check primitives first
  const sources = loadPrimitiveSources();
  
  if (sources[decodedId]) {
    const source = sources[decodedId];
    return NextResponse.json({
      id: decodedId,
      files: source.files,
      dependencies: source.dependencies,
    });
  }
  
  // Try GitLab
  const gitlabUrl = process.env.GITLAB_URL;
  const gitlabToken = process.env.GITLAB_TOKEN;
  
  if (gitlabUrl && gitlabToken) {
    // Parse: @scope/project/component or project/component
    const parts = decodedId.split("/");
    if (parts.length >= 2) {
      const componentName = parts.pop()!;
      const projectPath = parts.join("/");
      
      const client = new GitLabClient({ baseUrl: gitlabUrl, token: gitlabToken });
      
      try {
        const component = await client.getComponent(projectPath, componentName);
        
        if (component) {
          const files: Record<string, string> = {};
          
          for (const file of component.files) {
            if (file.content) {
              files[`/${file.path}`] = file.content;
            }
          }
          
          return NextResponse.json({
            id: decodedId,
            files,
            dependencies: component.dependencies || [],
          });
        }
      } catch (error) {
        console.error(`Failed to fetch ${decodedId}:`, error);
      }
    }
  }
  
  return NextResponse.json({ error: "Component not found" }, { status: 404 });
}
