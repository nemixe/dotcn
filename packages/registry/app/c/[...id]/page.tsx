"use client";

import { use, useState, useEffect } from "react";
import { 
  SandpackProvider, 
  SandpackPreview, 
  SandpackCodeEditor,
  SandpackLayout,
  SandpackConsole
} from "@codesandbox/sandpack-react";
import { Copy, Check, ArrowLeft, Code, Eye } from "lucide-react";
import Link from "next/link";

// Fetch component data
async function getComponent(id: string) {
  const res = await fetch(`/api/components/${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  return res.json();
}

// CSS for Sandpack with Tailwind-like base styles
const PREVIEW_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', sans-serif;
  background: #fff;
  padding: 24px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

/* Tailwind-like utility classes */
.btn-base {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.btn-default {
  background: #000;
  color: #fff;
}

.btn-default:hover {
  background: #333;
}

.btn-outline {
  background: transparent;
  border: 1px solid #d1d5db;
  color: #000;
}

.btn-outline:hover {
  background: #f3f4f6;
}

.btn-ghost {
  background: transparent;
  color: #000;
}

.btn-ghost:hover {
  background: #f3f4f6;
}

.btn-destructive {
  background: #ef4444;
  color: #fff;
}

.btn-destructive:hover {
  background: #dc2626;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.btn-lg {
  padding: 10px 24px;
  font-size: 16px;
}

.input-base {
  display: flex;
  height: 36px;
  width: 100%;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: transparent;
  padding: 0 12px;
  font-size: 14px;
}

.input-base:focus {
  outline: none;
  border-color: #000;
  box-shadow: 0 0 0 1px #000;
}

.input-base::placeholder {
  color: #9ca3af;
}

.card-base {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.card-header {
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
}

.card-description {
  font-size: 14px;
  color: #6b7280;
  margin-top: 4px;
}

.card-content {
  padding: 24px;
}

.card-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
}
`;

export default function ComponentPage({ params }: { params: Promise<{ id: string[] }> }) {
  const { id: idParts } = use(params);
  const id = Array.isArray(idParts) ? idParts.join("/") : idParts;
  const [component, setComponent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"preview" | "code">("preview");

  useEffect(() => {
    getComponent(id).then((data) => {
      setComponent(data);
      setLoading(false);
    });
  }, [id]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`dotcn add ${id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!component) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Component not found</h1>
          <Link href="/" className="text-blue-600 hover:underline">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const componentFiles = component.files || {};
  const rawName = id.split("/").pop() || "Component";
  const componentName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

  // Create Sandpack files with our CSS
  const sandpackFiles: Record<string, string> = {
    "/App.tsx": `
import ${componentName} from "./components/${rawName.toLowerCase()}.tsx";
import "./styles.css";

export default function App() {
  return (
    <div style={{ padding: '20px' }}>
      <${componentName}>Click me</${componentName}>
    </div>
  );
}
`,
    "/styles.css": PREVIEW_CSS,
    ...componentFiles,
  };

  const visibleFiles = ["/App.tsx", "/styles.css", ...Object.keys(componentFiles)];
  const activeFile = Object.keys(componentFiles)[0] || "/App.tsx";

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
            <ArrowLeft className="w-4 h-4" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">d</span>
              </div>
              <span className="text-xl font-bold">dotcn</span>
            </div>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Component header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{componentName}</h1>
          <p className="text-gray-600 mb-4">{component.id}</p>
          
          {/* Install command */}
          <div className="flex items-center gap-2 p-3 bg-gray-100 rounded-lg text-sm font-mono max-w-md">
            <span className="text-gray-500">$</span>
            <span>dotcn add {id}</span>
            <button
              className="ml-auto p-1.5 hover:bg-gray-200 rounded"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Dependencies */}
          {component.dependencies?.length > 0 && (
            <div className="mt-4 text-sm text-gray-500">
              Dependencies: {component.dependencies.join(", ")}
            </div>
          )}
        </div>

        {/* View toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setView("preview")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              view === "preview"
                ? "bg-black text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <button
            onClick={() => setView("code")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              view === "code"
                ? "bg-black text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            <Code className="w-4 h-4" />
            Code
          </button>
        </div>

        {/* Sandpack */}
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
          <SandpackProvider
            template="react"
            theme="light"
            files={sandpackFiles}
            options={{
              visibleFiles: visibleFiles,
              activeFile: activeFile,
              autorun: true,
              autoReload: true,
            }}
            customSetup={{
              dependencies: Object.fromEntries(
                component.dependencies?.map((dep: string) => [dep, "latest"]) || []
              ),
            }}
          >
            <SandpackLayout>
              {view === "code" && (
                <SandpackCodeEditor 
                  showTabs
                  showLineNumbers
                  showInlineErrors
                  wrapContent
                  style={{ height: 400 }}
                />
              )}
              <SandpackPreview 
                showNavigator={false}
                showRefreshButton
                style={{ height: view === "code" ? 400 : 350, width: view === "code" ? "50%" : "100%" }}
              />
            </SandpackLayout>
          </SandpackProvider>
        </div>

        {/* Source files list */}
        {view === "code" && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Files</h2>
            <div className="space-y-2">
              {Object.keys(componentFiles).map((file) => (
                <div key={file} className="text-sm font-mono bg-gray-100 px-3 py-2 rounded">
                  {file}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
